"""Errores de la API en formato RFC 9457. El `type` de cada uno está en
documentacion/1-problema-y-alcance.md#errores."""


class ErrorApi(Exception):
    status = 500
    tipo = "error-interno"
    titulo = "Error interno"

    def __init__(self, detalle: str, errores: list[dict] | None = None):
        super().__init__(detalle)
        self.detalle = detalle
        self.errores = errores

    def como_problema(self) -> dict:
        problema = {
            "type": self.tipo,
            "title": self.titulo,
            "status": self.status,
            "detail": self.detalle,
        }
        if self.errores is not None:
            problema["errores"] = self.errores
        return problema


class ErrorValidacion(ErrorApi):
    status, tipo, titulo = 400, "validacion", "Datos inválidos"


class NoAutenticado(ErrorApi):
    status, tipo, titulo = 401, "no-autenticado", "No autenticado"


class SinPermiso(ErrorApi):
    status, tipo, titulo = 403, "sin-permiso", "Sin permiso"


class NoEncontrado(ErrorApi):
    status, tipo, titulo = 404, "no-encontrado", "No encontrado"


class CuentaNoDisponible(ErrorApi):
    status, tipo, titulo = 409, "cuenta-no-disponible", "Cuenta no disponible"


class VehiculoNoDisponible(ErrorApi):
    status, tipo, titulo = 409, "vehiculo-no-disponible", "Vehículo no disponible"


class ReservaDuplicada(ErrorApi):
    status, tipo, titulo = 409, "reserva-duplicada", "Reserva duplicada"


class EstadoInvalido(ErrorApi):
    status, tipo, titulo = 409, "estado-invalido", "Estado inválido"


class PatenteDuplicada(ErrorApi):
    status, tipo, titulo = 409, "patente-duplicada", "Patente duplicada"


class VehiculoConReservas(ErrorApi):
    status, tipo, titulo = 409, "vehiculo-con-reservas", "Vehículo con reservas"


class FechasInvalidas(ErrorApi):
    status, tipo, titulo = 422, "fechas-invalidas", "Fechas inválidas"


class LicenciaRequerida(ErrorApi):
    status, tipo, titulo = 422, "licencia-requerida", "Licencia requerida"


class LicenciaVencida(ErrorApi):
    status, tipo, titulo = 422, "licencia-vencida", "Licencia vencida"


class VerificacionRechazada(ErrorApi):
    status, tipo, titulo = 422, "verificacion-rechazada", "Verificación rechazada"


# Los triggers abortan con "codigo|detalle"; connection() lo convierte en el error de la API.
POR_CODIGO: dict[str, type[ErrorApi]] = {
    clase.tipo: clase
    for clase in (
        VehiculoNoDisponible,
        ReservaDuplicada,
        EstadoInvalido,
        PatenteDuplicada,
        VehiculoConReservas,
        FechasInvalidas,
    )
}
