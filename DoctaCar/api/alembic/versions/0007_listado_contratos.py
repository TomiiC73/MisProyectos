"""Listado paginado de contratos.

Revision ID: 0007
Revises: 0006
Create Date: 2026-10-30
"""

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None

PROCEDURES = ["get_all_contratos", "get_total_contratos"]


def upgrade() -> None:
    for nombre in PROCEDURES:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    for nombre in PROCEDURES:
        borrar_procedure(op, nombre)
