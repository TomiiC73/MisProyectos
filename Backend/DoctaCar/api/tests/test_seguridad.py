from cryptography.hazmat.primitives.asymmetric import rsa

from tests.conftest import API_KEY, auth, crear_token


def _bearer(token):
    return {"Authorization": f"Bearer {token}"}


def test_health_no_pide_token(cliente):
    assert cliente.get("/health").json() == {"status": "ok"}


def test_sin_token_401(cliente):
    r = cliente.get("/api/v1/vehiculos")
    assert r.status_code == 401
    assert r.headers["content-type"] == "application/problem+json"
    assert r.json()["type"] == "no-autenticado"


def test_token_vencido_401(cliente):
    r = cliente.get("/api/v1/vehiculos", headers=_bearer(crear_token(expira_en=-10)))
    assert r.status_code == 401
    assert r.json()["detail"] == "El token expiró."


def test_audience_incorrecto_401(cliente):
    r = cliente.get("/api/v1/vehiculos", headers=_bearer(crear_token(aud="https://otra-api")))
    assert r.status_code == 401


def test_issuer_incorrecto_401(cliente):
    r = cliente.get("/api/v1/vehiculos", headers=_bearer(crear_token(iss="https://otro.auth0.com/")))
    assert r.status_code == 401


def test_firma_invalida_401(cliente):
    otra_clave = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    r = cliente.get("/api/v1/vehiculos", headers=_bearer(crear_token(clave=otra_clave)))
    assert r.status_code == 401


def test_sin_scope_403(cliente):
    r = cliente.post("/api/v1/reservas/4/confirmacion", headers=auth("read:vehiculos"))
    assert r.status_code == 403
    assert r.json() == {
        "type": "sin-permiso",
        "title": "Sin permiso",
        "status": 403,
        "detail": "La operación necesita el scope confirm:reservas.",
    }


def test_cliente_consulta_puede_leer_vehiculos(cliente):
    assert cliente.get("/api/v1/vehiculos", headers=auth("read:vehiculos")).status_code == 200


def test_api_key(cliente):
    assert cliente.get("/api/v1/flota/resumen").status_code == 401
    assert cliente.get("/api/v1/flota/resumen", headers={"x-api-key": "otra"}).status_code == 401
    r = cliente.get("/api/v1/flota/resumen", headers={"x-api-key": API_KEY})
    assert r.status_code == 200
    assert r.json() == {"total": 50, "disponibles": 48, "enMantenimiento": 1, "deBaja": 1}


def test_correlation_id(cliente):
    r = cliente.get("/health", headers={"X-Correlation-ID": "abc-123"})
    assert r.headers["X-Correlation-ID"] == "abc-123"


def test_estado_de_flota_usa_la_sesion(cliente):
    assert cliente.get("/api/v1/flota/estado").status_code == 401
    assert cliente.get("/api/v1/flota/estado", headers=auth()).json()["total"] == 50
