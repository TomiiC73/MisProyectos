from datetime import date
from typing import Annotated

from pydantic import Field, StringConstraints

from src.schemas.comun import Dni, Entrada, Salida

Email = Annotated[
    str,
    StringConstraints(strip_whitespace=True, to_lower=True, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"),
]
Nombre = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]


class Registro(Entrada):
    nombre: Nombre
    apellido: Nombre
    dni: Dni
    email: Email
    password: Annotated[str, Field(min_length=10, max_length=128)]


class Licencia(Entrada):
    licencia_vencimiento: date


class Ingreso(Entrada):
    email: Email
    password: Annotated[str, Field(min_length=1, max_length=128)]


class Cuenta(Salida):
    email: str
    nombre: str
    rol: str
    scopes: list[str]
    cliente_dni: str | None
    licencia_vencimiento: str | None
