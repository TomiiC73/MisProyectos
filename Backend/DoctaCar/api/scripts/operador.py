"""Crea la cuenta de operador con OPERADOR_EMAIL y OPERADOR_PASSWORD. El registro público solo
crea clientes. Sin esas variables no hace nada; si la cuenta ya existe, tampoco.

Uso: python -m scripts.operador
"""

import logging
import os

from src.core.logs import configurar_logs
from src.managers.auth_manager import crear_operador

log = logging.getLogger("operador")

if __name__ == "__main__":
    configurar_logs("operador")
    email, password = os.getenv("OPERADOR_EMAIL", "").strip().lower(), os.getenv("OPERADOR_PASSWORD", "")
    if email and password:
        log.info("Operador creado" if crear_operador(email, password) else "El operador ya existía")
