#!/bin/sh
# Datos iniciales: copia la base de ejemplo (vinos.db, montada de solo lectura
# en /seed) al volumen la primera vez. "cp -n" no pisa una base existente.
set -eu
if [ -f /seed/vinos.db ] && [ ! -f /data/vinos.db ]; then
  cp -n /seed/vinos.db /data/vinos.db
fi
exec java -jar /app/app.jar
