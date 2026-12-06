from src.services.base import BaseService


class ContratoService(BaseService):
    def get_all(self, filtros: dict, limite: int = -1, desplazamiento: int = 0) -> list[dict]:
        return self._call("get_all_contratos", **filtros, limite=limite, desplazamiento=desplazamiento)

    def get_total(self, filtros: dict) -> int:
        return self._call_one("get_total_contratos", **filtros)["total"]

    def post(self, reserva_id: int) -> dict:
        return self._call_one("post_contrato", reserva_id=reserva_id)

    def get_by_id(self, contrato_id: int) -> dict | None:
        return self._call_one("get_contrato_by_id", id=contrato_id)
