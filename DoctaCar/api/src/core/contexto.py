"""Correlation id del pedido en curso. Lo pone el middleware HTTP o el worker al recibir un
mensaje, y lo leen los logs y el publicador de eventos."""

import uuid
from contextvars import ContextVar

_correlation_id: ContextVar[str | None] = ContextVar("correlation_id", default=None)


def correlation_id_actual() -> str:
    valor = _correlation_id.get()
    if valor is None:
        valor = str(uuid.uuid4())
        _correlation_id.set(valor)
    return valor


def fijar_correlation_id(valor: str | None) -> str:
    valor = valor or str(uuid.uuid4())
    _correlation_id.set(valor)
    return valor
