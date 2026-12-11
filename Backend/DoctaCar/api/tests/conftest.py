"""Fixtures: una base SQLite nueva por test (con migraciones y seed), un JWKS local en un
archivo y tokens RS256 firmados con esa clave, como los que emite Auth0."""

import json
import time
from pathlib import Path

import jwt
import pytest
from alembic.config import Config
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from alembic import command

AUDIENCE = "https://api.alquiler-vehiculos.utn"
ISSUER = "https://tenant-de-prueba.us.auth0.com/"
API_KEY = "clave-de-prueba"
TODOS_LOS_SCOPES = "read:vehiculos write:vehiculos read:reservas write:reservas confirm:reservas"
RAIZ_API = Path(__file__).resolve().parent.parent

_CLAVE = rsa.generate_private_key(public_exponent=65537, key_size=2048)
_KID = "clave-test"


JWKS_URL = "https://tenant-de-prueba.us.auth0.com/.well-known/jwks.json"


def _jwks() -> dict:
    jwk = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(_CLAVE.public_key()))
    jwk.update({"kid": _KID, "use": "sig", "alg": "RS256"})
    return {"keys": [jwk]}


@pytest.fixture
def jwks_url(monkeypatch) -> str:
    """En lugar de descargar el JWKS de Auth0, PyJWKClient devuelve el de la clave de prueba."""
    jwks = _jwks()
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda self: jwks)
    return JWKS_URL


def crear_token(
    scope: str = TODOS_LOS_SCOPES, *, aud: str = AUDIENCE, iss: str = ISSUER, expira_en: int = 3600, clave=None
) -> str:
    ahora = int(time.time())
    claims = {
        "sub": "integrador@clients",
        "aud": aud,
        "iss": iss,
        "iat": ahora,
        "exp": ahora + expira_en,
        "scope": scope,
    }
    return jwt.encode(claims, clave or _CLAVE, algorithm="RS256", headers={"kid": _KID})


def auth(scope: str = TODOS_LOS_SCOPES) -> dict:
    return {"Authorization": f"Bearer {crear_token(scope)}"}


@pytest.fixture
def base(tmp_path, monkeypatch, jwks_url):
    ruta = tmp_path / "alquiler.db"
    monkeypatch.setenv("DATABASE_PATH", str(ruta))
    monkeypatch.setenv("AUTH0_JWKS_URL", jwks_url)
    monkeypatch.setenv("AUTH0_ISSUER", ISSUER)
    monkeypatch.setenv("AUTH0_AUDIENCE", AUDIENCE)
    monkeypatch.setenv("API_KEY", API_KEY)
    monkeypatch.setenv("AUTH_JWT_SECRET", "secreto-de-pruebas-con-mas-de-32-caracteres")
    monkeypatch.setenv("COOKIE_SEGURA", "false")
    monkeypatch.delenv("OTEL_EXPORTER_OTLP_ENDPOINT", raising=False)
    from src.core.config import get_settings

    get_settings.cache_clear()
    config = Config(str(RAIZ_API / "alembic.ini"))
    config.set_main_option("script_location", str(RAIZ_API / "alembic"))
    command.upgrade(config, "head")
    from scripts.seed import cargar

    cargar()
    yield ruta
    get_settings.cache_clear()


@pytest.fixture
def eventos(monkeypatch) -> list:
    """Reemplaza la publicación en RabbitMQ: guarda los eventos en una lista."""
    publicados = []

    def publicar(_self, routing_key, evento):
        publicados.append((routing_key, evento))
        return True

    monkeypatch.setattr("src.services.evento_service.EventoService.publicar", publicar)
    return publicados


@pytest.fixture
def cliente(base, eventos):
    from src.main import app

    with TestClient(app) as c:
        yield c


def reserva_por(cliente: TestClient, dni: str, vehiculo_id: int) -> dict:
    reservas = cliente.get(f"/api/v1/reservas?clienteDni={dni}&vehiculoId={vehiculo_id}", headers=auth()).json()
    return reservas[0]
