#!/usr/bin/env bash
# Ejecuta la prueba de carga con JMeter en Docker contra el perfil pruebas del compose.
#
# Uso: pruebas/carga/ejecutar.sh
#
# Variables opcionales:
#   HILOS            usuarios de lectura (por defecto 20)
#   HILOS_ESCRITURA  usuarios que crean, reservan y confirman (por defecto 5)
#   RAMPA            segundos hasta llegar a todos los usuarios (por defecto 10)
#   DURACION         segundos de prueba (por defecto 60)
#   RED              red de Docker del compose (por defecto alquiler-vehiculos_default)
#
# El reporte HTML queda en pruebas/carga/reporte/html/index.html.
# Termina con error si alguna request falló.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$DIR/reporte"
mkdir -p "$DIR/reporte"

docker run --rm --network "${RED:-alquiler-vehiculos_default}" --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e JVM_ARGS="-Djava.util.prefs.userRoot=/tmp" \
  -v "$DIR:/carga" -w /carga \
  alpine/jmeter:5.6.3 -n -t alquiler.jmx \
  -Jhilos="${HILOS:-20}" -JhilosEscritura="${HILOS_ESCRITURA:-5}" \
  -Jrampa="${RAMPA:-10}" -Jduracion="${DURACION:-60}" \
  -l reporte/resultados.jtl -j reporte/jmeter.log -e -o reporte/html

fallas="$(grep -c ',false,' "$DIR/reporte/resultados.jtl" || true)"
echo "Requests fallidas: $fallas"
[[ "$fallas" -eq 0 ]]
