from src.services.base import BaseService


class VehiculoService(BaseService):
    def get_all(self, filtros: dict, orden=None, limite: int = -1, desplazamiento: int = 0) -> list[dict]:
        return self._call("get_all_vehiculos", **filtros, orden=orden, limite=limite, desplazamiento=desplazamiento)

    def get_total(self, filtros: dict) -> int:
        return self._call_one("get_total_vehiculos", **filtros)["total"]

    def get_by_id(self, vehiculo_id: int) -> dict | None:
        return self._call_one("get_vehiculo_by_id", id=vehiculo_id)

    def post(self, datos: dict) -> dict:
        return self._call_one("post_vehiculo", **datos)

    def put(self, vehiculo_id: int, datos: dict) -> dict | None:
        return self._call_one("put_vehiculo", id=vehiculo_id, **datos)

    def delete(self, vehiculo_id: int) -> dict | None:
        return self._call_one("delete_vehiculo", id=vehiculo_id)

    def get_conflictos(self, vehiculo_id: int, inicio: str, fin: str, excluir_id=None) -> int:
        fila = self._call_one(
            "get_conflictos_vehiculo",
            vehiculo_id=vehiculo_id,
            inicio=inicio,
            fin=fin,
            excluir_id=excluir_id,
        )
        return fila["cantidad"]

    def get_resumen_flota(self) -> dict:
        return self._call_one("get_resumen_flota")
