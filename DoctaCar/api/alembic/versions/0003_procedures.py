"""Carga los procedures iniciales en la tabla procedimiento.

Todo cambio en un procedure lleva una migración nueva que lo vuelve a cargar con
cargar_procedure().

Revision ID: 0003
Revises: 0002
Create Date: 2026-10-30
"""

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None

PROCEDURES = [
    "get_all_vehiculos",
    "get_vehiculo_by_id",
    "post_vehiculo",
    "put_vehiculo",
    "delete_vehiculo",
    "get_resumen_flota",
    "get_cliente_by_dni",
    "post_cliente",
    "get_all_reservas",
    "get_reserva_by_id",
    "get_conflictos_vehiculo",
    "post_reserva",
    "put_reserva",
    "delete_reserva",
    "change_status_reserva_confirmada",
    "change_status_reserva_rechazada",
    "put_reserva_notificada",
    "post_contrato",
    "get_contrato_by_id",
]


def upgrade() -> None:
    for nombre in PROCEDURES:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    for nombre in PROCEDURES:
        borrar_procedure(op, nombre)
