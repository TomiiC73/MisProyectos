from typing import Annotated

from fastapi import APIRouter, Depends

from src.core.seguridad import Usuario, get_usuario, validar_api_key
from src.managers.flota_manager import FlotaManager
from src.routes.errores import E401, PROTEGIDO
from src.schemas.vehiculo import ResumenFlota

router = APIRouter(prefix="/api/v1/flota", tags=["Flota"])


@router.get(
    "/resumen",
    response_model=ResumenFlota,
    responses=E401,
    dependencies=[Depends(validar_api_key)],
    summary="Resumen de la flota",
    description="Protegido con el header x-api-key.",
)
def obtener_resumen_flota():
    return FlotaManager().get_resumen()


@router.get(
    "/estado",
    response_model=ResumenFlota,
    responses=PROTEGIDO,
    summary="Estado de la flota para el panel",
    description="Scope: write:vehiculos.",
)
def obtener_estado_flota(usuario: Annotated[Usuario, Depends(get_usuario)]):
    usuario.requiere("write:vehiculos")
    return FlotaManager().get_resumen()
