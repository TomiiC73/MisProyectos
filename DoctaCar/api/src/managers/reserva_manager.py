import logging
import math

from src.core import metricas
from src.core.errores import (
    ErrorApi,
    EstadoInvalido,
    FechasInvalidas,
    LicenciaRequerida,
    NoEncontrado,
    VehiculoNoDisponible,
    VerificacionRechazada,
)
from src.core.seguridad import Usuario
from src.core.tiempo import a_texto, ahora_utc, desde_texto
from src.core.websocket import canal_disponibilidad
from src.db.connection import connection
from src.services.cliente_service import ClienteService
from src.services.contrato_service import ContratoService
from src.services.evento_service import EventoService
from src.services.reserva_service import ReservaService
from src.services.vehiculo_service import VehiculoService

log = logging.getLogger(__name__)

SEGUNDOS_POR_DIA = 86400


class _Rechazo(Exception):
    """La confirmación falló por una regla del negocio y la reserva tiene que quedar RECHAZADA."""

    def __init__(self, motivo: str, error: ErrorApi):
        self.motivo = motivo
        self.error = error


class ReservaManager:
    def __init__(self, usuario: Usuario):
        self.usuario = usuario

    # Consultas

    def get_all(self, paginado, estado=None, cliente_dni=None, vehiculo_id=None) -> tuple[list[dict], int]:
        self.usuario.requiere("read:reservas")
        filtros = {
            "estado": estado,
            "cliente_dni": self.usuario.cliente_dni or cliente_dni,
            "vehiculo_id": vehiculo_id,
        }
        reservas = ReservaService()
        return reservas.get_all(filtros, paginado.limite, paginado.desplazamiento), reservas.get_total(filtros)

    def get_by_id(self, reserva_id: int) -> dict:
        self.usuario.requiere("read:reservas")
        return self._buscar(ReservaService(), reserva_id)

    # Alta, modificación y cancelación

    def post(self, vehiculo_id: int, cliente_dni: str, inicio, fin) -> dict:
        self.usuario.requiere("write:reservas")
        _validar_fechas(inicio, fin)
        with connection(inmediata=True) as cx:
            dni = self.usuario.cliente_dni or cliente_dni
            vehiculo, cliente = self._validar_pedido(cx, vehiculo_id, dni, inicio, fin)
            reserva_id = ReservaService(cx).post(
                vehiculo_id=vehiculo["id"],
                cliente_id=cliente["id"],
                inicio=a_texto(inicio),
                fin=a_texto(fin),
                precio=calcular_precio(vehiculo["tarifa_diaria"], inicio, fin),
            )
            reserva = ReservaService(cx).get_by_id(reserva_id)
        metricas.RESERVAS_CREADAS.inc()
        log.info("Reserva creada", extra={"reserva_id": reserva_id})
        return reserva

    def put(self, reserva_id: int, vehiculo_id: int, cliente_dni: str, inicio, fin) -> dict:
        self.usuario.requiere("write:reservas")
        with connection(inmediata=True) as cx:
            reservas = ReservaService(cx)
            actual = self._buscar(reservas, reserva_id)
            if actual["estado"] != "PENDIENTE":
                raise EstadoInvalido(
                    f"La reserva está {actual['estado']} y solo se puede modificar una reserva PENDIENTE."
                )
            _validar_fechas(inicio, fin)
            dni = self.usuario.cliente_dni or cliente_dni
            vehiculo, cliente = self._validar_pedido(cx, vehiculo_id, dni, inicio, fin, reserva_id)
            reservas.put(
                reserva_id,
                vehiculo_id=vehiculo["id"],
                cliente_id=cliente["id"],
                inicio=a_texto(inicio),
                fin=a_texto(fin),
                precio=calcular_precio(vehiculo["tarifa_diaria"], inicio, fin),
            )
            return reservas.get_by_id(reserva_id)

    def delete(self, reserva_id: int) -> None:
        self.usuario.requiere("write:reservas")
        with connection(inmediata=True) as cx:
            reservas = ReservaService(cx)
            actual = self._buscar(reservas, reserva_id)
            if actual["estado"] not in ("PENDIENTE", "CONFIRMADA"):
                raise EstadoInvalido(f"La reserva está {actual['estado']} y no se puede cancelar.")
            if actual["estado"] == "CONFIRMADA" and actual["inicio"] <= a_texto(ahora_utc()):
                raise EstadoInvalido("La reserva confirmada ya empezó y no se puede cancelar.")
            reservas.delete(reserva_id)
        metricas.RESERVAS_CANCELADAS.inc()
        log.info("Reserva cancelada", extra={"reserva_id": reserva_id})
        if actual["estado"] == "CONFIRMADA":
            canal_disponibilidad.avisar(_aviso_ocupacion("vehiculo.liberado", actual), actual["cliente_dni"])

    # Confirmación (documentacion/1-problema-y-alcance.md#confirmación-de-una-reserva)

    def confirmar(self, reserva_id: int) -> dict:
        self.usuario.requiere("confirm:reservas")
        try:
            # Pasos 1 a 5 en una sola transacción. BEGIN IMMEDIATE toma el permiso de escritura
            # desde el principio: una segunda confirmación espera y después ve esta.
            with connection(inmediata=True) as cx:
                reservas = ReservaService(cx)

                # 1. Buscar la reserva.
                reserva = self._buscar(reservas, reserva_id)
                if reserva["estado"] != "PENDIENTE":
                    raise EstadoInvalido(
                        f"La reserva está {reserva['estado']} y solo se puede confirmar una reserva PENDIENTE."
                    )

                # 2. Validar disponibilidad.
                vehiculo = VehiculoService(cx).get_by_id(reserva["vehiculo_id"])
                self._validar_disponibilidad(cx, vehiculo, reserva)

                # 3. Bloquear el vehículo.
                try:
                    reservas.change_status_confirmada(reserva_id)
                except VehiculoNoDisponible as error:
                    raise _Rechazo("VEHICULO_NO_DISPONIBLE", error) from error

                # 4. Verificar al cliente (simulado).
                cliente = ClienteService(cx).get_by_dni(reserva["cliente_dni"])
                _verificar_cliente(cliente, reserva)

                # 5. Generar el contrato.
                contrato = ContratoService(cx).post(reserva_id)
        except _Rechazo as rechazo:
            # La transacción se deshizo. Lo único que se guarda es el rechazo con su motivo.
            ReservaService().change_status_rechazada(reserva_id, rechazo.motivo)
            metricas.RESERVAS_RECHAZADAS.labels(motivo=rechazo.motivo).inc()
            log.warning("Reserva rechazada", extra={"reserva_id": reserva_id, "motivo": rechazo.motivo})
            raise rechazo.error from None

        # 6. Publicar el evento y avisar por WebSocket.
        reserva = ReservaService().get_by_id(reserva_id)
        metricas.RESERVAS_CONFIRMADAS.inc()
        log.info("Reserva confirmada", extra={"reserva_id": reserva_id, "contrato": contrato["numero"]})
        publicado = EventoService().publicar(
            "reserva.confirmada",
            {
                "evento": "reserva.confirmada",
                "fecha": a_texto(ahora_utc()),
                "reservaId": reserva["id"],
                "vehiculoId": vehiculo["id"],
                "patente": vehiculo["patente"],
                "clienteDni": reserva["cliente_dni"],
                "inicio": reserva["inicio"],
                "fin": reserva["fin"],
                "contrato": contrato["numero"],
                "montoTotal": contrato["monto_total"],
            },
        )
        if not publicado:
            metricas.EVENTOS_NO_PUBLICADOS.inc()
        canal_disponibilidad.avisar(
            _aviso_ocupacion("vehiculo.ocupado", reserva, vehiculo["patente"]), reserva["cliente_dni"]
        )
        return {"reserva": reserva, "contrato": contrato}

    # Reglas compartidas

    def _buscar(self, reservas: ReservaService, reserva_id: int) -> dict:
        """Una reserva ajena responde 404, igual que una inexistente: no revela que existe."""
        reserva = _buscar_reserva(reservas, reserva_id)
        if self.usuario.cliente_dni not in (None, reserva["cliente_dni"]):
            raise NoEncontrado(f"No existe la reserva {reserva_id}.")
        return reserva

    def _validar_pedido(self, cx, vehiculo_id, cliente_dni, inicio, fin, excluir_id=None):
        cliente = ClienteService(cx).get_by_dni(cliente_dni)
        if cliente is None:
            raise NoEncontrado(f"No existe el cliente con DNI {cliente_dni}.")
        vehiculos = VehiculoService(cx)
        vehiculo = vehiculos.get_by_id(vehiculo_id)
        if vehiculo is None:
            raise NoEncontrado(f"No existe el vehículo {vehiculo_id}.")
        _exigir_operativo(vehiculo)
        if not cliente["licencia_vencimiento"]:
            raise LicenciaRequerida("Cargá el vencimiento de tu licencia antes de reservar.")
        if vehiculos.get_conflictos(vehiculo_id, a_texto(inicio), a_texto(fin), excluir_id) > 0:
            raise VehiculoNoDisponible(f"El vehículo {vehiculo['patente']} ya está reservado en esas fechas.")
        return vehiculo, cliente

    def _validar_disponibilidad(self, cx, vehiculo: dict, reserva: dict) -> None:
        try:
            _exigir_operativo(vehiculo)
        except VehiculoNoDisponible as error:
            raise _Rechazo("VEHICULO_NO_DISPONIBLE", error) from error
        conflictos = VehiculoService(cx).get_conflictos(
            vehiculo["id"], reserva["inicio"], reserva["fin"], reserva["id"]
        )
        if conflictos > 0:
            raise _Rechazo(
                "VEHICULO_NO_DISPONIBLE",
                VehiculoNoDisponible(f"El vehículo {vehiculo['patente']} ya está reservado en esas fechas."),
            )


def calcular_precio(tarifa_diaria: int, inicio, fin) -> int:
    """Regla 7: tarifa diaria por cantidad de días. Un día empezado se cobra entero."""
    dias = math.ceil((fin - inicio).total_seconds() / SEGUNDOS_POR_DIA)
    return tarifa_diaria * max(dias, 1)


def _validar_fechas(inicio, fin) -> None:
    if fin <= inicio:
        raise FechasInvalidas("La fecha de fin tiene que ser posterior a la de inicio.")
    if inicio <= ahora_utc():
        raise FechasInvalidas("La fecha de inicio tiene que ser futura.")


def _exigir_operativo(vehiculo: dict) -> None:
    if vehiculo["estado"] == "EN_MANTENIMIENTO":
        raise VehiculoNoDisponible(f"El vehículo {vehiculo['patente']} está en mantenimiento.")
    if vehiculo["estado"] == "BAJA":
        raise VehiculoNoDisponible(f"El vehículo {vehiculo['patente']} está dado de baja.")


def _verificar_cliente(cliente: dict, reserva: dict) -> None:
    """Regla 6, simulada: el cliente tiene que estar activo y con la licencia vigente hasta el
    fin de la reserva."""
    if cliente["estado"] == "BLOQUEADO":
        raise _Rechazo(
            "CLIENTE_BLOQUEADO",
            VerificacionRechazada("La cuenta del cliente está bloqueada."),
        )
    if cliente["licencia_vencimiento"] < desde_texto(reserva["fin"]).date().isoformat():
        raise _Rechazo(
            "LICENCIA_VENCIDA",
            VerificacionRechazada("La licencia vence antes de la devolución del vehículo."),
        )


def _buscar_reserva(reservas: ReservaService, reserva_id: int) -> dict:
    reserva = reservas.get_by_id(reserva_id)
    if reserva is None:
        raise NoEncontrado(f"No existe la reserva {reserva_id}.")
    return reserva


def _aviso_ocupacion(evento: str, reserva: dict, patente: str | None = None) -> dict:
    aviso = {
        "evento": evento,
        "reservaId": reserva["id"],
        "vehiculoId": reserva["vehiculo_id"],
        "inicio": reserva["inicio"],
        "fin": reserva["fin"],
    }
    if patente:
        aviso["patente"] = patente
    return aviso
