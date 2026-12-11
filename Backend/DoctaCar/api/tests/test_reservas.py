from datetime import UTC, datetime, timedelta

from tests.conftest import auth, reserva_por


def _fecha(dias: int, hora: int = 13) -> str:
    base = datetime.now(UTC).replace(hour=hora, minute=0, second=0, microsecond=0)
    return (base + timedelta(days=dias)).strftime("%Y-%m-%dT%H:%M:%SZ")


def _pedido(vehiculo_id=4, dni="40123456", desde=30, hasta=33):
    return {"vehiculoId": vehiculo_id, "clienteDni": dni, "inicio": _fecha(desde), "fin": _fecha(hasta)}


def test_crear_reserva_pendiente_con_precio(cliente):
    r = cliente.post("/api/v1/reservas", json=_pedido(), headers=auth())
    assert r.status_code == 201
    reserva = r.json()
    assert reserva["estado"] == "PENDIENTE"
    assert reserva["precio"] == 3 * 35000
    assert reserva["contratoId"] is None
    assert reserva["motivoRechazo"] is None


def test_dia_empezado_se_cobra_entero(cliente):
    pedido = _pedido() | {"fin": _fecha(32).replace("T13", "T14")}
    assert cliente.post("/api/v1/reservas", json=pedido, headers=auth()).json()["precio"] == 3 * 35000


def test_fin_antes_del_inicio_422(cliente):
    r = cliente.post("/api/v1/reservas", json=_pedido(desde=33, hasta=30), headers=auth())
    assert r.status_code == 422
    assert r.json()["type"] == "fechas-invalidas"


def test_inicio_en_el_pasado_422(cliente):
    r = cliente.post("/api/v1/reservas", json=_pedido(desde=-2, hasta=3), headers=auth())
    assert r.status_code == 422


def test_fecha_sin_zona_horaria_400(cliente):
    pedido = _pedido() | {"inicio": "2030-01-01T10:00:00"}
    assert cliente.post("/api/v1/reservas", json=pedido, headers=auth()).status_code == 400


def test_dni_invalido_400(cliente):
    r = cliente.post("/api/v1/reservas", json=_pedido(dni="12"), headers=auth())
    assert r.status_code == 400
    assert r.json()["errores"][0]["campo"] == "clienteDni"


def test_cliente_inexistente_404(cliente):
    assert cliente.post("/api/v1/reservas", json=_pedido(dni="11111111"), headers=auth()).status_code == 404


def test_vehiculo_en_mantenimiento_409(cliente):
    r = cliente.post("/api/v1/reservas", json=_pedido(vehiculo_id=6), headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "vehiculo-no-disponible"


def test_vehiculo_ya_confirmado_409(cliente):
    confirmada = reserva_por(cliente, "30111222", 1)
    pedido = {"vehiculoId": 1, "clienteDni": "40123456", "inicio": confirmada["inicio"], "fin": confirmada["fin"]}
    r = cliente.post("/api/v1/reservas", json=pedido, headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "vehiculo-no-disponible"


def test_reserva_que_empieza_cuando_termina_otra_no_se_superpone(cliente):
    confirmada = reserva_por(cliente, "30111222", 1)
    pedido = {"vehiculoId": 1, "clienteDni": "33444555", "inicio": confirmada["fin"], "fin": _fecha(40)}
    assert cliente.post("/api/v1/reservas", json=pedido, headers=auth()).status_code == 201


def test_reserva_duplicada_409(cliente):
    assert cliente.post("/api/v1/reservas", json=_pedido(), headers=auth()).status_code == 201
    r = cliente.post("/api/v1/reservas", json=_pedido(desde=31, hasta=35), headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "reserva-duplicada"


def test_listar_con_filtros(cliente):
    assert len(cliente.get("/api/v1/reservas", headers=auth()).json()) == 4
    pendientes = cliente.get("/api/v1/reservas?estado=PENDIENTE", headers=auth()).json()
    assert len(pendientes) == 3
    de_ana = cliente.get("/api/v1/reservas?clienteDni=30111222", headers=auth()).json()
    assert len(de_ana) == 2


def test_modificar_pendiente_recalcula_precio(cliente):
    reserva = cliente.post("/api/v1/reservas", json=_pedido(), headers=auth()).json()
    r = cliente.put(f"/api/v1/reservas/{reserva['id']}", json=_pedido(desde=30, hasta=35), headers=auth())
    assert r.status_code == 200
    assert r.json()["precio"] == 5 * 35000


def test_modificar_confirmada_409(cliente):
    confirmada = reserva_por(cliente, "30111222", 1)
    r = cliente.put(f"/api/v1/reservas/{confirmada['id']}", json=_pedido(dni="30111222"), headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "estado-invalido"


def test_cancelar_pendiente(cliente):
    reserva = reserva_por(cliente, "40123456", 1)
    assert cliente.delete(f"/api/v1/reservas/{reserva['id']}", headers=auth()).status_code == 204
    assert cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()["estado"] == "CANCELADA"
    # Una reserva cancelada no se puede volver a cancelar.
    assert cliente.delete(f"/api/v1/reservas/{reserva['id']}", headers=auth()).status_code == 409


def test_cancelar_confirmada_libera_el_auto(cliente):
    confirmada = reserva_por(cliente, "30111222", 1)
    assert cliente.delete(f"/api/v1/reservas/{confirmada['id']}", headers=auth()).status_code == 204
    elena = reserva_por(cliente, "40123456", 1)
    assert cliente.post(f"/api/v1/reservas/{elena['id']}/confirmacion", headers=auth()).status_code == 200


def test_contrato(cliente):
    confirmada = reserva_por(cliente, "30111222", 1)
    r = cliente.get(f"/api/v1/contratos/{confirmada['contratoId']}", headers=auth())
    assert r.status_code == 200
    assert r.json()["numero"] == "CTR-000001"
    assert r.json()["montoTotal"] == confirmada["precio"]
    assert cliente.get("/api/v1/contratos/99", headers=auth()).status_code == 404
