"""Vista v_reserva y triggers con las validaciones que comparten varios procedures.

Revision ID: 0002
Revises: 0001
Create Date: 2026-10-30
"""

from alembic import op
from src.db.cargar import borrar_trigger, cargar_trigger, cargar_vista

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

TRIGGERS = [
    "trg_reserva_fechas_validas",
    "trg_reserva_transicion_estado",
    "trg_reserva_modificar_solo_pendiente",
    "trg_reserva_sin_superposicion_insert",
    "trg_reserva_sin_superposicion_update",
    "trg_reserva_duplicada_insert",
    "trg_reserva_duplicada_update",
    "trg_vehiculo_baja_sin_reservas",
    "trg_vehiculo_patente_inmutable",
]


def upgrade() -> None:
    cargar_vista(op, "v_reserva")
    for nombre in TRIGGERS:
        cargar_trigger(op, nombre)


def downgrade() -> None:
    for nombre in TRIGGERS:
        borrar_trigger(op, nombre)
    op.execute("DROP VIEW IF EXISTS v_reserva")
