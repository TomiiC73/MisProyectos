"""Carga de procedures, triggers y vistas desde sus .sql. La usan las migraciones de Alembic."""

from pathlib import Path

import sqlalchemy as sa

CARPETA_DB = Path(__file__).parent


def _leer(carpeta: str, nombre: str) -> str:
    return (CARPETA_DB / carpeta / f"{nombre}.sql").read_text(encoding="utf-8")


def cargar_procedure(op, nombre: str) -> None:
    """Guarda (o reemplaza) el procedure en la tabla `procedimiento`."""
    op.get_bind().execute(
        sa.text(
            "INSERT INTO procedimiento (nombre, cuerpo) VALUES (:nombre, :cuerpo) "
            "ON CONFLICT (nombre) DO UPDATE SET cuerpo = excluded.cuerpo, "
            "cargado_en = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')"
        ),
        {"nombre": nombre, "cuerpo": _leer("procedures", nombre)},
    )


def borrar_procedure(op, nombre: str) -> None:
    op.get_bind().execute(sa.text("DELETE FROM procedimiento WHERE nombre = :nombre"), {"nombre": nombre})


def cargar_trigger(op, nombre: str) -> None:
    op.execute(f"DROP TRIGGER IF EXISTS {nombre}")
    op.execute(_leer("triggers", nombre))


def borrar_trigger(op, nombre: str) -> None:
    op.execute(f"DROP TRIGGER IF EXISTS {nombre}")


def cargar_vista(op, nombre: str) -> None:
    op.execute(f"DROP VIEW IF EXISTS {nombre}")
    op.execute(_leer("views", nombre))
