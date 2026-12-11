from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from src.core.paginacion import Paginado
from src.managers.vehiculo_manager import VehiculoManager
from src.routes.errores import E400
from src.schemas.comun import Categoria, OrdenVehiculos
from src.schemas.vehiculo import Vehiculo

router = APIRouter(prefix="/api/v1/catalogo", tags=["Catálogo"])


@router.get(
    "",
    response_model=list[Vehiculo],
    responses=E400,
    summary="Ver los vehículos disponibles",
    description="Público, sin token. Solo devuelve vehículos en estado DISPONIBLE.",
)
def ver_catalogo(
    paginado: Annotated[Paginado, Depends()],
    respuesta: Response,
    orden: OrdenVehiculos | None = None,
    categoria: Categoria | None = None,
    sucursal: str | None = None,
    disponible_desde: Annotated[datetime | None, Query(alias="disponibleDesde")] = None,
    disponible_hasta: Annotated[datetime | None, Query(alias="disponibleHasta")] = None,
):
    filas, total = VehiculoManager().get_catalogo(
        paginado, orden, categoria, sucursal, disponible_desde, disponible_hasta
    )
    paginado.escribir_headers(respuesta, total)
    return filas
