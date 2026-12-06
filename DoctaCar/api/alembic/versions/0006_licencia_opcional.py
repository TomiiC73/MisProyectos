"""La licencia se pide antes del primer alquiler, no al crear la cuenta.

SQLite no puede quitar un NOT NULL: se reconstruye la tabla cliente.

Revision ID: 0006
Revises: 0005
Create Date: 2026-10-30
"""

import sqlalchemy as sa

from alembic import op
from src.db.cargar import borrar_procedure, cargar_procedure, cargar_vista

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None

PROCEDURES = ["get_usuario_by_email", "get_usuario_by_id"]
COLUMNAS = "id, dni, nombre, apellido, email, licencia_vencimiento, estado"


def _reconstruir(licencia_nula: bool) -> None:
    op.execute("DROP VIEW v_reserva")
    op.execute("PRAGMA foreign_keys = OFF")
    op.create_table(
        "cliente_nuevo",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("dni", sa.Text(), nullable=False, unique=True),
        sa.Column("nombre", sa.Text(), nullable=False),
        sa.Column("apellido", sa.Text(), nullable=False),
        sa.Column("email", sa.Text(), nullable=False),
        sa.Column("licencia_vencimiento", sa.Text(), nullable=licencia_nula),
        sa.Column("estado", sa.Text(), nullable=False, server_default=sa.text("'ACTIVO'")),
        sa.CheckConstraint("estado IN ('ACTIVO', 'BLOQUEADO')", name="ck_cliente_estado_v2"),
        sqlite_autoincrement=True,
    )
    op.execute(f"INSERT INTO cliente_nuevo ({COLUMNAS}) SELECT {COLUMNAS} FROM cliente")
    op.execute("DROP TABLE cliente")
    op.execute("ALTER TABLE cliente_nuevo RENAME TO cliente")
    op.execute("PRAGMA foreign_keys = ON")
    cargar_vista(op, "v_reserva")


def upgrade() -> None:
    _reconstruir(licencia_nula=True)
    cargar_procedure(op, "put_cliente_licencia")
    for nombre in PROCEDURES:
        cargar_procedure(op, nombre)


def downgrade() -> None:
    borrar_procedure(op, "put_cliente_licencia")
    _reconstruir(licencia_nula=False)
