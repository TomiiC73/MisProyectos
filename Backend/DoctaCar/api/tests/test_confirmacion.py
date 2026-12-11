import threading
from datetime import UTC, datetime, timedelta

from tests.conftest import auth, reserva_por


def _fecha(dias: int) -> str:
    return (datetime.now(UTC) + timedelta(days=dias)).strftime("%Y-%m-%dT13:00:00Z")


def _confirmar(cliente, reserva_id):
    return cliente.post(f"/api/v1/reservas/{reserva_id}/confirmacion", headers=auth())


def test_confirmar_genera_contrato_y_publica_evento(cliente, eventos):
    reserva = reserva_por(cliente, "30111222", 2)  # Ana, Onix
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 200
    cuerpo = r.json()
    assert cuerpo["reserva"]["estado"] == "CONFIRMADA"
    assert cuerpo["reserva"]["contratoId"] == cuerpo["contrato"]["id"]
    assert cuerpo["contrato"]["numero"] == "CTR-000002"
    assert cuerpo["contrato"]["montoTotal"] == 69000
    routing_key, evento = eventos[0]
    assert routing_key == "reserva.confirmada"
    assert evento["reservaId"] == reserva["id"]
    assert evento["patente"] == "AB987MN"
    assert evento["contrato"] == "CTR-000002"
    assert evento["montoTotal"] == 69000
    assert evento["clienteDni"] == "30111222"


def test_superposicion_409_y_queda_rechazada(cliente, eventos):
    reserva = reserva_por(cliente, "40123456", 1)  # Elena, Cronos
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 409
    assert r.json()["type"] == "vehiculo-no-disponible"
    guardada = cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()
    assert guardada["estado"] == "RECHAZADA"
    assert guardada["motivoRechazo"] == "VEHICULO_NO_DISPONIBLE"
    assert guardada["contratoId"] is None
    assert eventos == []


def test_licencia_vencida_422_sin_contrato(cliente, eventos):
    reserva = reserva_por(cliente, "28999888", 3)  # Bruno, Taos
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 422
    assert r.json()["type"] == "verificacion-rechazada"
    guardada = cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()
    assert guardada["estado"] == "RECHAZADA"
    assert guardada["motivoRechazo"] == "LICENCIA_VENCIDA"
    # La transacción se deshizo: el auto sigue libre y no hay contrato nuevo.
    assert cliente.get("/api/v1/contratos/2", headers=auth()).status_code == 404


def test_cliente_bloqueado_422(cliente):
    pedido = {
        "vehiculoId": 4,
        "clienteDni": "33444555",
        "inicio": "2099-01-01T13:00:00Z",
        "fin": "2099-01-03T13:00:00Z",
    }
    reserva = cliente.post("/api/v1/reservas", json=pedido, headers=auth()).json()
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 422
    guardada = cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()
    assert guardada["motivoRechazo"] == "CLIENTE_BLOQUEADO"


def test_confirmar_dos_veces_409_estado_invalido(cliente):
    reserva = reserva_por(cliente, "30111222", 2)
    assert _confirmar(cliente, reserva["id"]).status_code == 200
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 409
    assert r.json()["type"] == "estado-invalido"


def test_confirmar_inexistente_404(cliente):
    assert _confirmar(cliente, 999).status_code == 404


def test_vehiculo_en_mantenimiento_al_confirmar_409(cliente):
    reserva = reserva_por(cliente, "30111222", 2)
    onix = cliente.get("/api/v1/vehiculos/2", headers=auth()).json()
    datos = {k: onix[k] for k in ("marca", "modelo", "anio", "categoria", "tarifaDiaria", "sucursal")}
    cliente.put("/api/v1/vehiculos/2", json=datos | {"estado": "EN_MANTENIMIENTO"}, headers=auth())
    r = _confirmar(cliente, reserva["id"])
    assert r.status_code == 409
    assert cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()["estado"] == "RECHAZADA"


def test_dos_confirmaciones_simultaneas_del_mismo_auto(cliente):
    """Dos clientes piden el mismo auto en fechas que se superponen y se confirman a la vez:
    BEGIN IMMEDIATE hace que una espere a la otra, así que solo una gana."""
    pedidos = [
        {"vehiculoId": 5, "clienteDni": "30111222", "inicio": _fecha(60), "fin": _fecha(65)},
        {"vehiculoId": 5, "clienteDni": "40123456", "inicio": _fecha(62), "fin": _fecha(68)},
    ]
    ids = [cliente.post("/api/v1/reservas", json=p, headers=auth()).json()["id"] for p in pedidos]
    assert len(set(ids)) == 2
    barrera = threading.Barrier(2)
    resultados = {}

    def confirmar(reserva_id):
        barrera.wait()
        resultados[reserva_id] = _confirmar(cliente, reserva_id).status_code

    hilos = [threading.Thread(target=confirmar, args=(i,)) for i in ids]
    for h in hilos:
        h.start()
    for h in hilos:
        h.join()
    assert sorted(resultados.values()) == [200, 409]
    confirmadas = cliente.get("/api/v1/reservas?vehiculoId=5&estado=CONFIRMADA", headers=auth()).json()
    assert len(confirmadas) == 1
