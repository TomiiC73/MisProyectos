#!/bin/sh

# Las variables de entorno ya están disponibles desde docker-compose
# Solo necesitamos procesar el template

# Origen permitido para CORS (antes "*"). Por defecto, el propio panel.
CORS_ORIGIN="${CORS_ORIGIN:-http://localhost}"
export CORS_ORIGIN

# Un puerto menor a 1024 exige root: se fuerza 8080 (el compose publica 80:8080)
if [ "${NGINX_PORT:-8080}" -lt 1024 ]; then
  echo "NGINX_PORT=${NGINX_PORT} requiere root; se usa 8080"
  NGINX_PORT=8080
fi
export NGINX_PORT

# Procesar template de nginx con envsubst
envsubst '$NGINX_PORT $API_UPSTREAM $WEB_UPSTREAM $NOTIFICATIONS_UPSTREAM $CORS_ORIGIN' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

# Verificar que la configuración es válida
nginx -t

# Iniciar nginx
exec nginx -g "daemon off;"