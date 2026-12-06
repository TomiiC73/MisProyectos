from src.core.errores import NoEncontrado
from src.core.paginacion import patron_busqueda
from src.core.seguridad import Usuario
from src.services.contrato_service import ContratoService
from src.services.reserva_service import ReservaService


class ContratoManager:
    def __init__(self, usuario: Usuario):
        self.usuario = usuario

    def get_all(self, paginado, texto=None, estado=None) -> tuple[list[dict], int]:
        self.usuario.requiere("read:reservas")
        filtros = {"cliente_dni": self.usuario.cliente_dni, "texto": patron_busqueda(texto), "estado": estado}
        contratos = ContratoService()
        return contratos.get_all(filtros, paginado.limite, paginado.desplazamiento), contratos.get_total(filtros)

    def get_by_id(self, contrato_id: int) -> dict:
        self.usuario.requiere("read:reservas")
        contrato = ContratoService().get_by_id(contrato_id)
        reserva = ReservaService().get_by_id(contrato["reserva_id"]) if contrato else None
        if contrato is None or self.usuario.cliente_dni not in (None, reserva["cliente_dni"]):
            raise NoEncontrado(f"No existe el contrato {contrato_id}.")
        return contrato
