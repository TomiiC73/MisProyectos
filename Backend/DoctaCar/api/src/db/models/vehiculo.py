from sqlalchemy import CheckConstraint, Integer, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import Base


class Vehiculo(Base):
    __tablename__ = "vehiculo"
    __table_args__ = (
        CheckConstraint("anio BETWEEN 1990 AND 2100", name="anio"),
        CheckConstraint("categoria IN ('ECONOMICO', 'COMPACTO', 'SUV', 'UTILITARIO')", name="categoria"),
        CheckConstraint("tarifa_diaria > 0", name="tarifa_diaria"),
        CheckConstraint("estado IN ('DISPONIBLE', 'EN_MANTENIMIENTO', 'BAJA')", name="estado"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    patente: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    marca: Mapped[str] = mapped_column(Text, nullable=False)
    modelo: Mapped[str] = mapped_column(Text, nullable=False)
    anio: Mapped[int] = mapped_column(Integer, nullable=False)
    categoria: Mapped[str] = mapped_column(Text, nullable=False)
    tarifa_diaria: Mapped[int] = mapped_column(Integer, nullable=False)
    sucursal: Mapped[str] = mapped_column(Text, nullable=False)
    estado: Mapped[str] = mapped_column(Text, nullable=False, server_default=text("'DISPONIBLE'"))
