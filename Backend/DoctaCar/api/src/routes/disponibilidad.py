import asyncio
import logging
import time

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status
from starlette.concurrency import run_in_threadpool

from src.core.config import get_settings
from src.core.errores import ErrorApi
from src.core.seguridad import COOKIE_ACCESO, Usuario, validar_cookie, validar_token
from src.core.websocket import canal_disponibilidad
from src.managers import auth_manager

router = APIRouter()
log = logging.getLogger(__name__)

# Cada cuánto se vuelve a comprobar que quien está conectado sigue autorizado.
REVISION_SEGUNDOS = 30


async def _sigue_autorizado(usuario: Usuario, por_token: bool) -> bool:
    """Un token de integrador vale hasta su vencimiento. La cookie del panel vence a los 15
    minutos y se renueva por HTTP, así que ahí lo que se mira es la sesión."""
    if por_token:
        return usuario.expira is None or time.time() < usuario.expira
    return await run_in_threadpool(auth_manager.sesion_vigente, usuario.sub)


@router.websocket("/ws/disponibilidad")
async def disponibilidad(ws: WebSocket, token: str | None = None):
    """Un integrador manda el token en ?token= porque el navegador no puede agregar headers. El
    panel usa la cookie, y como los WebSocket no pasan por CORS se valida el Origin.
    Necesita el scope read:vehiculos."""
    cookie = ws.cookies.get(COOKIE_ACCESO)
    try:
        if token:
            usuario = await run_in_threadpool(validar_token, token)
        elif cookie:
            origenes = [o.strip() for o in get_settings().cors_origins.split(",")]
            if ws.headers.get("origin") not in origenes:
                raise ErrorApi("Origen no permitido.")
            usuario = validar_cookie(cookie)
        else:
            raise ErrorApi("Falta el token.")
        usuario.requiere("read:vehiculos")
    except ErrorApi as error:
        await ws.close(code=status.WS_1008_POLICY_VIOLATION, reason=error.detalle[:120])
        return
    await ws.accept()
    await canal_disponibilidad.conectar(ws, usuario)
    log.info("WebSocket conectado", extra={"usuario": usuario.sub, "conexiones": canal_disponibilidad.cantidad})
    await ws.send_json({"evento": "conectado", "mensaje": "Escuchando cambios de disponibilidad."})
    try:
        while True:
            espera = REVISION_SEGUNDOS
            if token and usuario.expira:
                espera = max(0.0, min(espera, usuario.expira - time.time()))
            try:
                await asyncio.wait_for(ws.receive_text(), timeout=espera)
            except TimeoutError:
                pass
            if not await _sigue_autorizado(usuario, bool(token)):
                await ws.close(code=status.WS_1008_POLICY_VIOLATION, reason="La sesión venció.")
                break
    except WebSocketDisconnect:
        pass
    finally:
        canal_disponibilidad.desconectar(ws)
