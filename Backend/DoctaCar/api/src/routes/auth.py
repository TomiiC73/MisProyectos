from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Request, Response
from fastapi.responses import RedirectResponse

from src.core.config import get_settings
from src.core.errores import NoAutenticado
from src.core.seguridad import COOKIE_ACCESO, COOKIE_REFRESCO, Usuario, exigir_csrf, get_usuario, validar_cookie
from src.managers import auth_manager
from src.routes.errores import E400, E401, E403, E409
from src.schemas.auth import Cuenta, Ingreso, Licencia, Registro

router = APIRouter(prefix="/api/v1/auth", tags=["Cuentas"], dependencies=[Depends(exigir_csrf)])

RUTA_REFRESCO = "/api/v1/auth"
RUTA_AUTH0 = "/api/v1/auth/auth0"
COOKIE_AUTH0 = "dc_auth0"


def _guardar_cookies(respuesta: Response, acceso: str, refresco: str) -> None:
    """HttpOnly: el JavaScript del panel nunca ve los tokens. Strict: no viajan desde otro sitio."""
    s = get_settings()
    comunes = {"httponly": True, "secure": s.cookie_segura, "samesite": "strict"}
    respuesta.set_cookie(COOKIE_ACCESO, acceso, max_age=s.acceso_minutos * 60, path="/", **comunes)
    respuesta.set_cookie(COOKIE_REFRESCO, refresco, max_age=s.refresco_dias * 86400, path=RUTA_REFRESCO, **comunes)


def _borrar_cookies(respuesta: Response) -> None:
    respuesta.delete_cookie(COOKIE_ACCESO, path="/")
    respuesta.delete_cookie(COOKIE_REFRESCO, path=RUTA_REFRESCO)


@router.post(
    "/registro",
    status_code=201,
    response_model=Cuenta,
    responses={**E400, **E409},
    summary="Crear una cuenta de cliente",
    description="Público. Deja la sesión iniciada con cookies HttpOnly.",
)
def registrar(datos: Registro, respuesta: Response):
    cuenta, acceso, refresco = auth_manager.registrar(
        datos.nombre, datos.apellido, datos.dni, datos.email, datos.password
    )
    _guardar_cookies(respuesta, acceso, refresco)
    return cuenta


@router.post(
    "/ingreso",
    response_model=Cuenta,
    responses={**E400, **E401, **E403},
    summary="Iniciar sesión",
    description="Público. Cinco intentos fallidos bloquean la cuenta 15 minutos.",
)
def ingresar(datos: Ingreso, respuesta: Response):
    cuenta, acceso, refresco = auth_manager.ingresar(datos.email, datos.password)
    _guardar_cookies(respuesta, acceso, refresco)
    return cuenta


@router.post("/refresco", response_model=Cuenta, responses=E401, summary="Renovar la sesión")
def refrescar(respuesta: Response, dc_refresco: Annotated[str | None, Cookie()] = None):
    cuenta, acceso, refresco = auth_manager.refrescar(dc_refresco)
    _guardar_cookies(respuesta, acceso, refresco)
    return cuenta


@router.post("/salida", status_code=204, summary="Cerrar la sesión")
def salir(respuesta: Response, dc_refresco: Annotated[str | None, Cookie()] = None):
    auth_manager.salir(dc_refresco)
    _borrar_cookies(respuesta)


@router.get("/auth0/inicio", status_code=302, summary="Ir al ingreso con Auth0")
def iniciar_auth0():
    inicio = auth_manager.iniciar_auth0()
    if inicio is None:
        return RedirectResponse("/ingresar?error=auth0", status_code=302)
    url, temporal = inicio
    respuesta = RedirectResponse(url, status_code=302)
    # Lax: esta cookie tiene que volver en la redirección que llega desde Auth0.
    respuesta.set_cookie(
        COOKIE_AUTH0,
        temporal,
        max_age=600,
        path=RUTA_AUTH0,
        httponly=True,
        secure=get_settings().cookie_segura,
        samesite="lax",
    )
    return respuesta


@router.get("/auth0/retorno", status_code=302, summary="Volver del ingreso con Auth0")
def volver_de_auth0(
    code: str | None = None, state: str | None = None, dc_auth0: Annotated[str | None, Cookie()] = None
):
    try:
        _, acceso, refresco = auth_manager.completar_auth0(code, state, dc_auth0)
    except NoAutenticado:
        respuesta = RedirectResponse("/ingresar?error=auth0", status_code=302)
    else:
        respuesta = RedirectResponse("/", status_code=302)
        _guardar_cookies(respuesta, acceso, refresco)
    respuesta.delete_cookie(COOKIE_AUTH0, path=RUTA_AUTH0)
    return respuesta


@router.put(
    "/licencia",
    response_model=Cuenta,
    responses={**E400, **E401, **E403},
    summary="Cargar el vencimiento de la licencia",
    description="Lo carga el cliente antes de su primer alquiler.",
)
def guardar_licencia(datos: Licencia, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return auth_manager.guardar_licencia(usuario, datos.licencia_vencimiento)


@router.get("/yo", response_model=Cuenta, responses=E401, summary="Ver la cuenta de la sesión")
def yo(request: Request):
    # Solo la cookie: un token de Auth0 identifica a un sistema, no a una cuenta del panel.
    cookie = request.cookies.get(COOKIE_ACCESO)
    if not cookie:
        raise NoAutenticado("No hay una sesión iniciada.")
    return auth_manager.cuenta(validar_cookie(cookie).sub)
