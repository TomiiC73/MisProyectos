#!/usr/bin/env bash
# Equivalente de dev-up.ps1 para Git Bash / Linux / macOS.
#   ./dev-up.sh                 # todo salvo el HackerBank vulnerable
#   ./dev-up.sh --vulnerable    # suma el HackerBank vulnerable (solo 127.0.0.1)
set -euo pipefail
cd "$(dirname "$0")/../.."
docker info >/dev/null 2>&1 || { echo "Docker no esta corriendo." >&2; exit 1; }

up() { # nombre carpeta [archivo-compose]
  echo "== $1"
  if [ -n "${3:-}" ]; then (cd "$2" && docker compose -f "$3" up -d --build)
  else (cd "$2" && docker compose up -d --build); fi
}

up portafolio       "portfolio-web"
up agencias         "Agencias"
up bonvino          "BonVino"
up hackerbank-fido2 "HackerTech - UTNFRC" docker-compose.local.yml
up n8n-aeropuertos  "Proyectos n8n/aeropuertos-cierre-rampa-n8n"
up n8n-trivia       "Proyectos n8n/trivia-telegram-n8n"
if [ "${1:-}" = "--vulnerable" ]; then
  up hackerbank-vulnerable "Banco (Seguridad)" docker-compose.local.yml
else
  echo "-- hackerbank-vulnerable omitido (vulnerable a proposito; usa --vulnerable)"
fi
cat <<'URLS'

portafolio        http://localhost:4000
agencias          http://localhost:8086
bonvino           http://localhost:3000
hackerbank-fido2  http://localhost:5000
n8n-aeropuertos   http://localhost:5680
n8n-trivia        http://localhost:5681
URLS
