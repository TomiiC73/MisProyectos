from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from src.core.paginacion import Paginado
from src.core.seguridad import Usuario, get_usuario
from src.managers.reserva_manager import ReservaManager
from src.routes.errores import E400, E404, E409, E422, PROTEGIDO
from src.schemas.comun import Dni, EstadoReserva
from src.schemas.reserva import Confirmacion, Reserva, ReservaNueva

router = APIRouter(prefix="/api/v1/reservas", tags=["Reservas"])


@router.get(
    "",
    response_model=list[Reserva],
    responses={**E400, **PROTEGIDO},
    summary="Listar reservas",
    description="Scope: read:reservas.",
)
def listar_reservas(
    usuario: Annotated[Usuario, Depends(get_usuario)],
    paginado: Annotated[Paginado, Depends()],
    respuesta: Response,
    estado: EstadoReserva | None = None,
    cliente_dni: Annotated[Dni | None, Query(alias="clienteDni")] = None,
    vehiculo_id: Annotated[int | None, Query(alias="vehiculoId")] = None,
):
    filas, total = ReservaManager(usuario).get_all(paginado, estado, cliente_dni, vehiculo_id)
    paginado.escribir_headers(respuesta, total)
    return filas


@router.post(
    "",
    status_code=201,
    response_model=Reserva,
    responses={**E400, **PROTEGIDO, **E404, **E409, **E422},
    summary="Crear una reserva",
    description="Scope: write:reservas.",
)
def crear_reserva(datos: ReservaNueva, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return ReservaManager(usuario).post(datos.vehiculo_id, datos.cliente_dni, datos.inicio, datos.fin)


@router.get(
    "/{reserva_id}",
    response_model=Reserva,
    responses={**PROTEGIDO, **E404},
    summary="Obtener una reserva",
    description="Scope: read:reservas.",
)
def obtener_reserva(reserva_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return ReservaManager(usuario).get_by_id(reserva_id)


@router.put(
    "/{reserva_id}",
    response_model=Reserva,
    responses={**E400, **PROTEGIDO, **E404, **E409, **E422},
    summary="Modificar una reserva",
    description="Scope: write:reservas.",
)
def modificar_reserva(reserva_id: int, datos: ReservaNueva, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return ReservaManager(usuario).put(reserva_id, datos.vehiculo_id, datos.cliente_dni, datos.inicio, datos.fin)


@router.delete(
    "/{reserva_id}",
    status_code=204,
    responses={**PROTEGIDO, **E404, **E409},
    summary="Cancelar una reserva",
    description="Scope: write:reservas.",
)
def cancelar_reserva(reserva_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    ReservaManager(usuario).delete(reserva_id)
    return Response(status_code=204)


@router.post(
    "/{reserva_id}/confirmacion",
    response_model=Confirmacion,
    responses={**PROTEGIDO, **E404, **E409, **E422},
    summary="Confirmar una reserva",
    description="Scope: confirm:reservas.",
)
def confirmar_reserva(reserva_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return ReservaManager(usuario).confirmar(reserva_id)
