# ADR 0004 — Seguridad con Auth0, OAuth 2.0 y JWT

- Estado: aceptada
- Fecha: 25/09/2026

## Contexto

La API tiene que:

- Aceptar tokens de un servidor de autorización externo, con API, audience, issuer, scopes y
  un cliente Machine to Machine.
- Recibir el token obtenido con `client_credentials` en el header `Authorization: Bearer`.
- Validar firma, issuer, audience, expiración y scopes.
- Tener un endpoint con `x-api-key`, para comparar ese esquema con OAuth 2.0.
- Funcionar sin secretos guardados en el repositorio.

## Decisión

Usamos Auth0 como servidor de autorización: tiene plan gratuito, se configura desde la web y no
suma un contenedor. La API no emite tokens para los sistemas, solo los valida. Las personas del panel usan cuentas
propias ([ADR-0008](0008-cuentas-del-panel.md)).

### Configuración en Auth0

| Elemento | Valor |
|---|---|
| API | Alquiler de Vehículos API |
| Audience | `https://api.alquiler-vehiculos.utn` |
| Issuer | `https://<tenant>.us.auth0.com/` |
| Algoritmo de firma | RS256 |
| Duración del token | 1 hora |
| Cliente M2M "Integrador" | Tiene los cinco scopes. Es el que usamos en Postman. |
| Cliente M2M "Consulta" | Tiene solo `read:vehiculos`. Sirve para mostrar un `403`. |

### Scopes

| Scope | Permite |
|---|---|
| `read:vehiculos` | Consultar vehículos y ver la disponibilidad en vivo |
| `write:vehiculos` | Crear, modificar y dar de baja vehículos |
| `read:reservas` | Consultar reservas y contratos |
| `write:reservas` | Crear, modificar y cancelar reservas |
| `confirm:reservas` | Confirmar reservas |

Agregamos `write:reservas` porque ninguno de los otros cuatro scopes sirve para crear
una reserva. Usar `confirm:reservas` para eso mezclaría dos permisos distintos: pedir un auto y
confirmarlo.

### Cómo se obtiene y se usa el token

1. El cliente hace `POST https://<tenant>.us.auth0.com/oauth/token` con `grant_type`,
   `client_id`, `client_secret` y `audience`.
2. Auth0 devuelve un `access_token` (JWT).
3. El cliente llama a la API con el header `Authorization: Bearer <token>`.

### Qué valida la API

| Control | Si falla |
|---|---|
| El header `Authorization` está presente | 401 |
| La firma es válida (con la clave pública que publica Auth0) | 401 |
| El issuer es nuestro tenant de Auth0 | 401 |
| El audience es el de nuestra API | 401 |
| El token no expiró | 401 |
| El token tiene el scope que requiere el endpoint | 403 |

### API key

Solo `GET /api/v1/flota/resumen` usa el header `x-api-key`. El valor se configura en la
variable de entorno `API_KEY`.

| | OAuth 2.0 con JWT | API key |
|---|---|---|
| Identifica quién llama | Sí | No |
| Expira sola | Sí, en una hora | No |
| Permisos por endpoint | Sí, con scopes | No |
| Complejidad | Mayor | Mínima |

### WebSocket

Un integrador envía el token como parámetro de la URL (`?token=...`), porque el navegador no permite
enviar headers al abrir un WebSocket. El panel usa su cookie de sesión.

### Secretos

- `.env` no se sube al repositorio. Solo se sube `.env.example`, con valores de ejemplo.
- El `client_secret` y la API key no se escriben en los logs.

## Consecuencias

- La API no guarda credenciales de los sistemas: solo valida sus tokens.
- Con dos clientes M2M podemos mostrar en la demo un `200` y un `403` con el mismo endpoint.
- Para pedir un token hace falta conexión a internet.
- Un token robado sirve hasta que expira. Por eso dura una hora.

## Alternativas descartadas

### Keycloak en un contenedor propio

Cumple lo mismo que Auth0, pero suma un contenedor más a Docker Compose y hay que configurar y
mantener a mano el realm, los clientes y los scopes.

### Generar los tokens desde nuestra API

La API tiene que validar tokens emitidos por un servidor externo, no emitirlos ella misma.
Además tendríamos que guardar credenciales y manejar las claves de firma.
