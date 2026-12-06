from typing import Annotated

from pydantic import Field

from src.schemas.comun import (
    Categoria,
    Entrada,
    EstadoVehiculo,
    EstadoVehiculoModificable,
    Patente,
    Salida,
    Texto,
)

Anio = Annotated[int, Field(ge=1990, le=2100)]
Tarifa = Annotated[int, Field(ge=1, description="Precio por día, en pesos.")]


class VehiculoNuevo(Entrada):
    patente: Patente
    marca: Texto
    modelo: Texto
    anio: Anio
    categoria: Categoria
    tarifa_diaria: Tarifa
    sucursal: Texto


class VehiculoModificado(Entrada):
    marca: Texto
    modelo: Texto
    anio: Anio
    categoria: Categoria
    tarifa_diaria: Tarifa
    sucursal: Texto
    estado: EstadoVehiculoModificable


class Vehiculo(Salida):
    id: int
    patente: str
    marca: str
    modelo: str
    anio: int
    categoria: Categoria
    tarifa_diaria: int
    sucursal: str
    estado: EstadoVehiculo


class ResumenFlota(Salida):
    total: int
    disponibles: int
    en_mantenimiento: int
    de_baja: int
