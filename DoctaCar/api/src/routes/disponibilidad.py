import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status
from starlette.concurrency import run_in_threadpool

from src.core.config import get_settings
from src.core.errores import ErrorApi
from src.core.seguridad import COOKIE_ACCESO, validar_cookie, validar_token
from src.core.websocket import canal_disponibilidad

router = APIRouter()
log = logging.getLogger(__name__)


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
    await canal_disponibilidad.conectar(ws)
    log.info("WebSocket conectado", extra={"usuario": usuario.sub, "conexiones": canal_disponibilidad.cantidad})
    await ws.send_json({"evento": "conectado", "mensaje": "Escuchando cambios de disponibilidad."})
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        canal_disponibilidad.desconectar(ws)
