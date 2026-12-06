"""Respuestas de error documentadas en el contrato, para reusar en las routes."""

from src.schemas.comun import Problema

_P = {"model": Problema, "content": {"application/problem+json": {}}}

E400 = {400: {**_P, "description": "Faltan datos o tienen un formato incorrecto."}}
E401 = {401: {**_P, "description": "Falta el token o no es válido."}}
E403 = {403: {**_P, "description": "El token no tiene el scope necesario."}}
E404 = {404: {**_P, "description": "No existe el recurso."}}
E409 = {409: {**_P, "description": "Conflicto con el estado actual."}}
E422 = {422: {**_P, "description": "No cumple una regla del negocio."}}
PROTEGIDO = {**E401, **E403}
