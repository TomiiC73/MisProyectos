"""API REST y WebSocket. Capas: route -> manager -> service -> procedure (ver AGENTS.md)."""

import asyncio
import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_client import REGISTRY
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.core.config import get_settings
from src.core.contexto import fijar_correlation_id
from src.core.errores import ErrorApi, ErrorValidacion
from src.core.logs import configurar_logs
from src.core.metricas import HTTP_DURACION, FlotaCollector
from src.core.trazas import configurar_trazas
from src.core.websocket import canal_disponibilidad
from src.routes import auth, catalogo, contratos, disponibilidad, flota, reservas, salud, vehiculos

settings = get_settings()
configurar_logs("api", settings.log_level)
log = logging.getLogger("src.api")

try:
    REGISTRY.register(FlotaCollector())
except ValueError:
    pass  # ya registrado (tests que importan la app más de una vez)


@asynccontextmanager
async def lifespan(_: FastAPI):
    canal_disponibilidad.iniciar(asyncio.get_running_loop())
    log.info("API iniciada")
    yield


app = FastAPI(
    title="API de Alquiler de Vehículos",
    version="2.0.0",
    description="TPI IAEW 2026, dominio 7. El contrato de referencia es contrato/openapi.yaml.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Correlation-ID", "X-Total-Count", "X-Total-Paginas", "X-Pagina", "X-Tamanio-Pagina"],
)

for modulo in (auth, catalogo, vehiculos, reservas, contratos, flota, salud, disponibilidad):
    app.include_router(modulo.router)

if configurar_trazas("api"):
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

    FastAPIInstrumentor.instrument_app(app, excluded_urls="health,metrics")


@app.middleware("http")
async def registrar_pedido(request: Request, call_next):
    """Correlation id, log JSON de cada pedido y métricas de latencia, throughput y errores."""
    correlation_id = fijar_correlation_id(request.headers.get("x-correlation-id"))
    inicio = time.perf_counter()
    status = 500
    try:
        respuesta = await call_next(request)
        status = respuesta.status_code
        respuesta.headers["X-Correlation-ID"] = correlation_id
        return respuesta
    finally:
        duracion = time.perf_counter() - inicio
        ruta = request.scope.get("route")
        plantilla = getattr(ruta, "path", "sin_ruta")
        if plantilla not in ("/metrics", "/health"):
            HTTP_DURACION.labels(request.method, plantilla, str(status)).observe(duracion)
            log.info(
                "Pedido HTTP",
                extra={
                    "metodo": request.method,
                    "ruta": plantilla,
                    "path": request.url.path,
                    "status": status,
                    "duracion_ms": round(duracion * 1000, 2),
                    "usuario": getattr(request.state, "usuario", None),
                },
            )


def _problema(error: ErrorApi) -> JSONResponse:
    return JSONResponse(error.como_problema(), status_code=error.status, media_type="application/problem+json")


@app.exception_handler(ErrorApi)
async def manejar_error_api(_: Request, error: ErrorApi):
    return _problema(error)


@app.exception_handler(RequestValidationError)
async def manejar_validacion(_: Request, error: RequestValidationError):
    """FastAPI devuelve 422 cuando fallan los datos de entrada; el contrato pide 400 (ADR-0002)."""
    errores = []
    for e in error.errors():
        campo = ".".join(str(p) for p in e["loc"] if p not in ("body", "query", "path"))
        errores.append({"campo": campo or "body", "mensaje": e["msg"]})
    return _problema(ErrorValidacion("Hay campos con errores.", errores=errores))


@app.exception_handler(StarletteHTTPException)
async def manejar_http(_: Request, error: StarletteHTTPException):
    problema = ErrorApi(str(error.detail))
    problema.status = error.status_code
    problema.tipo = "no-encontrado" if error.status_code == 404 else "http"
    problema.titulo = "No encontrado" if error.status_code == 404 else str(error.detail)
    return _problema(problema)


@app.exception_handler(Exception)
async def manejar_inesperado(_: Request, error: Exception):
    log.exception("Error no controlado")
    return _problema(ErrorApi("Ocurrió un error inesperado."))
