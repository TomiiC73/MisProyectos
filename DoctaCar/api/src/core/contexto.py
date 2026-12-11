"""Correlation id del pedido en curso. Lo pone el middleware HTTP o el worker al recibir un
mensaje, y lo leen los logs y el publicador de eventos."""

import re
import uuid
from contextvars import ContextVar

# Va a los logs, a los eventos y a la respuesta: no se acepta cualquier texto del cliente.
_FORMATO = re.compile(r"[A-Za-z0-9-]{1,64}")

_correlation_id: ContextVar[str | None] = ContextVar("correlation_id", default=None)


def correlation_id_actual() -> str:
    valor = _correlation_id.get()
    if valor is None:
        valor = str(uuid.uuid4())
        _correlation_id.set(valor)
    return valor


def fijar_correlation_id(valor: str | None) -> str:
    if not valor or not _FORMATO.fullmatch(valor):
        valor = str(uuid.uuid4())
    _correlation_id.set(valor)
    return valor
