from sqlalchemy import CheckConstraint, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import AHORA_UTC, Base


class Contrato(Base):
    __tablename__ = "contrato"
    __table_args__ = (
        CheckConstraint("monto_total > 0", name="monto_total"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    reserva_id: Mapped[int] = mapped_column(ForeignKey("reserva.id"), nullable=False, unique=True)
    numero: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    monto_total: Mapped[int] = mapped_column(Integer, nullable=False)
    emitido_en: Mapped[str] = mapped_column(Text, nullable=False, server_default=AHORA_UTC)
