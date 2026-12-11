import jwt
import pytest

from src.core.tiempo import ahora_utc
from tests.conftest import _CLAVE, _KID, AUDIENCE, ISSUER, TODOS_LOS_SCOPES, auth

CSRF = {"x-csrf-protection": "1"}
PASSWORD = "una-clave-bien-larga"
DATOS = {
    "nombre": "Lucía",
    "apellido": "Paz",
    "dni": "41222333",
    "email": "Lucia@Example.com",
    "password": PASSWORD,
}


def registrar(cliente, **cambios):
    return cliente.post("/api/v1/auth/registro", json={**DATOS, **cambios}, headers=CSRF)


def ingresar(cliente, password=PASSWORD, email="lucia@example.com"):
    return cliente.post("/api/v1/auth/ingreso", json={"email": email, "password": password}, headers=CSRF)


def test_registro_crea_cliente_con_cookies_seguras(cliente):
    r = registrar(cliente)
    assert r.status_code == 201
    assert r.json()["rol"] == "CLIENTE"
    assert r.json()["email"] == "lucia@example.com"
    assert "write:vehiculos" not in r.json()["scopes"]
    assert "password" not in r.text and "access" not in r.text
    cookies = r.headers.get_list("set-cookie")
    assert len(cookies) == 2
    assert all("HttpOnly" in c and "SameSite=strict" in c for c in cookies)


def test_no_se_puede_elegir_el_rol_al_registrarse(cliente):
    assert registrar(cliente, rol="OPERADOR").status_code == 400


@pytest.mark.parametrize(
    "cambio", [{"password": "corta"}, {"password": "password123"}, {"password": "lucia-clave-larga"}]
)
def test_password_debil_400(cliente, cambio):
    assert registrar(cliente, **cambio).status_code == 400


def test_el_registro_no_pide_licencia_y_se_exige_antes_de_reservar(cliente):
    assert registrar(cliente).json()["licenciaVencimiento"] is None
    pedido = {
        "vehiculoId": 5,
        "clienteDni": "41222333",
        "inicio": "2030-01-01T10:00:00Z",
        "fin": "2030-01-03T10:00:00Z",
    }
    sin_licencia = cliente.post("/api/v1/reservas", json=pedido, headers=CSRF)
    assert sin_licencia.status_code == 422
    assert sin_licencia.json()["type"] == "licencia-requerida"
    vencida = cliente.put("/api/v1/auth/licencia", json={"licenciaVencimiento": "2020-01-01"}, headers=CSRF)
    assert vencida.status_code == 422
    assert vencida.json()["type"] == "licencia-vencida"
    vence_hoy = {"licenciaVencimiento": ahora_utc().date().isoformat()}
    hoy = cliente.put("/api/v1/auth/licencia", json=vence_hoy, headers=CSRF)
    assert hoy.status_code == 200
    guardada = cliente.put("/api/v1/auth/licencia", json={"licenciaVencimiento": "2036-01-01"}, headers=CSRF)
    assert guardada.json()["licenciaVencimiento"] == "2036-01-01"
    assert cliente.post("/api/v1/reservas", json=pedido, headers=CSRF).status_code == 201


def test_email_repetido_o_dni_cargado_409_con_el_mismo_mensaje(cliente):
    registrar(cliente)
    cliente.cookies.clear()
    email = registrar(cliente, dni="41222334")
    dni = registrar(cliente, email="otra@example.com", dni="30111222")
    assert email.status_code == dni.status_code == 409
    assert email.json()["detail"] == dni.json()["detail"]


def test_ingreso_incorrecto_no_distingue_email(cliente):
    registrar(cliente)
    cliente.cookies.clear()
    mal = ingresar(cliente, "otra-clave-cualquiera")
    nadie = ingresar(cliente, email="nadie@example.com")
    assert mal.status_code == nadie.status_code == 401
    assert mal.json()["detail"] == nadie.json()["detail"]


def test_cinco_fallos_bloquean_aun_con_la_clave_correcta(cliente):
    registrar(cliente)
    cliente.cookies.clear()
    for _ in range(5):
        ingresar(cliente, "otra-clave-cualquiera")
    assert ingresar(cliente).status_code == 401


def test_cookie_sin_header_csrf_no_escribe(cliente):
    registrar(cliente)
    r = cliente.post("/api/v1/reservas", json={})
    assert r.status_code == 403
    assert cliente.post("/api/v1/auth/salida").status_code == 403


def test_cliente_solo_ve_y_toca_lo_suyo(cliente):
    registrar(cliente)
    cliente.put("/api/v1/auth/licencia", json={"licenciaVencimiento": "2036-01-01"}, headers=CSRF)
    propia = cliente.post(
        "/api/v1/reservas",
        json={
            "vehiculoId": 5,
            "clienteDni": "30111222",
            "inicio": "2030-01-01T10:00:00Z",
            "fin": "2030-01-03T10:00:00Z",
        },
        headers=CSRF,
    )
    assert propia.status_code == 201
    assert propia.json()["clienteDni"] == "41222333"
    assert [r["id"] for r in cliente.get("/api/v1/reservas").json()] == [propia.json()["id"]]
    assert cliente.get("/api/v1/reservas?clienteDni=30111222").json()[0]["clienteDni"] == "41222333"
    assert cliente.get("/api/v1/reservas/1").status_code == 404
    assert cliente.delete("/api/v1/reservas/1", headers=CSRF).status_code == 404
    assert cliente.post("/api/v1/reservas/1/confirmacion", headers=CSRF).status_code == 404
    assert cliente.get("/api/v1/contratos/1").status_code == 404
    assert cliente.post("/api/v1/vehiculos", json={}, headers=CSRF).status_code in (400, 403)


def test_refresh_rota_y_el_reuso_revoca_la_familia(cliente, monkeypatch):
    monkeypatch.setattr("src.managers.auth_manager.GRACIA_REFRESCO_SEGUNDOS", -1)
    registrar(cliente)
    viejo = cliente.cookies.get("dc_refresco")
    assert cliente.post("/api/v1/auth/refresco", headers=CSRF).status_code == 200
    nuevo = cliente.cookies.get("dc_refresco")
    assert nuevo != viejo
    cliente.cookies.clear()
    cliente.cookies.set("dc_refresco", viejo, path="/api/v1/auth")
    assert cliente.post("/api/v1/auth/refresco", headers=CSRF).status_code == 401
    cliente.cookies.clear()
    cliente.cookies.set("dc_refresco", nuevo, path="/api/v1/auth")
    assert cliente.post("/api/v1/auth/refresco", headers=CSRF).status_code == 401


def test_salida_invalida_el_refresh(cliente):
    registrar(cliente)
    refresco = cliente.cookies.get("dc_refresco")
    assert cliente.post("/api/v1/auth/salida", headers=CSRF).status_code == 204
    cliente.cookies.set("dc_refresco", refresco, path="/api/v1/auth")
    assert cliente.post("/api/v1/auth/refresco", headers=CSRF).status_code == 401


def test_un_token_de_auth0_no_sirve_como_cookie(cliente):
    token = jwt.encode(
        {"sub": "x", "aud": AUDIENCE, "iss": ISSUER, "exp": 9999999999, "scope": TODOS_LOS_SCOPES},
        _CLAVE,
        algorithm="RS256",
        headers={"kid": _KID},
    )
    cliente.cookies.set("dc_acceso", token)
    assert cliente.get("/api/v1/reservas").status_code == 401


def test_una_cookie_no_sirve_como_bearer(cliente):
    registrar(cliente)
    token = cliente.cookies.get("dc_acceso")
    cliente.cookies.clear()
    r = cliente.get("/api/v1/reservas", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 401


def test_los_integradores_siguen_viendo_todo(cliente):
    assert len(cliente.get("/api/v1/reservas", headers=auth()).json()) == 4


def test_retorno_de_auth0_sin_state_correcto_no_inicia_sesion(cliente):
    cliente.cookies.set("dc_auth0", "bueno.verificador.nonce", path="/api/v1/auth/auth0")
    r = cliente.get("/api/v1/auth/auth0/retorno?code=x&state=malo", follow_redirects=False)
    assert r.status_code == 302
    assert r.headers["location"] == "/ingresar?error=auth0"
    assert "dc_acceso" not in r.headers.get("set-cookie", "")


def test_el_total_de_reservas_respeta_la_propiedad(cliente):
    registrar(cliente)
    r = cliente.get("/api/v1/reservas?pagina=1&tamanio=10")
    assert r.json() == []
    assert r.headers["x-total-count"] == "0"
    assert cliente.get("/api/v1/flota/estado").status_code == 403


def test_el_listado_de_contratos_respeta_la_propiedad(cliente):
    todos = cliente.get("/api/v1/contratos?pagina=1&tamanio=10", headers=auth())
    assert todos.headers["x-total-count"] == "1"
    assert todos.json()[0]["numero"].startswith("CTR-")
    assert todos.json()[0]["clienteNombre"] == "Ana Gómez"
    assert cliente.get("/api/v1/contratos", params={"texto": "no-existe"}, headers=auth()).json() == []
    for busqueda in ("Ana", "30111222", "ae123bc", "cronos"):
        assert len(cliente.get("/api/v1/contratos", params={"texto": busqueda}, headers=auth()).json()) == 1
    assert cliente.get("/api/v1/contratos", params={"estado": "CANCELADA"}, headers=auth()).json() == []
    registrar(cliente)
    propios = cliente.get("/api/v1/contratos")
    assert propios.json() == []
    assert propios.headers["x-total-count"] == "0"


def test_el_primer_ingreso_con_auth0_anula_la_clave_y_las_sesiones(cliente):
    from src.managers import auth_manager
    from src.services.usuario_service import UsuarioService

    email = registrar(cliente).json()["email"]
    usuario = UsuarioService().get_by_email(email)
    sub = f"usuario|{usuario['id']}"
    assert auth_manager.sesion_vigente(sub)
    auth_manager._reclamar_cuenta(usuario["id"])
    assert not auth_manager.sesion_vigente(sub)
    assert UsuarioService().get_by_email(email)["email_verificado"] == 1
    ingreso = {"email": email, "password": DATOS["password"]}
    assert cliente.post("/api/v1/auth/ingreso", json=ingreso, headers=CSRF).status_code == 401
