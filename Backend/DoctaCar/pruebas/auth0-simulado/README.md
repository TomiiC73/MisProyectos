# Auth0 simulado

Servicio mínimo que imita a Auth0 para correr las pruebas sin un tenant real ni secretos:
Postman, Newman, JMeter y el job `e2e` de CI.

En producción y en la demo la API valida tokens de **Auth0 real** ([ADR-0004](../../documentacion/5-decisiones/0004-seguridad.md)).
Este servicio no se usa fuera de las pruebas.

## Qué hace

| Endpoint | Respuesta |
|---|---|
| `GET /.well-known/jwks.json` | Clave pública RSA (JWKS), igual que Auth0. |
| `POST /oauth/token` | Token JWT RS256 con `client_credentials`. Acepta JSON o formulario. |
| `GET /health` | `{"status":"ok"}`. Lo usa el healthcheck del contenedor. |

- Genera una clave RSA de 2048 bits al arrancar. Si el contenedor se reinicia, cambia la clave
  y la API vuelve a descargar el JWKS (el `kid` es otro).
- Usa solo la biblioteca estándar de Python: no instala dependencias.
- Valida `client_id`, `client_secret` y que `audience` sea el configurado. Responde los mismos
  errores que Auth0: `401 access_denied` (credenciales) y `403 access_denied` (audience).

Token emitido:

| Claim | Valor |
|---|---|
| `iss` | `ISSUER` |
| `sub` | `<client_id>@clients` |
| `aud` | El `audience` pedido |
| `exp` | Una hora |
| `scope` | Scopes del cliente, separados por espacio |

## Clientes

Los mismos dos clientes M2M que en Auth0. Los secretos son de ejemplo y se pueden cambiar por
variables de entorno.

| Cliente | `client_id` | `client_secret` | Scopes |
|---|---|---|---|
| Integrador | `integrador` | `secreto-integrador` | Los cinco |
| Consulta | `consulta` | `secreto-consulta` | `read:vehiculos` |

## Variables de entorno

| Variable | Valor por defecto |
|---|---|
| `PUERTO` | `8090` |
| `ISSUER` | `http://localhost:8090/` |
| `AUDIENCE` | `https://api.alquiler-vehiculos.utn` |
| `DURACION_TOKEN` | `3600` |
| `INTEGRADOR_CLIENT_ID`, `INTEGRADOR_CLIENT_SECRET` | `integrador`, `secreto-integrador` |
| `CONSULTA_CLIENT_ID`, `CONSULTA_CLIENT_SECRET` | `consulta`, `secreto-consulta` |

## Uso con Docker Compose

Se levanta con el profile `pruebas`. La API tiene que confiar en sus tokens, así que en `.env`:

```bash
AUTH0_JWKS_URL=http://auth0-simulado:8090/.well-known/jwks.json
AUTH0_ISSUER=http://localhost:8090/
```

```bash
docker compose --profile pruebas up -d --build --wait
```

El issuer es `http://localhost:8090/` aunque la API descargue el JWKS desde
`auth0-simulado:8090`: el issuer es solo un texto que se compara, no una dirección a la que la
API se conecte.

Pedir un token:

```bash
curl -s http://localhost:8090/oauth/token \
  -H 'Content-Type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"integrador","client_secret":"secreto-integrador","audience":"https://api.alquiler-vehiculos.utn"}'
```
