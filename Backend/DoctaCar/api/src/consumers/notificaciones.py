"""Worker: consume reserva.confirmada de la cola `notificaciones` y notifica al cliente
(simulado). Se ejecuta con: python -m src.consumers.notificaciones"""

import json
import logging
import time

import pika
from opentelemetry import propagate, trace
from prometheus_client import start_http_server

from src.core.config import get_settings
from src.core.contexto import fijar_correlation_id
from src.core.logs import configurar_logs
from src.core.trazas import configurar_trazas
from src.managers.notificacion_manager import NotificacionManager
from src.services.evento_service import declarar_topologia, parametros_rabbitmq

log = logging.getLogger("src.worker")
tracer = trace.get_tracer(__name__)


def procesar(canal, metodo, propiedades, cuerpo: bytes) -> None:
    headers = propiedades.headers or {}
    fijar_correlation_id(headers.get("correlation_id") or propiedades.correlation_id)
    contexto = propagate.extract(headers)
    with tracer.start_as_current_span("procesar reserva.confirmada", context=contexto, kind=trace.SpanKind.CONSUMER):
        try:
            evento = json.loads(cuerpo)
            log.info("Evento recibido", extra={"evento": metodo.routing_key, "reserva_id": evento.get("reservaId")})
            if metodo.routing_key == "reserva.confirmada":
                NotificacionManager().notificar_confirmacion(evento)
            canal.basic_ack(metodo.delivery_tag)
        except json.JSONDecodeError:
            log.error("Mensaje con JSON inválido: se descarta")
            canal.basic_nack(metodo.delivery_tag, requeue=False)
        except Exception:
            # Se reintenta una vez; si vuelve a fallar se descarta para no trabar la cola.
            log.exception("Error al procesar el evento")
            canal.basic_nack(metodo.delivery_tag, requeue=not metodo.redelivered)


def main() -> None:
    settings = get_settings()
    configurar_logs("worker", settings.log_level)
    configurar_trazas("worker")
    start_http_server(settings.worker_metrics_port)
    while True:
        try:
            conexion = pika.BlockingConnection(parametros_rabbitmq())
            canal = conexion.channel()
            declarar_topologia(canal)
            canal.basic_qos(prefetch_count=10)
            canal.basic_consume(queue=settings.rabbitmq_cola, on_message_callback=procesar)
            log.info("Worker escuchando", extra={"cola": settings.rabbitmq_cola})
            canal.start_consuming()
        except pika.exceptions.AMQPConnectionError:
            log.warning("RabbitMQ no está disponible, reintento en 5 segundos")
            time.sleep(5)


if __name__ == "__main__":
    main()
