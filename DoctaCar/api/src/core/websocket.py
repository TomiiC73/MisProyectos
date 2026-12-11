"""Conexiones abiertas en /ws/disponibilidad y envío de avisos a todas."""

import asyncio
import hashlib
import hmac
import logging

from fastapi import WebSocket

from src.core.config import get_settings
from src.core.seguridad import Usuario

log = logging.getLogger(__name__)


class CanalDisponibilidad:
    def __init__(self):
        self._conexiones: dict[WebSocket, Usuario] = {}
        self._loop: asyncio.AbstractEventLoop | None = None

    def iniciar(self, loop: asyncio.AbstractEventLoop) -> None:
        self._loop = loop

    async def conectar(self, ws: WebSocket, usuario: Usuario) -> None:
        self._conexiones[ws] = usuario

    def desconectar(self, ws: WebSocket) -> None:
        self._conexiones.pop(ws, None)

    @property
    def cantidad(self) -> int:
        return len(self._conexiones)

    async def _enviar(self, mensaje: dict, titular: str | None) -> None:
        for ws, usuario in list(self._conexiones.items()):
            try:
                await ws.send_json(_para(usuario, mensaje, titular))
            except Exception:
                self.desconectar(ws)

    def avisar(self, mensaje: dict, titular: str | None = None) -> None:
        """Se puede llamar desde los endpoints síncronos, que corren en otro hilo."""
        if self._loop is None or not self._conexiones:
            return
        asyncio.run_coroutine_threadsafe(self._enviar(mensaje, titular), self._loop)
        log.info("Aviso de disponibilidad", extra={"aviso": mensaje["evento"], "conexiones": self.cantidad})


def _para(usuario: Usuario, mensaje: dict, titular: str | None) -> dict:
    """Un cliente no recibe el número de reservas ajenas. En su lugar va un identificador negativo
    y estable, que alcanza para emparejar el aviso de ocupado con el de liberado."""
    if not usuario.cliente_dni or "reservaId" not in mensaje or usuario.cliente_dni == titular:
        return mensaje
    secreto = get_settings().auth_jwt_secret.encode()
    resumen = hmac.new(secreto, str(mensaje["reservaId"]).encode(), hashlib.sha256).hexdigest()
    return {**mensaje, "reservaId": -(int(resumen[:12], 16) + 1)}


canal_disponibilidad = CanalDisponibilidad()
