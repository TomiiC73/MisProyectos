#!/bin/sh
# Arranque de n8n para la demo local (imagen oficial, sin build propio):
#  1) importa el workflow exportado (saneado: sin API keys) en la base local;
#  2) levanta n8n;
#  3) crea el usuario dueño con los datos de .env.docker, para no tener que
#     pasar por el formulario de alta la primera vez.
# No se incluye ninguna credencial: Telegram/Trello/SMTP se cargan a mano en la UI.
set -eu

# Si no hay .env.docker, el dueño se crea con un password aleatorio (se imprime
# una sola vez en los logs: docker logs n8n-aeropuertos).
OWNER_EMAIL="${OWNER_EMAIL:-demo@localhost.local}"
if [ -z "${OWNER_PASSWORD:-}" ]; then
  OWNER_PASSWORD="$(node -e "process.stdout.write('Demo-'+require('crypto').randomBytes(6).toString('hex')+'A1')")"
  echo "Password del dueño generado (copialo ahora): ${OWNER_PASSWORD}"
fi

WF_SRC=/import/workflow.json
WF_TMP=/tmp/workflow.sanitized.json

node /scripts/sanitize-workflow.js "$WF_SRC" "$WF_TMP"

# Importar solo la primera vez (marca en el volumen): evita duplicar el
# workflow en cada reinicio. El CLI de n8n mezcla logs en stdout, por eso no se
# consulta "list:workflow".
MARK=/home/node/.n8n/.workflow-imported
if [ ! -f "$MARK" ]; then
  n8n import:workflow --input="$WF_TMP"
  touch "$MARK"
else
  echo "El workflow ya estaba importado, no se repite."
fi

n8n start &
N8N_PID=$!

# Esperar a que n8n responda y crear el dueño solo si todavia no existe
# (el formulario de alta aparece mientras showSetupOnFirstLoad sea true).
(
  for i in $(seq 1 60); do
    if wget -q -O - "http://localhost:5678/rest/settings" 2>/dev/null | grep -q '"showSetupOnFirstLoad":true'; then
      if wget -q -O /dev/null --header='Content-Type: application/json'         --post-data="{\"email\":\"${OWNER_EMAIL}\",\"firstName\":\"Demo\",\"lastName\":\"Local\",\"password\":\"${OWNER_PASSWORD}\"}"         "http://localhost:5678/rest/owner/setup"; then
        echo "Usuario dueño de la demo creado (${OWNER_EMAIL})."
        exit 0
      fi
    elif wget -q -O /dev/null "http://localhost:5678/rest/settings" 2>/dev/null; then
      echo "El dueño ya estaba configurado."
      exit 0
    fi
    sleep 3
  done
  echo "No se pudo crear el dueño automaticamente: usa el formulario de alta."
) &

wait "$N8N_PID"
