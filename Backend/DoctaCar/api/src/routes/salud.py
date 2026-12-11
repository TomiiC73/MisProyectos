from fastapi import APIRouter, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest

router = APIRouter(tags=["Salud"])


@router.get("/health", summary="Estado de la API")
def verificar_salud():
    return {"status": "ok"}


@router.get("/metrics", include_in_schema=False)
def metricas():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
