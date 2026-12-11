from pydantic import AwareDatetime

from src.schemas.comun import Dni, Entrada, EstadoReserva, MotivoRechazo, Salida


class ReservaNueva(Entrada):
    vehiculo_id: int
    cliente_dni: Dni
    inicio: AwareDatetime
    fin: AwareDatetime


class Reserva(Salida):
    id: int
    vehiculo_id: int
    cliente_dni: str
    inicio: str
    fin: str
    estado: EstadoReserva
    precio: int
    motivo_rechazo: MotivoRechazo | None
    contrato_id: int | None
    notificada_en: str | None


class Contrato(Salida):
    id: int
    numero: str
    reserva_id: int
    monto_total: int
    emitido_en: str


class ContratoResumen(Contrato):
    cliente_dni: str
    vehiculo_id: int
    inicio: str
    fin: str
    estado_reserva: EstadoReserva
    cliente_nombre: str
    patente: str
    vehiculo_nombre: str


class Confirmacion(Salida):
    reserva: Reserva
    contrato: Contrato
