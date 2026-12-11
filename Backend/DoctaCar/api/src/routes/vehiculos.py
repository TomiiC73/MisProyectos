from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from src.core.paginacion import Paginado
from src.core.seguridad import Usuario, get_usuario
from src.managers.vehiculo_manager import VehiculoManager
from src.routes.errores import E400, E404, E409, PROTEGIDO
from src.schemas.comun import Categoria, EstadoVehiculo, OrdenVehiculos
from src.schemas.vehiculo import Vehiculo, VehiculoModificado, VehiculoNuevo

router = APIRouter(prefix="/api/v1/vehiculos", tags=["Vehículos"])


@router.get(
    "",
    response_model=list[Vehiculo],
    responses={**E400, **PROTEGIDO},
    summary="Listar vehículos",
    description="Scope: read:vehiculos.",
)
def listar_vehiculos(
    usuario: Annotated[Usuario, Depends(get_usuario)],
    paginado: Annotated[Paginado, Depends()],
    respuesta: Response,
    orden: OrdenVehiculos | None = None,
    texto: Annotated[str | None, Query(max_length=80)] = None,
    categoria: Categoria | None = None,
    sucursal: str | None = None,
    estado: EstadoVehiculo | None = None,
    disponible_desde: Annotated[datetime | None, Query(alias="disponibleDesde")] = None,
    disponible_hasta: Annotated[datetime | None, Query(alias="disponibleHasta")] = None,
):
    filas, total = VehiculoManager(usuario).get_all(
        paginado, orden, texto, categoria, sucursal, estado, disponible_desde, disponible_hasta
    )
    paginado.escribir_headers(respuesta, total)
    return filas


@router.post(
    "",
    status_code=201,
    response_model=Vehiculo,
    responses={**E400, **PROTEGIDO, **E409},
    summary="Crear un vehículo",
    description="Scope: write:vehiculos.",
)
def crear_vehiculo(datos: VehiculoNuevo, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return VehiculoManager(usuario).post(datos.model_dump())


@router.get(
    "/{vehiculo_id}",
    response_model=Vehiculo,
    responses={**PROTEGIDO, **E404},
    summary="Obtener un vehículo",
    description="Scope: read:vehiculos.",
)
def obtener_vehiculo(vehiculo_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return VehiculoManager(usuario).get_by_id(vehiculo_id)


@router.put(
    "/{vehiculo_id}",
    response_model=Vehiculo,
    responses={**E400, **PROTEGIDO, **E404, **E409},
    summary="Modificar un vehículo",
    description="Scope: write:vehiculos.",
)
def modificar_vehiculo(vehiculo_id: int, datos: VehiculoModificado, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return VehiculoManager(usuario).put(vehiculo_id, datos.model_dump())


@router.delete(
    "/{vehiculo_id}",
    status_code=204,
    responses={**PROTEGIDO, **E404, **E409},
    summary="Dar de baja un vehículo",
    description="Scope: write:vehiculos.",
)
def dar_de_baja_vehiculo(vehiculo_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    VehiculoManager(usuario).delete(vehiculo_id)
    return Response(status_code=204)
