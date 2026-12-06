"""Publica eventos en RabbitMQ (ADR-0005). Es acceso a datos: no decide nada de negocio."""

import json
import logging

import pika
from opentelemetry import propagate

from src.core.config import get_settings
from src.core.contexto import correlation_id_actual

log = logging.getLogger(__name__)


def parametros_rabbitmq() -> pika.ConnectionParameters:
    s = get_settings()
    return pika.ConnectionParameters(
        host=s.rabbitmq_host,
        port=s.rabbitmq_port,
        credentials=pika.PlainCredentials(s.rabbitmq_user, s.rabbitmq_password),
        heartbeat=30,
        blocked_connection_timeout=5,
        connection_attempts=1,
        socket_timeout=5,
    )


def declarar_topologia(canal) -> None:
    s = get_settings()
    canal.exchange_declare(exchange=s.rabbitmq_exchange, exchange_type="topic", durable=True)
    canal.queue_declare(queue=s.rabbitmq_cola, durable=True)
    canal.queue_bind(queue=s.rabbitmq_cola, exchange=s.rabbitmq_exchange, routing_key="reserva.*")


class EventoService:
    def publicar(self, routing_key: str, evento: dict) -> bool:
        """Publica el evento. Si RabbitMQ no responde, lo registra en el log y devuelve False:
        la confirmación ya quedó guardada (limitación aceptada en ADR-0005)."""
        headers = {"correlation_id": correlation_id_actual()}
        propagate.inject(headers)
        try:
            conexion = pika.BlockingConnection(parametros_rabbitmq())
            try:
                canal = conexion.channel()
                declarar_topologia(canal)
                canal.basic_publish(
                    exchange=get_settings().rabbitmq_exchange,
                    routing_key=routing_key,
                    body=json.dumps(evento).encode(),
                    properties=pika.BasicProperties(
                        content_type="application/json",
                        delivery_mode=pika.DeliveryMode.Persistent,
                        correlation_id=headers["correlation_id"],
                        headers=headers,
                    ),
                )
            finally:
                conexion.close()
        except Exception:
            log.exception("No se pudo publicar el evento", extra={"evento": routing_key})
            return False
        log.info("Evento publicado", extra={"evento": routing_key, "reserva_id": evento.get("reservaId")})
        return True
