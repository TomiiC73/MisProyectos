"""Datos iniciales (documentacion/6-modelo-de-datos.md#datos-iniciales).

Se puede ejecutar más de una vez: si los datos ya están cargados, no hace nada. Las fechas de
las reservas se calculan desde hoy, para que sigan siendo futuras el día de la demo.

Uso: python -m scripts.seed
"""

import logging
from datetime import timedelta

from src.core.logs import configurar_logs
from src.core.tiempo import a_texto, ahora_utc
from src.db.connection import connection
from src.managers.reserva_manager import calcular_precio
from src.services.cliente_service import ClienteService
from src.services.contrato_service import ContratoService
from src.services.reserva_service import ReservaService
from src.services.vehiculo_service import VehiculoService

log = logging.getLogger("seed")

CLIENTES = [
    ("30111222", "Ana", "Gómez", "ana.gomez@example.com", 3650, "ACTIVO"),
    ("40123456", "Elena", "Torres", "elena.torres@example.com", 3650, "ACTIVO"),
    ("28999888", "Bruno", "Díaz", "bruno.diaz@example.com", -30, "ACTIVO"),
    ("33444555", "Carla", "Ruiz", "carla.ruiz@example.com", 3650, "BLOQUEADO"),
]

VEHICULOS = [
    ("AE123BC", "Fiat", "Cronos", 2023, "COMPACTO", 25000, "Córdoba Centro", "DISPONIBLE"),
    ("AB987MN", "Chevrolet", "Onix", 2021, "ECONOMICO", 23000, "Aeropuerto", "DISPONIBLE"),
    ("AF456GH", "Volkswagen", "Taos", 2024, "SUV", 48000, "Aeropuerto", "DISPONIBLE"),
    ("AD321JK", "Renault", "Kangoo", 2022, "UTILITARIO", 35000, "Nueva Córdoba", "DISPONIBLE"),
    ("AC654LM", "Toyota", "Yaris", 2022, "COMPACTO", 27000, "Nueva Córdoba", "DISPONIBLE"),
    ("JKL321", "Peugeot", "208", 2017, "ECONOMICO", 20000, "Córdoba Centro", "EN_MANTENIMIENTO"),
    ("GHI789", "Ford", "EcoSport", 2015, "SUV", 30000, "Córdoba Centro", "BAJA"),
    ("AG200SV", "Fiat", "Cronos", 2021, "COMPACTO", 25500, "Córdoba Centro", "DISPONIBLE"),
    ("AH207TW", "Fiat", "Argo", 2022, "COMPACTO", 24000, "Aeropuerto", "DISPONIBLE"),
    ("AJ214SX", "Fiat", "Mobi", 2023, "ECONOMICO", 19000, "Nueva Córdoba", "DISPONIBLE"),
    ("AK221TY", "Chevrolet", "Onix", 2024, "ECONOMICO", 23500, "Córdoba Centro", "DISPONIBLE"),
    ("AL228SZ", "Chevrolet", "Tracker", 2021, "SUV", 46000, "Aeropuerto", "DISPONIBLE"),
    ("AM235TV", "Volkswagen", "Polo", 2022, "COMPACTO", 28000, "Nueva Córdoba", "DISPONIBLE"),
    ("AN242SW", "Volkswagen", "Taos", 2023, "SUV", 48500, "Córdoba Centro", "DISPONIBLE"),
    ("AP249TX", "Renault", "Kwid", 2024, "ECONOMICO", 18500, "Aeropuerto", "DISPONIBLE"),
    ("AQ256SY", "Renault", "Duster", 2021, "SUV", 42000, "Nueva Córdoba", "DISPONIBLE"),
    ("AR263TZ", "Renault", "Kangoo", 2022, "UTILITARIO", 35500, "Córdoba Centro", "DISPONIBLE"),
    ("AG270SV", "Toyota", "Yaris", 2023, "COMPACTO", 27500, "Aeropuerto", "DISPONIBLE"),
    ("AH277TW", "Toyota", "Corolla Cross", 2024, "SUV", 52000, "Nueva Córdoba", "DISPONIBLE"),
    ("AJ284SX", "Peugeot", "208", 2021, "ECONOMICO", 22000, "Córdoba Centro", "DISPONIBLE"),
    ("AK291TY", "Peugeot", "Partner", 2022, "UTILITARIO", 34000, "Aeropuerto", "DISPONIBLE"),
    ("AL298SZ", "Fiat", "Cronos", 2023, "COMPACTO", 25500, "Nueva Córdoba", "DISPONIBLE"),
    ("AM305TV", "Fiat", "Argo", 2024, "COMPACTO", 24000, "Córdoba Centro", "DISPONIBLE"),
    ("AN312SW", "Fiat", "Mobi", 2021, "ECONOMICO", 19000, "Aeropuerto", "DISPONIBLE"),
    ("AP319TX", "Chevrolet", "Onix", 2022, "ECONOMICO", 23500, "Nueva Córdoba", "DISPONIBLE"),
    ("AQ326SY", "Chevrolet", "Tracker", 2023, "SUV", 46000, "Córdoba Centro", "DISPONIBLE"),
    ("AR333TZ", "Volkswagen", "Polo", 2024, "COMPACTO", 28000, "Aeropuerto", "DISPONIBLE"),
    ("AG340SV", "Volkswagen", "Taos", 2021, "SUV", 48500, "Nueva Córdoba", "DISPONIBLE"),
    ("AH347TW", "Renault", "Kwid", 2022, "ECONOMICO", 18500, "Córdoba Centro", "DISPONIBLE"),
    ("AJ354SX", "Renault", "Duster", 2023, "SUV", 42000, "Aeropuerto", "DISPONIBLE"),
    ("AK361TY", "Renault", "Kangoo", 2024, "UTILITARIO", 35500, "Nueva Córdoba", "DISPONIBLE"),
    ("AL368SZ", "Toyota", "Yaris", 2021, "COMPACTO", 27500, "Córdoba Centro", "DISPONIBLE"),
    ("AM375TV", "Toyota", "Corolla Cross", 2022, "SUV", 52000, "Aeropuerto", "DISPONIBLE"),
    ("AN382SW", "Peugeot", "208", 2023, "ECONOMICO", 22000, "Nueva Córdoba", "DISPONIBLE"),
    ("AP389TX", "Peugeot", "Partner", 2024, "UTILITARIO", 34000, "Córdoba Centro", "DISPONIBLE"),
    ("AQ396SY", "Fiat", "Cronos", 2021, "COMPACTO", 25500, "Aeropuerto", "DISPONIBLE"),
    ("AR403TZ", "Fiat", "Argo", 2022, "COMPACTO", 24000, "Nueva Córdoba", "DISPONIBLE"),
    ("AG410SV", "Fiat", "Mobi", 2023, "ECONOMICO", 19000, "Córdoba Centro", "DISPONIBLE"),
    ("AH417TW", "Chevrolet", "Onix", 2024, "ECONOMICO", 23500, "Aeropuerto", "DISPONIBLE"),
    ("AJ424SX", "Chevrolet", "Tracker", 2021, "SUV", 46000, "Nueva Córdoba", "DISPONIBLE"),
    ("AK431TY", "Volkswagen", "Polo", 2022, "COMPACTO", 28000, "Córdoba Centro", "DISPONIBLE"),
    ("AL438SZ", "Volkswagen", "Taos", 2023, "SUV", 48500, "Aeropuerto", "DISPONIBLE"),
    ("AM445TV", "Renault", "Kwid", 2024, "ECONOMICO", 18500, "Nueva Córdoba", "DISPONIBLE"),
    ("AN452SW", "Renault", "Duster", 2021, "SUV", 42000, "Córdoba Centro", "DISPONIBLE"),
    ("AP459TX", "Renault", "Kangoo", 2022, "UTILITARIO", 35500, "Aeropuerto", "DISPONIBLE"),
    ("AQ466SY", "Toyota", "Yaris", 2023, "COMPACTO", 27500, "Nueva Córdoba", "DISPONIBLE"),
    ("AR473TZ", "Toyota", "Corolla Cross", 2024, "SUV", 52000, "Córdoba Centro", "DISPONIBLE"),
    ("AG480SV", "Peugeot", "208", 2021, "ECONOMICO", 22000, "Aeropuerto", "DISPONIBLE"),
    ("AH487TW", "Peugeot", "Partner", 2022, "UTILITARIO", 34000, "Nueva Córdoba", "DISPONIBLE"),
    ("AJ494SX", "Fiat", "Cronos", 2023, "COMPACTO", 25500, "Córdoba Centro", "DISPONIBLE"),
]

# (DNI, patente, día de inicio, día de fin, confirmar)
RESERVAS = [
    ("30111222", "AE123BC", 10, 14, True),  # Ana, Cronos: queda CONFIRMADA
    ("40123456", "AE123BC", 12, 15, False),  # Elena, Cronos: al confirmar da 409
    ("28999888", "AF456GH", 5, 7, False),  # Bruno, Taos: al confirmar da 422 (licencia vencida)
    ("30111222", "AB987MN", 20, 23, False),  # Ana, Onix: al confirmar da 200
]


def cargar() -> bool:
    if ClienteService().get_by_dni(CLIENTES[0][0]) is not None:
        log.info("Los datos iniciales ya estaban cargados")
        return False

    hoy = ahora_utc().replace(hour=13, minute=0, second=0)
    with connection() as cx:
        clientes = ClienteService(cx)
        for dni, nombre, apellido, email, dias_licencia, estado in CLIENTES:
            clientes.post(
                {
                    "dni": dni,
                    "nombre": nombre,
                    "apellido": apellido,
                    "email": email,
                    "licencia_vencimiento": (hoy + timedelta(days=dias_licencia)).date().isoformat(),
                    "estado": estado,
                }
            )

        vehiculos = VehiculoService(cx)
        por_patente = {}
        for patente, marca, modelo, anio, categoria, tarifa, sucursal, estado in VEHICULOS:
            v = vehiculos.post(
                {
                    "patente": patente,
                    "marca": marca,
                    "modelo": modelo,
                    "anio": anio,
                    "categoria": categoria,
                    "tarifa_diaria": tarifa,
                    "sucursal": sucursal,
                }
            )
            if estado == "EN_MANTENIMIENTO":
                v = vehiculos.put(
                    v["id"],
                    {
                        **{k: v[k] for k in ("marca", "modelo", "anio", "categoria", "tarifa_diaria", "sucursal")},
                        "estado": estado,
                    },
                )
            elif estado == "BAJA":
                v = vehiculos.delete(v["id"])
            por_patente[patente] = v

        reservas = ReservaService(cx)
        a_confirmar = []
        for dni, patente, desde, hasta, confirmar in RESERVAS:
            inicio, fin = hoy + timedelta(days=desde), hoy + timedelta(days=hasta)
            vehiculo = por_patente[patente]
            reserva_id = reservas.post(
                vehiculo_id=vehiculo["id"],
                cliente_id=clientes.get_by_dni(dni)["id"],
                inicio=a_texto(inicio),
                fin=a_texto(fin),
                precio=calcular_precio(vehiculo["tarifa_diaria"], inicio, fin),
            )
            if confirmar:
                a_confirmar.append(reserva_id)
        for reserva_id in a_confirmar:
            reservas.change_status_confirmada(reserva_id)
            ContratoService(cx).post(reserva_id)
    log.info(
        "Datos iniciales cargados",
        extra={"clientes": len(CLIENTES), "vehiculos": len(VEHICULOS), "reservas": len(RESERVAS)},
    )
    return True


if __name__ == "__main__":
    configurar_logs("seed")
    cargar()
