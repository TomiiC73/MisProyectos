#!/bin/sh
# Aplica las migraciones, carga los datos iniciales si SEED=true y arranca la API.
set -e
mkdir -p "$(dirname "${DATABASE_PATH:-/data/alquiler.db}")"
alembic upgrade head
if [ "${SEED:-true}" = "true" ]; then
  python -m scripts.seed
fi
python -m scripts.operador
exec uvicorn src.main:app --host 0.0.0.0 --port 8000 --no-access-log
