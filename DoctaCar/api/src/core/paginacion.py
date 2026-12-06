"""Paginación de los listados. El total viaja en headers: el cuerpo sigue siendo un array."""

import math
from dataclasses import dataclass
from typing import Annotated

from fastapi import Query, Response

TAMANIO_POR_DEFECTO = 10
TAMANIO_MAXIMO = 100


@dataclass
class Paginado:
    pagina: Annotated[int | None, Query(ge=1)] = None
    tamanio: Annotated[int | None, Query(ge=1, le=TAMANIO_MAXIMO)] = None

    @property
    def activo(self) -> bool:
        return self.pagina is not None or self.tamanio is not None

    @property
    def limite(self) -> int:
        return (self.tamanio or TAMANIO_POR_DEFECTO) if self.activo else -1

    @property
    def desplazamiento(self) -> int:
        return ((self.pagina or 1) - 1) * self.limite if self.activo else 0

    def escribir_headers(self, respuesta: Response, total: int) -> None:
        tamanio = self.limite if self.activo else max(total, 1)
        respuesta.headers["X-Total-Count"] = str(total)
        respuesta.headers["X-Total-Paginas"] = str(max(1, math.ceil(total / tamanio)))
        respuesta.headers["X-Pagina"] = str(self.pagina or 1)
        respuesta.headers["X-Tamanio-Pagina"] = str(tamanio)


def patron_busqueda(texto: str | None) -> str | None:
    """Patrón LIKE de una búsqueda libre: los comodines que escribe la persona son literales."""
    limpio = (texto or "").strip().lower()
    if not limpio:
        return None
    return "%" + limpio.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
