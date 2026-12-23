#!/usr/bin/env bash
# Borra lo que cargaron los visitantes y vuelve a los datos de ejemplo. Lo ejecuta cron.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# Las sesiones viejas de doctaCar dejan de valer junto con la base.
sed -i "s/^DOCTACAR_JWT_SECRET=.*/DOCTACAR_JWT_SECRET=$(openssl rand -hex 32)/" .env

docker compose rm --stop --force doctacar-worker doctacar-api
docker volume rm demos_doctacar-db
docker compose restart hackerbank bonvino-api
docker compose up -d --wait
echo "Datos reiniciados: $(date)"
