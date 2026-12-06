"""Búsqueda de contratos por cliente, DNI, patente o vehículo, y filtro por estado.

Revision ID: 0008
Revises: 0007
Create Date: 2026-10-30
"""

from alembic import op
from src.db.cargar import cargar_procedure

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    cargar_procedure(op, "get_all_contratos")
    cargar_procedure(op, "get_total_contratos")


def downgrade() -> None:
    """Los procedures nuevos aceptan todo lo que aceptaban los anteriores."""
