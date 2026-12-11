import logging

from src.core import metricas
from src.core.tiempo import a_texto, ahora_utc
from src.services.cliente_service import ClienteService
from src.services.reserva_service import ReservaService

log = logging.getLogger(__name__)


class NotificacionManager:
    """Lo usa el worker al recibir reserva.confirmada."""

    def notificar_confirmacion(self, evento: dict) -> None:
        reserva_id = evento["reservaId"]
        reserva = ReservaService().get_by_id(reserva_id)
        if reserva is None:
            log.warning("El evento es de una reserva que no existe", extra={"reserva_id": reserva_id})
            return
        if reserva["notificada_en"] is not None:
            log.info("La reserva ya estaba notificada", extra={"reserva_id": reserva_id})
            return
        cliente = ClienteService().get_by_dni(reserva["cliente_dni"])
        # Envío simulado: en un sistema real acá se llamaría al proveedor de email.
        log.info(
            "Email enviado (simulado)",
            extra={
                "reserva_id": reserva_id,
                "para": cliente["email"] if cliente else None,
                "asunto": f"Tu reserva {reserva_id} está confirmada",
                "contrato": evento.get("contrato"),
                "patente": evento.get("patente"),
            },
        )
        if ReservaService().put_notificada(reserva_id, a_texto(ahora_utc())):
            metricas.NOTIFICACIONES_ENVIADAS.inc()
