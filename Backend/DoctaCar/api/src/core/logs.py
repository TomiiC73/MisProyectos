"""Logs en JSON, uno por línea, con correlation_id y trace_id para cruzarlos con Jaeger."""

import logging
import sys

from opentelemetry import trace
from pythonjsonlogger.json import JsonFormatter

from src.core.contexto import _correlation_id


class _ContextoFilter(logging.Filter):
    def __init__(self, servicio: str):
        super().__init__()
        self.servicio = servicio

    def filter(self, record: logging.LogRecord) -> bool:
        record.servicio = self.servicio
        record.correlation_id = _correlation_id.get()
        ctx = trace.get_current_span().get_span_context()
        record.trace_id = format(ctx.trace_id, "032x") if ctx.is_valid else None
        return True


def configurar_logs(servicio: str, nivel: str = "INFO") -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.addFilter(_ContextoFilter(servicio))
    handler.setFormatter(
        JsonFormatter(
            "%(asctime)s %(levelname)s %(name)s %(message)s",
            rename_fields={"asctime": "fecha", "levelname": "nivel", "name": "logger", "message": "mensaje"},
            datefmt="%Y-%m-%dT%H:%M:%S%z",
        )
    )
    raiz = logging.getLogger()
    raiz.handlers = [handler]
    raiz.setLevel(nivel)
    # uvicorn trae sus propios handlers: los mandamos al JSON y apagamos el access log
    # (lo reemplaza el log de cada pedido del middleware).
    for nombre in ("uvicorn", "uvicorn.error"):
        logging.getLogger(nombre).handlers = []
        logging.getLogger(nombre).propagate = True
    logging.getLogger("uvicorn.access").disabled = True
    logging.getLogger("pika").setLevel(logging.WARNING)
