import pytest

from src.core.errores import VehiculoNoDisponible
from src.db.connection import connection
from src.managers.notificacion_manager import NotificacionManager
from tests.conftest import auth, crear_token, reserva_por


def test_worker_marca_la_reserva_como_notificada(cliente, eventos):
    reserva = reserva_por(cliente, "30111222", 2)
    cliente.post(f"/api/v1/reservas/{reserva['id']}/confirmacion", headers=auth())
    _, evento = eventos[0]
    NotificacionManager().notificar_confirmacion(evento)
    notificada = cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()["notificadaEn"]
    assert notificada is not None
    # Si el mensaje llega dos veces no cambia nada.
    NotificacionManager().notificar_confirmacion(evento)
    assert cliente.get(f"/api/v1/reservas/{reserva['id']}", headers=auth()).json()["notificadaEn"] == notificada


def test_websocket_avisa_cuando_un_auto_se_ocupa(cliente):
    token = crear_token("read:vehiculos")
    with cliente.websocket_connect(f"/ws/disponibilidad?token={token}") as ws:
        assert ws.receive_json()["evento"] == "conectado"
        reserva = reserva_por(cliente, "30111222", 2)
        cliente.post(f"/api/v1/reservas/{reserva['id']}/confirmacion", headers=auth())
        aviso = ws.receive_json()
        assert aviso["evento"] == "vehiculo.ocupado"
        assert aviso["vehiculoId"] == 2
        assert aviso["patente"] == "AB987MN"
        cliente.delete(f"/api/v1/reservas/{reserva['id']}", headers=auth())
        assert ws.receive_json()["evento"] == "vehiculo.liberado"


def test_websocket_sin_scope_se_cierra(cliente):
    from starlette.websockets import WebSocketDisconnect

    token = crear_token("read:reservas")
    with pytest.raises(WebSocketDisconnect) as error:
        with cliente.websocket_connect(f"/ws/disponibilidad?token={token}") as ws:
            ws.receive_json()
    assert error.value.code == 1008


def test_websocket_se_cierra_cuando_vence_el_token(cliente):
    from starlette.websockets import WebSocketDisconnect

    token = crear_token("read:vehiculos", expira_en=2)
    with pytest.raises(WebSocketDisconnect) as error:
        with cliente.websocket_connect(f"/ws/disponibilidad?token={token}") as ws:
            ws.receive_json()
            ws.receive_json()
    assert error.value.code == 1008


def test_un_cliente_no_ve_el_numero_de_reservas_ajenas():
    from src.core.seguridad import Usuario
    from src.core.websocket import _para

    aviso = {"evento": "vehiculo.ocupado", "reservaId": 7}
    assert _para(Usuario(sub="integrador"), aviso, "1") == aviso
    assert _para(Usuario(sub="usuario|2", cliente_dni="1"), aviso, "1") == aviso
    ajeno = _para(Usuario(sub="usuario|3", cliente_dni="9"), aviso, "1")
    assert ajeno["reservaId"] < 0


def test_trigger_impide_dos_confirmadas_superpuestas(cliente):
    """Aunque alguien saltee la validación del manager, el trigger frena la superposición."""
    elena = reserva_por(cliente, "40123456", 1)
    with pytest.raises(VehiculoNoDisponible):
        with connection() as cx:
            cx.call("change_status_reserva_confirmada", id=elena["id"])


def test_procedures_con_prefijo_invalido():
    from src.db.connection import Conexion

    with pytest.raises(ValueError):
        Conexion(None).call("borrar_todo")
