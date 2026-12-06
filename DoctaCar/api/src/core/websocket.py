"""Conexiones abiertas en /ws/disponibilidad y envío de avisos a todas."""

import asyncio
import logging

from fastapi import WebSocket

log = logging.getLogger(__name__)


class CanalDisponibilidad:
    def __init__(self):
        self._conexiones: set[WebSocket] = set()
        self._loop: asyncio.AbstractEventLoop | None = None

    def iniciar(self, loop: asyncio.AbstractEventLoop) -> None:
        self._loop = loop

    async def conectar(self, ws: WebSocket) -> None:
        self._conexiones.add(ws)

    def desconectar(self, ws: WebSocket) -> None:
        self._conexiones.discard(ws)

    @property
    def cantidad(self) -> int:
        return len(self._conexiones)

    async def _enviar(self, mensaje: dict) -> None:
        for ws in list(self._conexiones):
            try:
                await ws.send_json(mensaje)
            except Exception:
                self.desconectar(ws)

    def avisar(self, mensaje: dict) -> None:
        """Se puede llamar desde los endpoints síncronos, que corren en otro hilo."""
        if self._loop is None or not self._conexiones:
            return
        asyncio.run_coroutine_threadsafe(self._enviar(mensaje), self._loop)
        log.info("Aviso de disponibilidad", extra={"aviso": mensaje["evento"], "conexiones": self.cantidad})


canal_disponibilidad = CanalDisponibilidad()
