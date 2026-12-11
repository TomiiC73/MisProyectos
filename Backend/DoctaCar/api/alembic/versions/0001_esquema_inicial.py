"""Esquema inicial: las tablas de documentacion/6-modelo-de-datos.md y el catálogo de procedures.

Revision ID: 0001
Revises:
Create Date: 2026-10-30
"""

import sqlalchemy as sa

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "cliente",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("dni", sa.Text(), nullable=False),
        sa.Column("nombre", sa.Text(), nullable=False),
        sa.Column("apellido", sa.Text(), nullable=False),
        sa.Column("email", sa.Text(), nullable=False),
        sa.Column("licencia_vencimiento", sa.Text(), nullable=False),
        sa.Column("estado", sa.Text(), server_default=sa.text("'ACTIVO'"), nullable=False),
        sa.CheckConstraint("estado IN ('ACTIVO', 'BLOQUEADO')", name=op.f("ck_cliente_estado")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_cliente")),
        sa.UniqueConstraint("dni", name=op.f("uq_cliente_dni")),
        sqlite_autoincrement=True,
    )
    op.create_table(
        "procedimiento",
        sa.Column("nombre", sa.Text(), nullable=False),
        sa.Column("cuerpo", sa.Text(), nullable=False),
        sa.Column(
            "cargado_en", sa.Text(), server_default=sa.text("(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))"), nullable=False
        ),
        sa.PrimaryKeyConstraint("nombre", name=op.f("pk_procedimiento")),
    )
    op.create_table(
        "vehiculo",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("patente", sa.Text(), nullable=False),
        sa.Column("marca", sa.Text(), nullable=False),
        sa.Column("modelo", sa.Text(), nullable=False),
        sa.Column("anio", sa.Integer(), nullable=False),
        sa.Column("categoria", sa.Text(), nullable=False),
        sa.Column("tarifa_diaria", sa.Integer(), nullable=False),
        sa.Column("sucursal", sa.Text(), nullable=False),
        sa.Column("estado", sa.Text(), server_default=sa.text("'DISPONIBLE'"), nullable=False),
        sa.CheckConstraint(
            "categoria IN ('ECONOMICO', 'COMPACTO', 'SUV', 'UTILITARIO')", name=op.f("ck_vehiculo_categoria")
        ),
        sa.CheckConstraint("estado IN ('DISPONIBLE', 'EN_MANTENIMIENTO', 'BAJA')", name=op.f("ck_vehiculo_estado")),
        sa.CheckConstraint("anio BETWEEN 1990 AND 2100", name=op.f("ck_vehiculo_anio")),
        sa.CheckConstraint("tarifa_diaria > 0", name=op.f("ck_vehiculo_tarifa_diaria")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_vehiculo")),
        sa.UniqueConstraint("patente", name=op.f("uq_vehiculo_patente")),
        sqlite_autoincrement=True,
    )
    op.create_table(
        "reserva",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("vehiculo_id", sa.Integer(), nullable=False),
        sa.Column("cliente_id", sa.Integer(), nullable=False),
        sa.Column("inicio", sa.Text(), nullable=False),
        sa.Column("fin", sa.Text(), nullable=False),
        sa.Column("estado", sa.Text(), server_default=sa.text("'PENDIENTE'"), nullable=False),
        sa.Column("precio", sa.Integer(), nullable=False),
        sa.Column("motivo_rechazo", sa.Text(), nullable=True),
        sa.Column("notificada_en", sa.Text(), nullable=True),
        sa.Column(
            "creada_en", sa.Text(), server_default=sa.text("(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))"), nullable=False
        ),
        sa.CheckConstraint(
            "(estado = 'RECHAZADA') = (motivo_rechazo IS NOT NULL)", name=op.f("ck_reserva_motivo_si_rechazada")
        ),
        sa.CheckConstraint(
            "estado IN ('PENDIENTE', 'CONFIRMADA', 'RECHAZADA', 'CANCELADA')", name=op.f("ck_reserva_estado")
        ),
        sa.CheckConstraint(
            "motivo_rechazo IN ('VEHICULO_NO_DISPONIBLE', 'CLIENTE_BLOQUEADO', 'LICENCIA_VENCIDA')",
            name=op.f("ck_reserva_motivo_rechazo"),
        ),
        sa.CheckConstraint("fin > inicio", name=op.f("ck_reserva_fechas")),
        sa.CheckConstraint("precio > 0", name=op.f("ck_reserva_precio")),
        sa.ForeignKeyConstraint(["cliente_id"], ["cliente.id"], name=op.f("fk_reserva_cliente_id")),
        sa.ForeignKeyConstraint(["vehiculo_id"], ["vehiculo.id"], name=op.f("fk_reserva_vehiculo_id")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reserva")),
        sqlite_autoincrement=True,
    )
    with op.batch_alter_table("reserva", schema=None) as batch_op:
        batch_op.create_index("ix_reserva_vehiculo", ["vehiculo_id", "estado"], unique=False)

    op.create_table(
        "contrato",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("reserva_id", sa.Integer(), nullable=False),
        sa.Column("numero", sa.Text(), nullable=False),
        sa.Column("monto_total", sa.Integer(), nullable=False),
        sa.Column(
            "emitido_en", sa.Text(), server_default=sa.text("(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))"), nullable=False
        ),
        sa.CheckConstraint("monto_total > 0", name=op.f("ck_contrato_monto_total")),
        sa.ForeignKeyConstraint(["reserva_id"], ["reserva.id"], name=op.f("fk_contrato_reserva_id")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_contrato")),
        sa.UniqueConstraint("numero", name=op.f("uq_contrato_numero")),
        sa.UniqueConstraint("reserva_id", name=op.f("uq_contrato_reserva_id")),
        sqlite_autoincrement=True,
    )


def downgrade() -> None:
    op.drop_table("contrato")
    with op.batch_alter_table("reserva", schema=None) as batch_op:
        batch_op.drop_index("ix_reserva_vehiculo")

    op.drop_table("reserva")
    op.drop_table("vehiculo")
    op.drop_table("procedimiento")
    op.drop_table("cliente")
