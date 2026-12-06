from datetime import UTC, datetime

FORMATO = "%Y-%m-%dT%H:%M:%SZ"


def ahora_utc() -> datetime:
    return datetime.now(UTC).replace(microsecond=0)


def a_texto(fecha: datetime) -> str:
    """Las fechas se guardan como texto ISO 8601 en UTC (documentacion/6-modelo-de-datos.md)."""
    return fecha.astimezone(UTC).strftime(FORMATO)


def desde_texto(texto: str) -> datetime:
    return datetime.strptime(texto, FORMATO).replace(tzinfo=UTC)
