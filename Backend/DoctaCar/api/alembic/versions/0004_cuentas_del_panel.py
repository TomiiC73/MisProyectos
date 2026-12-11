"""Cuentas y sesiones del panel: usuario, sesion_usuario y sus procedures.

Revision ID: 0004
Revises: 0003
Create Date: 2026-10-30
"""

import sqlalchemy as sa

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None

PROCEDURES = [
    "get_usuario_by_email",
    "get_usuario_by_id",
    "post_usuario",
    "put_usuario_intentos",
    "post_sesion",
    "get_sesion_by_hash",
    "put_sesion_usada",
    "change_status_familia_revocada",
]


def upgrade() -> None:
    op.create_table(
        "usuario",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("email", sa.Text(), nullable=False, unique=True),
        sa.Column("nombre", sa.Text(), nullable=False),
        sa.Column("password_hash", sa.Text(), nullable=False),
        sa.Column("rol", sa.Text(), nullable=False),
        sa.Column("cliente_id", sa.Integer(), sa.ForeignKey("cliente.id"), unique=True),
        sa.Column("intentos_fallidos", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("bloqueado_hasta", sa.Text()),
        sa.CheckConstraint("rol IN ('CLIENTE', 'OPERADOR')", name="rol"),
        sqlite_autoincrement=True,
    )
    op.create_table(
        "sesion_usuario",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("usuario_id", sa.Integer(), sa.ForeignKey("usuario.id"), nullable=False),
        sa.Column("familia", sa.Text(), nullable=False),
        sa.Column("token_hash", sa.Text(), nullable=False, unique=True),
        sa.Column("expira_en", sa.Text(), nullable=False),
        sa.Column("usado_en", sa.Text()),
        sa.Column("revocada", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sqlite_autoincrement=True,
    )
    op.create_index("ix_sesion_usuario_familia", "sesion_usuario", ["familia"])
    for nombre in PROCEDURES:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    for nombre in PROCEDURES:
        borrar_procedure(op, nombre)
    op.drop_table("sesion_usuario")
    op.drop_table("usuario")
