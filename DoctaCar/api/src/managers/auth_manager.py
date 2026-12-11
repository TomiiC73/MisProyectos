"""Cuentas y sesiones del panel (ADR-0008)."""

import base64
import hashlib
import hmac
import logging
import secrets
from datetime import date, timedelta
from urllib.parse import urlencode

import httpx
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from src.core.config import get_settings
from src.core.errores import CuentaNoDisponible, ErrorValidacion, LicenciaVencida, NoAutenticado, SinPermiso
from src.core.seguridad import AUDIENCIA_SESION, EMISOR_SESION, Usuario, validar_id_token
from src.core.tiempo import a_texto, ahora_utc, desde_texto
from src.db.connection import connection
from src.services.cliente_service import ClienteService
from src.services.usuario_service import UsuarioService

log = logging.getLogger(__name__)

MAX_INTENTOS = 5
MINUTOS_BLOQUEO = 15
# Dos pestañas pueden refrescar a la vez: reusar un token recién usado no revoca la sesión.
GRACIA_REFRESCO_SEGUNDOS = 10
LARGO_MINIMO_SECRETO = 32
PASSWORDS_COMUNES = {"1234567890", "contrasena", "contraseña1", "password123", "qwertyuiop", "doctacar123"}

SCOPES = {
    "CLIENTE": "read:vehiculos read:reservas write:reservas confirm:reservas",
    "OPERADOR": "read:vehiculos write:vehiculos read:reservas write:reservas confirm:reservas",
}

_hasher = PasswordHasher()
# Se verifica contra este hash si el email no existe, así la respuesta tarda lo mismo.
_HASH_FALSO = _hasher.hash(secrets.token_hex(16))
_CREDENCIALES_INVALIDAS = "El email o la contraseña no son correctos."


def _hash_refresco(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _password_correcta(hash_guardado: str, password: str) -> bool:
    try:
        return _hasher.verify(hash_guardado, password)
    except (VerificationError, InvalidHashError):
        return False


def _validar_password(password: str, email: str) -> None:
    if password.lower() in PASSWORDS_COMUNES or email.split("@")[0] in password.lower():
        raise ErrorValidacion(
            "La contraseña es demasiado fácil de adivinar.",
            errores=[{"campo": "password", "mensaje": "Elegí una contraseña que no sea común ni incluya tu email."}],
        )


def _cuenta(usuario: dict) -> dict:
    return {
        "email": usuario["email"],
        "nombre": usuario["nombre"],
        "rol": usuario["rol"],
        "scopes": SCOPES[usuario["rol"]].split(),
        "cliente_dni": usuario["cliente_dni"],
        "licencia_vencimiento": usuario["licencia_vencimiento"],
    }


def _emitir_acceso(usuario: dict) -> str:
    s = get_settings()
    if len(s.auth_jwt_secret) < LARGO_MINIMO_SECRETO:
        raise RuntimeError(f"AUTH_JWT_SECRET tiene que tener al menos {LARGO_MINIMO_SECRETO} caracteres.")
    ahora = ahora_utc()
    claims = {
        "iss": EMISOR_SESION,
        "aud": AUDIENCIA_SESION,
        "sub": f"usuario|{usuario['id']}",
        "iat": ahora,
        "exp": ahora + timedelta(minutes=s.acceso_minutos),
        "scope": SCOPES[usuario["rol"]],
    }
    if usuario["cliente_dni"]:
        claims["dni"] = usuario["cliente_dni"]
    return jwt.encode(claims, s.auth_jwt_secret, algorithm="HS256")


def _nueva_sesion(usuario: dict, familia: str | None = None, cx=None) -> tuple[str, str]:
    refresco = secrets.token_urlsafe(32)
    expira = ahora_utc() + timedelta(days=get_settings().refresco_dias)
    UsuarioService(cx).post_sesion(
        usuario["id"], familia or secrets.token_urlsafe(16), _hash_refresco(refresco), a_texto(expira)
    )
    return _emitir_acceso(usuario), refresco


def registrar(nombre, apellido, dni, email, password) -> tuple[dict, str, str]:
    _validar_password(password, email)
    # Fuera de la transacción: Argon2 tarda y no hay que retener el permiso de escritura.
    password_hash = _hasher.hash(password)
    with connection(inmediata=True) as cx:
        usuarios, clientes = UsuarioService(cx), ClienteService(cx)
        # Mismo mensaje para email y DNI. Un DNI ya cargado tampoco se puede reclamar: daría
        # acceso a las reservas de esa persona.
        if usuarios.get_by_email(email) or clientes.get_by_dni(dni):
            raise CuentaNoDisponible("No pudimos crear la cuenta con esos datos.")
        cliente = clientes.post(
            {
                "dni": dni,
                "nombre": nombre,
                "apellido": apellido,
                "email": email,
                "licencia_vencimiento": None,
                "estado": "ACTIVO",
            }
        )
        nuevo = usuarios.post(email, f"{nombre} {apellido}", password_hash, "CLIENTE", cliente["id"])
        usuario = usuarios.get_by_id(nuevo["id"])
        acceso, refresco = _nueva_sesion(usuario, cx=cx)
    log.info("Cuenta creada", extra={"usuario": f"usuario|{usuario['id']}"})
    return _cuenta(usuario), acceso, refresco


def ingresar(email: str, password: str) -> tuple[dict, str, str]:
    usuario = UsuarioService().get_by_email(email)
    # Verifica siempre, también si no existe o está bloqueado: el tiempo no da pistas. Va fuera de
    # la transacción porque Argon2 tarda.
    correcta = _password_correcta(usuario["password_hash"] if usuario else _HASH_FALSO, password)
    bloqueado = False
    if usuario:
        # Se relee y se cuenta en la misma transacción: pedidos en paralelo no pisan el contador.
        with connection(inmediata=True) as cx:
            usuarios = UsuarioService(cx)
            actual = usuarios.get_by_id(usuario["id"])
            bloqueado = bool(actual["bloqueado_hasta"]) and desde_texto(actual["bloqueado_hasta"]) > ahora_utc()
            if not bloqueado and not correcta:
                intentos = actual["intentos_fallidos"] + 1
                hasta = None
                if intentos >= MAX_INTENTOS:
                    hasta, intentos = a_texto(ahora_utc() + timedelta(minutes=MINUTOS_BLOQUEO)), 0
                    log.warning("Cuenta bloqueada por intentos fallidos", extra={"usuario": f"usuario|{actual['id']}"})
                usuarios.put_intentos(actual["id"], intentos, hasta)
            elif not bloqueado and (actual["intentos_fallidos"] or actual["bloqueado_hasta"]):
                usuarios.put_intentos(actual["id"], 0, None)
    if not usuario or bloqueado or not correcta:
        raise NoAutenticado(_CREDENCIALES_INVALIDAS)
    if usuario["cliente_estado"] == "BLOQUEADO":
        raise SinPermiso("La cuenta está bloqueada. Contactá a una sucursal.")
    acceso, refresco = _nueva_sesion(usuario)
    return _cuenta(usuario), acceso, refresco


def refrescar(token: str | None) -> tuple[dict, str, str]:
    """Rota el refresh token. Si reaparece uno ya usado, puede haber sido robado: se revoca toda
    la familia, y la persona tiene que volver a ingresar."""
    invalida = NoAutenticado("La sesión no es válida.")
    if not token:
        raise invalida
    ahora = ahora_utc()
    with connection(inmediata=True) as cx:
        usuarios = UsuarioService(cx)
        sesion = usuarios.get_sesion(_hash_refresco(token))
        usuario = usuarios.get_by_id(sesion["usuario_id"]) if sesion else None
        reusada = bool(sesion and sesion["usado_en"])
        vigente = bool(sesion) and not reusada and not sesion["revocada"] and desde_texto(sesion["expira_en"]) > ahora
        vigente = vigente and usuario["cliente_estado"] != "BLOQUEADO"
        if reusada and (ahora - desde_texto(sesion["usado_en"])).total_seconds() > GRACIA_REFRESCO_SEGUNDOS:
            usuarios.revocar_familia(sesion["familia"])
            log.warning("Refresh token reutilizado", extra={"usuario": f"usuario|{usuario['id']}"})
        if vigente:
            usuarios.put_sesion_usada(sesion["id"], a_texto(ahora))
            acceso, refresco = _nueva_sesion(usuario, sesion["familia"], cx)
    if not vigente:
        raise invalida
    return _cuenta(usuario), acceso, refresco


def salir(token: str | None) -> None:
    sesion = UsuarioService().get_sesion(_hash_refresco(token)) if token else None
    if sesion:
        UsuarioService().revocar_familia(sesion["familia"])


def cuenta(sub: str) -> dict:
    usuario = UsuarioService().get_by_id(int(sub.removeprefix("usuario|")))
    if usuario is None:
        raise NoAutenticado("La sesión no es válida.")
    return _cuenta(usuario)


def _desafio(verificador: str) -> str:
    digest = hashlib.sha256(verificador.encode()).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode()


def retorno_auth0() -> str:
    return f"{get_settings().panel_url}/api/v1/auth/auth0/retorno"


def iniciar_auth0() -> tuple[str, str] | None:
    """Devuelve la URL de Auth0 y el valor de la cookie temporal (state, verificador y nonce)."""
    s = get_settings()
    if not s.auth0_spa_client_id:
        return None
    state, verificador, nonce = (secrets.token_urlsafe(32) for _ in range(3))
    parametros = {
        "response_type": "code",
        "client_id": s.auth0_spa_client_id,
        "redirect_uri": retorno_auth0(),
        "scope": "openid email",
        "state": state,
        "nonce": nonce,
        "code_challenge": _desafio(verificador),
        "code_challenge_method": "S256",
    }
    return f"https://{s.auth0_domain}/authorize?{urlencode(parametros)}", f"{state}.{verificador}.{nonce}"


def completar_auth0(code: str | None, state: str | None, temporal: str | None) -> tuple[dict, str, str]:
    """Canjea el código por un ID token. Solo entra quien ya tiene cuenta con ese email
    verificado: un cliente necesita DNI, que Auth0 no conoce."""
    rechazo = NoAutenticado("No se pudo ingresar con Auth0.")
    partes = (temporal or "").split(".")
    if not code or not state or len(partes) != 3 or not hmac.compare_digest(state, partes[0]):
        raise rechazo
    _, verificador, nonce = partes
    s = get_settings()
    try:
        respuesta = httpx.post(
            f"https://{s.auth0_domain}/oauth/token",
            json={
                "grant_type": "authorization_code",
                "client_id": s.auth0_spa_client_id,
                "code": code,
                "code_verifier": verificador,
                "redirect_uri": retorno_auth0(),
            },
            timeout=10,
        )
        respuesta.raise_for_status()
        claims = validar_id_token(respuesta.json()["id_token"], s.auth0_spa_client_id)
    except (httpx.HTTPError, jwt.PyJWTError, KeyError, ValueError) as error:
        log.warning("Falló el ingreso con Auth0", extra={"error": type(error).__name__})
        raise rechazo from error
    if claims.get("nonce") != nonce or not claims.get("email_verified") or not claims.get("email"):
        raise rechazo
    usuario = UsuarioService().get_by_email(str(claims["email"]).lower())
    if usuario is None or usuario["cliente_estado"] == "BLOQUEADO":
        raise rechazo
    if usuario["rol"] == "CLIENTE" and not usuario["email_verificado"]:
        _reclamar_cuenta(usuario["id"])
    acceso, refresco = _nueva_sesion(usuario)
    return _cuenta(usuario), acceso, refresco


def _reclamar_cuenta(usuario_id: int) -> None:
    """El registro público no comprueba el email, así que la cuenta pudo crearla otra persona.
    Al primer ingreso con Auth0, que sí lo comprueba, se anulan la contraseña y las sesiones."""
    password_hash = _hasher.hash(secrets.token_urlsafe(32))
    with connection(inmediata=True) as cx:
        usuarios = UsuarioService(cx)
        usuarios.put_verificado(usuario_id, password_hash)
        usuarios.revocar_sesiones(usuario_id)


def sesion_vigente(sub: str) -> bool:
    """False si la cuenta cerró todas sus sesiones, vencieron o quedó bloqueada."""
    usuario_id = int(sub.removeprefix("usuario|"))
    return UsuarioService().get_sesion_activa(usuario_id, a_texto(ahora_utc())) is not None


def guardar_licencia(usuario: Usuario, licencia: date) -> dict:
    """Se pide antes del primer alquiler. Una cuenta de operador no tiene licencia que cargar."""
    if not usuario.cliente_dni:
        raise SinPermiso("Solo las cuentas de clientes tienen licencia.")
    # Vence al terminar ese día. Se compara con la fecha UTC, que nunca va por detrás de la local.
    if licencia < ahora_utc().date():
        raise LicenciaVencida("Esa licencia ya venció. Cargá el vencimiento de una licencia vigente.")
    ClienteService().put_licencia(usuario.cliente_dni, licencia.isoformat())
    return cuenta(usuario.sub)


def crear_operador(email: str, password: str) -> bool:
    if UsuarioService().get_by_email(email):
        return False
    UsuarioService().post(email, "Operador", _hasher.hash(password), "OPERADOR")
    return True
