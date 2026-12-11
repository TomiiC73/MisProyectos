from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from src.db.models.base import Base


class Usuario(Base):
    __tablename__ = "usuario"
    __table_args__ = (
        CheckConstraint("rol IN ('CLIENTE', 'OPERADOR')", name="rol"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    nombre: Mapped[str] = mapped_column(Text, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    rol: Mapped[str] = mapped_column(Text, nullable=False)
    cliente_id: Mapped[int | None] = mapped_column(ForeignKey("cliente.id"), unique=True)
    intentos_fallidos: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text("0"))
    bloqueado_hasta: Mapped[str | None] = mapped_column(Text)
    # Lo prueba Auth0: el registro público no verifica el email.
    email_verificado: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text("0"))


class SesionUsuario(Base):
    """Refresh tokens del panel. Solo se guarda su hash; una familia nace en cada ingreso."""

    __tablename__ = "sesion_usuario"
    __table_args__ = (Index("ix_sesion_usuario_familia", "familia"), {"sqlite_autoincrement": True})

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuario.id"), nullable=False)
    familia: Mapped[str] = mapped_column(Text, nullable=False)
    token_hash: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    expira_en: Mapped[str] = mapped_column(Text, nullable=False)
    usado_en: Mapped[str | None] = mapped_column(Text)
    revocada: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text("0"))
