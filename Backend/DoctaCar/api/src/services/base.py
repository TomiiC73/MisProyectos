from typing import Any

from src.db.connection import Conexion, connection, es_escritura


class BaseService:
    """Ejecuta procedures. Si recibe una conexión, se suma a esa transacción; si no, cada
    llamada abre la suya y connection() decide el commit por el prefijo del procedure."""

    def __init__(self, cx: Conexion | None = None):
        self._cx = cx

    def _call(self, procedure: str, /, **params: Any) -> list[dict]:
        if self._cx is not None:
            return self._cx.call(procedure, **params)
        # Una escritura toma el permiso desde el BEGIN: si lo pidiera a mitad de la transacción,
        # SQLite respondería "database is locked" sin esperar el busy_timeout.
        with connection(inmediata=es_escritura(procedure)) as cx:
            return cx.call(procedure, **params)

    def _call_one(self, procedure: str, /, **params: Any) -> dict | None:
        filas = self._call(procedure, **params)
        return filas[0] if filas else None
