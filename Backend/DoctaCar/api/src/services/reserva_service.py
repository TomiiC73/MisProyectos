from src.services.base import BaseService


class ReservaService(BaseService):
    def get_all(self, filtros: dict, limite: int = -1, desplazamiento: int = 0) -> list[dict]:
        return self._call("get_all_reservas", **filtros, limite=limite, desplazamiento=desplazamiento)

    def get_total(self, filtros: dict) -> int:
        return self._call_one("get_total_reservas", **filtros)["total"]

    def get_by_id(self, reserva_id: int) -> dict | None:
        return self._call_one("get_reserva_by_id", id=reserva_id)

    def post(self, vehiculo_id: int, cliente_id: int, inicio: str, fin: str, precio: int) -> int:
        fila = self._call_one(
            "post_reserva",
            vehiculo_id=vehiculo_id,
            cliente_id=cliente_id,
            inicio=inicio,
            fin=fin,
            precio=precio,
        )
        return fila["id"]

    def put(self, reserva_id: int, vehiculo_id, cliente_id, inicio, fin, precio) -> None:
        self._call(
            "put_reserva",
            id=reserva_id,
            vehiculo_id=vehiculo_id,
            cliente_id=cliente_id,
            inicio=inicio,
            fin=fin,
            precio=precio,
        )

    def delete(self, reserva_id: int) -> None:
        self._call("delete_reserva", id=reserva_id)

    def change_status_confirmada(self, reserva_id: int) -> None:
        self._call("change_status_reserva_confirmada", id=reserva_id)

    def change_status_rechazada(self, reserva_id: int, motivo: str) -> None:
        self._call("change_status_reserva_rechazada", id=reserva_id, motivo=motivo)

    def put_notificada(self, reserva_id: int, notificada_en: str) -> bool:
        return bool(self._call("put_reserva_notificada", id=reserva_id, notificada_en=notificada_en))
