"""Ejecución de procedures.

Cada procedure es un .sql de src/db/procedures que una migración guardó en la tabla
`procedimiento`. Los services lo llaman por nombre con connection().

El prefijo del nombre dice si escribe: get_ es lectura; post_, put_, delete_ y change_status_
son escrituras. Al salir del bloque, connection() hace commit si se ejecutó alguna escritura y
rollback si solo hubo lecturas o si hubo un error.
"""

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

from src.core.config import get_settings
from src.core.errores import POR_CODIGO, ErrorApi, PatenteDuplicada

PREFIJOS_ESCRITURA = ("post_", "put_", "delete_", "change_status_")
PREFIJOS_VALIDOS = ("get_", *PREFIJOS_ESCRITURA)


class ProcedureInexistente(Exception):
    pass


def es_escritura(nombre: str) -> bool:
    return nombre.startswith(PREFIJOS_ESCRITURA)


class Conexion:
    def __init__(self, raw: sqlite3.Connection):
        self._raw = raw
        self.escribio = False

    def call(self, procedure: str, /, **params: Any) -> list[dict]:
        if not procedure.startswith(PREFIJOS_VALIDOS):
            raise ValueError(f"El procedure {procedure} no tiene un prefijo válido.")
        fila = self._raw.execute("SELECT cuerpo FROM procedimiento WHERE nombre = ?", (procedure,)).fetchone()
        if fila is None:
            raise ProcedureInexistente(procedure)
        if es_escritura(procedure):
            self.escribio = True
        try:
            cursor = self._raw.execute(fila["cuerpo"], params)
        except sqlite3.IntegrityError as error:
            raise _traducir(error) from error
        return [dict(r) for r in cursor.fetchall()]

    def call_one(self, procedure: str, /, **params: Any) -> dict | None:
        filas = self.call(procedure, **params)
        return filas[0] if filas else None


def _traducir(error: sqlite3.IntegrityError) -> Exception:
    mensaje = str(error)
    codigo, _, detalle = mensaje.partition("|")
    if codigo in POR_CODIGO:
        return POR_CODIGO[codigo](detalle)
    if "UNIQUE constraint failed: vehiculo.patente" in mensaje:
        return PatenteDuplicada("Ya existe un vehículo con esa patente.")
    return error


def abrir(ruta: str | None = None) -> sqlite3.Connection:
    # isolation_level=None: las transacciones las maneja connection() con BEGIN explícito.
    raw = sqlite3.connect(
        ruta or get_settings().database_path,
        isolation_level=None,
        timeout=30,
        check_same_thread=False,
    )
    raw.row_factory = sqlite3.Row
    raw.execute("PRAGMA foreign_keys = ON")
    raw.execute("PRAGMA busy_timeout = 30000")
    # WAL: las lecturas no bloquean a las escrituras. Queda guardado en el archivo de la base.
    raw.execute("PRAGMA journal_mode = WAL")
    raw.execute("PRAGMA synchronous = NORMAL")
    return raw


@contextmanager
def connection(inmediata: bool = False) -> Iterator[Conexion]:
    """Abre una transacción.

    Con inmediata=True arranca con BEGIN IMMEDIATE y toma el permiso de escritura desde el
    principio. La usan las transacciones que leen y después escriben: si pidieran el permiso
    a mitad de camino, SQLite respondería "database is locked" sin esperar el busy_timeout.
    """
    raw = abrir()
    cx = Conexion(raw)
    try:
        raw.execute("BEGIN IMMEDIATE" if inmediata else "BEGIN")
        try:
            yield cx
        except BaseException:
            raw.execute("ROLLBACK")
            raise
        else:
            raw.execute("COMMIT" if cx.escribio else "ROLLBACK")
    finally:
        raw.close()


__all__ = ["Conexion", "ErrorApi", "ProcedureInexistente", "abrir", "connection", "es_escritura"]
