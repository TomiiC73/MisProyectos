from src.services.base import BaseService


class ClienteService(BaseService):
    def get_by_dni(self, dni: str) -> dict | None:
        return self._call_one("get_cliente_by_dni", dni=dni)

    def post(self, datos: dict) -> dict:
        return self._call_one("post_cliente", **datos)

    def put_licencia(self, dni: str, licencia_vencimiento: str) -> None:
        self._call("put_cliente_licencia", dni=dni, licencia_vencimiento=licencia_vencimiento)
