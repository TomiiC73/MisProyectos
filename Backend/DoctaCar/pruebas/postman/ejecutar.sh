#!/usr/bin/env bash
# Ejecuta la colección de Postman con Newman en Docker contra la API levantada.
#
# Uso: pruebas/postman/ejecutar.sh
#
# Variables opcionales:
#   ENTORNO    local-simulado (por defecto) o local-auth0
#   BASE_URL   URL de la API (por defecto la del entorno: http://localhost:8000)
#   TOKEN_URL  URL para pedir el token (solo con local-simulado)
#   API_KEY    valor del header x-api-key (por defecto el del entorno)
#
# Con local-auth0 hay que completar antes clientId, clientSecret, clientIdConsulta,
# clientSecretConsulta y auth0Domain en local-auth0.postman_environment.json (sin subirlos).
# El reporte JUnit y JSON queda en pruebas/postman/reporte/.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
ENTORNO="${ENTORNO:-local-simulado}"
mkdir -p "$DIR/reporte"

extra=()
[[ -n "${BASE_URL:-}" ]] && extra+=(--env-var "baseUrl=$BASE_URL")
[[ -n "${TOKEN_URL:-}" ]] && extra+=(--env-var "tokenUrl=$TOKEN_URL")
[[ -n "${API_KEY:-}" ]] && extra+=(--env-var "apiKey=$API_KEY")

# --network host: Newman llega a la API en localhost como desde la máquina.
docker run --rm --network host --user "$(id -u):$(id -g)" \
  -v "$DIR:/etc/newman" \
  postman/newman:6-alpine run alquiler.postman_collection.json \
  --environment "$ENTORNO.postman_environment.json" \
  "${extra[@]}" \
  --reporters cli,junit,json \
  --reporter-junit-export reporte/newman.xml \
  --reporter-json-export reporte/newman.json
