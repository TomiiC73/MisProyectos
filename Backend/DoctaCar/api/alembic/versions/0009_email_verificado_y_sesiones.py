"""Marca de email verificado y consultas de sesión para el WebSocket.

Revision ID: 0009
Revises: 0008
Create Date: 2026-12-11
"""

import sqlalchemy as sa

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure

revision = "0009"
down_revision = "0008"
branch_labels = None
depends_on = None

PROCEDURES = ["put_usuario_verificado", "change_status_sesiones_usuario", "get_sesion_activa"]


def upgrade() -> None:
    op.add_column("usuario", sa.Column("email_verificado", sa.Integer(), nullable=False, server_default=sa.text("0")))
    for nombre in PROCEDURES:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    for nombre in PROCEDURES:
        borrar_procedure(op, nombre)
    op.execute("ALTER TABLE usuario DROP COLUMN email_verificado")
