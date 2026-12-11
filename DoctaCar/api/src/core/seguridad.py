"""Autenticación: JWT de Auth0 para integradores (ADR-0004), cookie de sesión para el panel
(ADR-0008) y API key."""

import hmac
import logging
from dataclasses import dataclass, field

import jwt
from fastapi import Header, Request

from src.core.config import get_settings
from src.core.errores import NoAutenticado, SinPermiso

log = logging.getLogger(__name__)

COOKIE_ACCESO = "dc_acceso"
COOKIE_REFRESCO = "dc_refresco"
HEADER_CSRF = "x-csrf-protection"
EMISOR_SESION = "doctacar"
AUDIENCIA_SESION = "doctacar-panel"
METODOS_SEGUROS = ("GET", "HEAD", "OPTIONS")

_jwks: jwt.PyJWKClient | None = None


def _cliente_jwks() -> jwt.PyJWKClient:
    global _jwks
    url = get_settings().jwks_url
    if _jwks is None or _jwks.uri != url:
        _jwks = jwt.PyJWKClient(url, cache_keys=True, lifespan=3600, timeout=10)
    return _jwks


@dataclass
class Usuario:
    sub: str
    scopes: set[str] = field(default_factory=set)
    # Solo en las cuentas de clientes: acota sus reservas y contratos a los propios.
    cliente_dni: str | None = None
    # Vencimiento del JWT (epoch), para cortar las conexiones que quedan abiertas.
    expira: int | None = None

    def tiene(self, scope: str) -> bool:
        return scope in self.scopes

    def requiere(self, scope: str) -> None:
        if not self.tiene(scope):
            raise SinPermiso(f"La operación necesita el scope {scope}.")


def validar_id_token(token: str, client_id: str) -> dict:
    """ID token del ingreso con Auth0. El audience es el client id de la aplicación."""
    s = get_settings()
    clave = _cliente_jwks().get_signing_key_from_jwt(token).key
    return jwt.decode(
        token,
        clave,
        algorithms=["RS256"],
        audience=client_id,
        issuer=s.issuer,
        options={"require": ["exp", "iss", "aud", "sub"]},
    )


def validar_token(token: str) -> Usuario:
    """Verifica firma (RS256 con la clave pública del JWKS), issuer, audience y expiración."""
    s = get_settings()
    try:
        clave = _cliente_jwks().get_signing_key_from_jwt(token).key
        claims = jwt.decode(
            token,
            clave,
            algorithms=["RS256"],
            audience=s.auth0_audience,
            issuer=s.issuer,
            options={"require": ["exp", "iss", "aud", "sub"]},
        )
    except jwt.ExpiredSignatureError as error:
        raise NoAutenticado("El token expiró.") from error
    except jwt.InvalidAudienceError as error:
        raise NoAutenticado("El token no es para esta API (audience incorrecto).") from error
    except jwt.InvalidIssuerError as error:
        raise NoAutenticado("El token no fue emitido por nuestro tenant (issuer incorrecto).") from error
    except jwt.PyJWKClientConnectionError as error:
        log.error("No se pudo descargar el JWKS", extra={"jwks_url": s.jwks_url})
        raise NoAutenticado("No se pudo validar el token.") from error
    except jwt.PyJWTError as error:
        raise NoAutenticado("El token no es válido.") from error
    # client_credentials manda los scopes en "scope"; el login del panel con RBAC los manda
    # en "permissions".
    scopes = set(str(claims.get("scope", "")).split()) | set(claims.get("permissions", []))
    return Usuario(sub=claims["sub"], scopes=scopes, expira=claims["exp"])


def validar_cookie(token: str) -> Usuario:
    """El token de la cookie solo se acepta con HS256 y con su propio issuer y audience, y
    validar_token solo acepta RS256: un token de un esquema nunca pasa por el otro."""
    s = get_settings()
    try:
        claims = jwt.decode(
            token,
            s.auth_jwt_secret,
            algorithms=["HS256"],
            audience=AUDIENCIA_SESION,
            issuer=EMISOR_SESION,
            options={"require": ["exp", "iss", "aud", "sub"]},
        )
    except jwt.ExpiredSignatureError as error:
        raise NoAutenticado("La sesión expiró.") from error
    except jwt.PyJWTError as error:
        raise NoAutenticado("La sesión no es válida.") from error
    return Usuario(
        sub=claims["sub"],
        scopes=set(claims.get("scope", "").split()),
        cliente_dni=claims.get("dni"),
        expira=claims["exp"],
    )


def exigir_csrf(request: Request) -> None:
    """Un sitio ajeno no puede agregar este header sin pasar por CORS."""
    if request.method not in METODOS_SEGUROS and request.headers.get(HEADER_CSRF) != "1":
        raise SinPermiso("Falta el header de protección CSRF.")


def get_usuario(request: Request, authorization: str | None = Header(default=None)) -> Usuario:
    cookie = request.cookies.get(COOKIE_ACCESO)
    if authorization:
        esquema, _, token = authorization.partition(" ")
        if esquema.lower() != "bearer" or not token:
            raise NoAutenticado("El header Authorization tiene que ser 'Bearer <token>'.")
        usuario = validar_token(token.strip())
    elif cookie:
        exigir_csrf(request)
        usuario = validar_cookie(cookie)
    else:
        raise NoAutenticado("Falta el header Authorization con el token.")
    request.state.usuario = usuario.sub
    return usuario


def validar_api_key(x_api_key: str | None = Header(default=None)) -> None:
    clave = get_settings().api_key
    # Sin clave propia no se atiende a nadie: el valor de ejemplo es público.
    if clave in ("", "cambiar-api-key") or not x_api_key or not hmac.compare_digest(x_api_key, clave):
        raise NoAutenticado("La API key no es válida.")
