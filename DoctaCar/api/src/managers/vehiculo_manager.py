from src.core.errores import ErrorValidacion, EstadoInvalido, NoEncontrado, PatenteDuplicada
from src.core.paginacion import patron_busqueda
from src.core.seguridad import Usuario
from src.core.tiempo import a_texto
from src.core.websocket import canal_disponibilidad
from src.services.vehiculo_service import VehiculoService


class VehiculoManager:
    def __init__(self, usuario: Usuario | None = None):
        self.usuario = usuario
        self.vehiculos = VehiculoService()

    def get_all(
        self, paginado, orden=None, texto=None, categoria=None, sucursal=None, estado=None, desde=None, hasta=None
    ):
        self.usuario.requiere("read:vehiculos")
        return self._listar(paginado, orden, texto, categoria, sucursal, estado, desde, hasta)

    def get_catalogo(self, paginado, orden=None, categoria=None, sucursal=None, desde=None, hasta=None):
        """Público: no pide usuario y solo muestra lo que se puede reservar."""
        return self._listar(paginado, orden, None, categoria, sucursal, "DISPONIBLE", desde, hasta)

    def _listar(self, paginado, orden, texto, categoria, sucursal, estado, desde, hasta):
        if (desde is None) != (hasta is None):
            raise ErrorValidacion(
                "Para filtrar por disponibilidad hay que enviar disponibleDesde y disponibleHasta.",
                errores=[
                    {
                        "campo": "disponibleHasta" if hasta is None else "disponibleDesde",
                        "mensaje": "Falta el otro extremo del período.",
                    }
                ],
            )
        if desde is not None and hasta <= desde:
            raise ErrorValidacion(
                "El período de disponibilidad no es válido.",
                errores=[{"campo": "disponibleHasta", "mensaje": "Tiene que ser posterior a disponibleDesde."}],
            )
        filtros = {
            "categoria": categoria,
            "sucursal": sucursal,
            "estado": estado,
            "texto": patron_busqueda(texto),
            "desde": a_texto(desde) if desde else None,
            "hasta": a_texto(hasta) if hasta else None,
        }
        filas = self.vehiculos.get_all(filtros, orden, paginado.limite, paginado.desplazamiento)
        return filas, self.vehiculos.get_total(filtros)

    def get_by_id(self, vehiculo_id: int) -> dict:
        self.usuario.requiere("read:vehiculos")
        return self._buscar(vehiculo_id)

    def post(self, datos: dict) -> dict:
        self.usuario.requiere("write:vehiculos")
        try:
            return self.vehiculos.post(datos)
        except PatenteDuplicada as error:
            raise PatenteDuplicada(f"Ya existe un vehículo con la patente {datos['patente']}.") from error

    def put(self, vehiculo_id: int, datos: dict) -> dict:
        self.usuario.requiere("write:vehiculos")
        actual = self._buscar(vehiculo_id)
        if actual["estado"] == "BAJA":
            raise EstadoInvalido(f"El vehículo {actual['patente']} está dado de baja y no se puede modificar.")
        vehiculo = self.vehiculos.put(vehiculo_id, datos)
        if vehiculo["estado"] != actual["estado"]:
            canal_disponibilidad.avisar(_aviso_estado(vehiculo))
        return vehiculo

    def delete(self, vehiculo_id: int) -> None:
        self.usuario.requiere("write:vehiculos")
        actual = self._buscar(vehiculo_id)
        if actual["estado"] == "BAJA":
            return
        vehiculo = self.vehiculos.delete(vehiculo_id)
        canal_disponibilidad.avisar(_aviso_estado(vehiculo))

    def _buscar(self, vehiculo_id: int) -> dict:
        vehiculo = self.vehiculos.get_by_id(vehiculo_id)
        if vehiculo is None:
            raise NoEncontrado(f"No existe el vehículo {vehiculo_id}.")
        return vehiculo


def _aviso_estado(vehiculo: dict) -> dict:
    return {
        "evento": "vehiculo.estado",
        "vehiculoId": vehiculo["id"],
        "patente": vehiculo["patente"],
        "estado": vehiculo["estado"],
    }
