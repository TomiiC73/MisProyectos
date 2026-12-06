"""Modelos SQLAlchemy.

Solo definen el esquema para que Alembic lo detecte. Nunca leen ni escriben datos: eso lo hacen
los procedures de src/db/procedures a través de los services.
"""

from src.db.models.base import Base
from src.db.models.cliente import Cliente
from src.db.models.contrato import Contrato
from src.db.models.procedimiento import Procedimiento
from src.db.models.reserva import Reserva
from src.db.models.usuario import SesionUsuario, Usuario
from src.db.models.vehiculo import Vehiculo

__all__ = ["Base", "Cliente", "Contrato", "Procedimiento", "Reserva", "SesionUsuario", "Usuario", "Vehiculo"]
