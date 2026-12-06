"""Configuración de la API y del worker, leída de variables de entorno."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_path: str = "/data/alquiler.db"

    auth0_domain: str = "tenant.us.auth0.com"
    auth0_audience: str = "https://api.alquiler-vehiculos.utn"
    # Por defecto se arma con AUTH0_DOMAIN. Solo se cambia en pruebas, para usar un JWKS local.
    auth0_jwks_url: str | None = None
    auth0_issuer: str | None = None

    api_key: str = "cambiar-api-key"

    # Sesión del panel. El secreto firma los JWT de las cookies y nunca sale del backend.
    auth_jwt_secret: str = ""
    panel_url: str = "http://localhost:3001"
    # Ingreso con Auth0: el backend hace el flujo con PKCE, el navegador no ve ningún token.
    auth0_spa_client_id: str = ""
    cookie_segura: bool = True
    acceso_minutos: int = 15
    refresco_dias: int = 7

    rabbitmq_host: str = "broker"
    rabbitmq_port: int = 5672
    rabbitmq_user: str = "alquiler"
    rabbitmq_password: str = "alquiler_local"
    rabbitmq_exchange: str = "alquiler.eventos"
    rabbitmq_cola: str = "notificaciones"

    cors_origins: str = "http://localhost:5173,http://localhost:3001"
    log_level: str = "INFO"
    otel_exporter_otlp_endpoint: str | None = None
    worker_metrics_port: int = 9100

    @property
    def issuer(self) -> str:
        return self.auth0_issuer or f"https://{self.auth0_domain}/"

    @property
    def jwks_url(self) -> str:
        return self.auth0_jwks_url or f"https://{self.auth0_domain}/.well-known/jwks.json"


@lru_cache
def get_settings() -> Settings:
    return Settings()
