#!/bin/sh
# Datos iniciales: si el volumen /data todavia no tiene la base, se copia la
# semilla (agencia.db del repo, montada de solo lectura en /seed). "cp -n" no
# pisa una base existente, asi que los datos sobreviven a reinicios y rebuilds.
set -eu
if [ -f /seed/agencia.db ] && [ ! -f /data/agencia.db ]; then
  cp -n /seed/agencia.db /data/agencia.db
fi
exec java -jar /app/app.jar
