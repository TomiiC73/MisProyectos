"""Métricas Prometheus: las HTTP (latencia, throughput y errores) y las del negocio."""

from prometheus_client import Counter, Histogram
from prometheus_client.core import GaugeMetricFamily
from prometheus_client.registry import Collector

HTTP_DURACION = Histogram(
    "http_request_duration_seconds",
    "Duración de los pedidos HTTP",
    ["method", "route", "status"],
    buckets=(0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 10),
)

RESERVAS_CONFIRMADAS = Counter("reservas_confirmadas_total", "Reservas confirmadas")
RESERVAS_RECHAZADAS = Counter(
    "reservas_rechazadas_total",
    "Confirmaciones rechazadas, por motivo. VEHICULO_NO_DISPONIBLE es un rechazo por "
    "superposición; CLIENTE_BLOQUEADO y LICENCIA_VENCIDA son verificaciones fallidas.",
    ["motivo"],
)
RESERVAS_CREADAS = Counter("reservas_creadas_total", "Reservas creadas")
RESERVAS_CANCELADAS = Counter("reservas_canceladas_total", "Reservas canceladas")
NOTIFICACIONES_ENVIADAS = Counter("notificaciones_enviadas_total", "Notificaciones del worker")
EVENTOS_NO_PUBLICADOS = Counter("eventos_no_publicados_total", "Eventos que no llegaron a RabbitMQ")


class FlotaCollector(Collector):
    """Calcula los vehículos por estado en el momento del scrape."""

    def collect(self):
        from src.services.vehiculo_service import VehiculoService

        gauge = GaugeMetricFamily("vehiculos", "Vehículos por estado", labels=["estado"])
        try:
            resumen = VehiculoService().get_resumen_flota()
        except Exception:
            return
        gauge.add_metric(["DISPONIBLE"], resumen["disponibles"])
        gauge.add_metric(["EN_MANTENIMIENTO"], resumen["en_mantenimiento"])
        gauge.add_metric(["BAJA"], resumen["de_baja"])
        yield gauge
