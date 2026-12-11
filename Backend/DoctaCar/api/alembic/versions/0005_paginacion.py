"""Listados paginados: búsqueda, orden y totales calculados en SQL.

Revision ID: 0005
Revises: 0004
Create Date: 2026-10-30
"""

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None

MODIFICADOS = ["get_all_vehiculos", "get_all_reservas"]
NUEVOS = ["get_total_vehiculos", "get_total_reservas"]


def upgrade() -> None:
    for nombre in [*MODIFICADOS, *NUEVOS]:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    for nombre in NUEVOS:
        borrar_procedure(op, nombre)
