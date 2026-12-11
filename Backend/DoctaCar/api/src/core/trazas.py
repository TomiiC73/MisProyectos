"""Trazas con OpenTelemetry exportadas a Jaeger por OTLP. Si no hay endpoint configurado, no
se exporta nada (por ejemplo, en los tests)."""

from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

from src.core.config import get_settings


def configurar_trazas(servicio: str) -> bool:
    endpoint = get_settings().otel_exporter_otlp_endpoint
    if not endpoint:
        return False
    from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter

    proveedor = TracerProvider(resource=Resource.create({"service.name": servicio}))
    proveedor.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint=endpoint, insecure=True)))
    trace.set_tracer_provider(proveedor)
    return True
