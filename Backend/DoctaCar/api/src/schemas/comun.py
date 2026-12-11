from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class Entrada(BaseModel):
    """Cuerpo de un pedido: campos en camelCase y sin campos de más."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid")


class Salida(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Categoria(StrEnum):
    ECONOMICO = "ECONOMICO"
    COMPACTO = "COMPACTO"
    SUV = "SUV"
    UTILITARIO = "UTILITARIO"


class OrdenVehiculos(StrEnum):
    PRECIO_ASC = "precio-asc"
    PRECIO_DESC = "precio-desc"
    NOMBRE = "nombre"
    DISPONIBILIDAD = "disponibilidad"


class EstadoVehiculo(StrEnum):
    DISPONIBLE = "DISPONIBLE"
    EN_MANTENIMIENTO = "EN_MANTENIMIENTO"
    BAJA = "BAJA"


class EstadoVehiculoModificable(StrEnum):
    DISPONIBLE = "DISPONIBLE"
    EN_MANTENIMIENTO = "EN_MANTENIMIENTO"


class EstadoReserva(StrEnum):
    PENDIENTE = "PENDIENTE"
    CONFIRMADA = "CONFIRMADA"
    RECHAZADA = "RECHAZADA"
    CANCELADA = "CANCELADA"


class MotivoRechazo(StrEnum):
    VEHICULO_NO_DISPONIBLE = "VEHICULO_NO_DISPONIBLE"
    CLIENTE_BLOQUEADO = "CLIENTE_BLOQUEADO"
    LICENCIA_VENCIDA = "LICENCIA_VENCIDA"


Patente = Annotated[
    str,
    Field(
        pattern=r"^([A-Z]{3}[0-9]{3}|[A-Z]{2}[0-9]{3}[A-Z]{2})$",
        description="Formato viejo (AAA123) o Mercosur (AA123AA).",
        examples=["AB987MN"],
    ),
]
Dni = Annotated[str, Field(pattern=r"^[0-9]{7,8}$", examples=["30111222"])]
Texto = Annotated[str, Field(min_length=1)]


class Problema(BaseModel):
    type: str
    title: str
    status: int
    detail: str
    errores: list[dict] | None = None
