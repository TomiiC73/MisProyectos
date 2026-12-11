from sqlalchemy import Text
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import AHORA_UTC, Base


class Procedimiento(Base):
    """Catálogo de procedures.

    SQLite no tiene stored procedures, así que cada .sql de src/db/procedures se guarda en esta
    tabla con una migración de Alembic, y connection() lo ejecuta por nombre.
    """

    __tablename__ = "procedimiento"

    nombre: Mapped[str] = mapped_column(Text, primary_key=True)
    cuerpo: Mapped[str] = mapped_column(Text, nullable=False)
    cargado_en: Mapped[str] = mapped_column(Text, nullable=False, server_default=AHORA_UTC)
