#!/usr/bin/env bash
# Instala o actualiza las demos en la VM.
#   bash instalar.sh midominio.duckdns.org
# Si no está dentro del repositorio, baja solo las carpetas necesarias en ~/demos.
set -euo pipefail

REPO=https://github.com/TomiiC73/MisProyectos.git
CARPETAS=(
  "Despliegue"
  "Backend/BonVino"
  "Backend/DoctaCar"
  "Backend/Agencias/frontend"
  "Ciberseguridad/HackerTech - UTNFRC/banco_app"
)

fallar() { echo "Error: $*" >&2; exit 1; }

docker compose version >/dev/null 2>&1 || fallar "falta Docker con el plugin compose (ver README.md)."
docker info >/dev/null 2>&1 || fallar "tu usuario no puede usar Docker. Ejecutá: sudo usermod -aG docker \$USER, y volvé a entrar."

AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ ! -f "$AQUI/docker-compose.yml" ]; then
  DESTINO="$HOME/demos"
  if [ ! -d "$DESTINO/.git" ]; then
    git clone --depth 1 --filter=blob:none --sparse "$REPO" "$DESTINO"
    git -C "$DESTINO" sparse-checkout set "${CARPETAS[@]}"
  fi
  exec bash "$DESTINO/Despliegue/instalar.sh" "$@"
fi
cd "$AQUI"

if [ ! -f .env ]; then
  DOMINIO="${1:-}"
  [[ "$DOMINIO" =~ ^[a-z0-9.-]+$ ]] || fallar "indicá el dominio en minúsculas y sin https://. Ejemplo: bash instalar.sh midominio.duckdns.org"
  clave() { openssl rand -hex "$1"; }
  (umask 077 && cat > .env <<FIN
DOMINIO=$DOMINIO
PORTAFOLIO=https://tomas.carrio.workers.dev
DOCTACAR_API_KEY=$(clave 32)
DOCTACAR_JWT_SECRET=$(clave 32)
DOCTACAR_RABBITMQ_PASSWORD=$(clave 16)
DOCTACAR_OPERADOR_EMAIL=operador@doctacar.example
DOCTACAR_OPERADOR_PASSWORD=$(clave 12)
FIN
  )
  echo "Claves generadas en $AQUI/.env"
elif [ -n "${1:-}" ] && ! grep -qx "DOMINIO=$1" .env; then
  fallar "ya hay un .env con otro dominio. Cambialo ahí y volvé a ejecutar sin argumentos."
fi

# De a una imagen por vez: compilar todo junto puede dejar sin memoria a una VM chica.
export COMPOSE_PARALLEL_LIMIT=1
docker compose build
# Recrear también aplica los cambios de Caddyfile y de los .conf al actualizar.
docker compose up -d --wait --force-recreate

# Reinicio de los datos de prueba, todos los días a las 7:00 UTC (4:00 en Argentina).
if command -v crontab >/dev/null; then
  { crontab -l 2>/dev/null | grep -vF "$AQUI/reiniciar.sh" || true
    echo "0 7 * * * bash \"$AQUI/reiniciar.sh\" > \"$AQUI/reinicio.log\" 2>&1"; } | crontab -
else
  echo "Aviso: no hay cron, los datos de prueba no se van a reiniciar solos (sudo apt install cron)."
fi

DOMINIO="$(sed -n 's/^DOMINIO=//p' .env)"
echo
echo "Listo:"
for demo in bonvino hackerbank doctacar agencias; do echo "  https://$demo.$DOMINIO"; done
echo "La cuenta de operador de doctaCar está en $AQUI/.env"
