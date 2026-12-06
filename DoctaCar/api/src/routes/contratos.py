from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from src.core.paginacion import Paginado
from src.core.seguridad import Usuario, get_usuario
from src.managers.contrato_manager import ContratoManager
from src.routes.errores import E400, E404, PROTEGIDO
from src.schemas.comun import EstadoReserva
from src.schemas.reserva import Contrato, ContratoResumen

router = APIRouter(prefix="/api/v1/contratos", tags=["Contratos"])


@router.get(
    "",
    response_model=list[ContratoResumen],
    responses={**E400, **PROTEGIDO},
    summary="Listar contratos",
    description="Scope: read:reservas. Un cliente solo ve los suyos.",
)
def listar_contratos(
    usuario: Annotated[Usuario, Depends(get_usuario)],
    paginado: Annotated[Paginado, Depends()],
    respuesta: Response,
    texto: Annotated[str | None, Query(max_length=80)] = None,
    estado: EstadoReserva | None = None,
):
    filas, total = ContratoManager(usuario).get_all(paginado, texto, estado)
    paginado.escribir_headers(respuesta, total)
    return filas


@router.get(
    "/{contrato_id}",
    response_model=Contrato,
    responses={**PROTEGIDO, **E404},
    summary="Obtener un contrato",
    description="Scope: read:reservas.",
)
def obtener_contrato(contrato_id: int, usuario: Annotated[Usuario, Depends(get_usuario)]):
    return ContratoManager(usuario).get_by_id(contrato_id)
