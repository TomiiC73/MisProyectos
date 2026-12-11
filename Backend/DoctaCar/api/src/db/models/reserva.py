from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import AHORA_UTC, Base


class Reserva(Base):
    __tablename__ = "reserva"
    __table_args__ = (
        CheckConstraint("estado IN ('PENDIENTE', 'CONFIRMADA', 'RECHAZADA', 'CANCELADA')", name="estado"),
        CheckConstraint("precio > 0", name="precio"),
        CheckConstraint(
            "motivo_rechazo IN ('VEHICULO_NO_DISPONIBLE', 'CLIENTE_BLOQUEADO', 'LICENCIA_VENCIDA')",
            name="motivo_rechazo",
        ),
        CheckConstraint("fin > inicio", name="fechas"),
        CheckConstraint("(estado = 'RECHAZADA') = (motivo_rechazo IS NOT NULL)", name="motivo_si_rechazada"),
        Index("ix_reserva_vehiculo", "vehiculo_id", "estado"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    vehiculo_id: Mapped[int] = mapped_column(ForeignKey("vehiculo.id"), nullable=False)
    cliente_id: Mapped[int] = mapped_column(ForeignKey("cliente.id"), nullable=False)
    inicio: Mapped[str] = mapped_column(Text, nullable=False)
    fin: Mapped[str] = mapped_column(Text, nullable=False)
    estado: Mapped[str] = mapped_column(Text, nullable=False, server_default=text("'PENDIENTE'"))
    precio: Mapped[int] = mapped_column(Integer, nullable=False)
    motivo_rechazo: Mapped[str | None] = mapped_column(Text)
    notificada_en: Mapped[str | None] = mapped_column(Text)
    creada_en: Mapped[str] = mapped_column(Text, nullable=False, server_default=AHORA_UTC)
