# ADR 0008 — Cuentas propias para las personas del panel

- Estado: aceptada
- Fecha: 30/10/2026

## Contexto

El panel necesita registro público y login propio. El enunciado exige OAuth 2.0 con
`client_credentials` para los clientes de la API, pero no define cómo entran las personas al panel.

## Decisión

Auth0 sigue siendo el servidor de autorización de los **sistemas** (ADR-0004). Las **personas**
usan cuentas propias de la API. Los dos esquemas no se cruzan: `Authorization: Bearer` solo acepta
RS256 de Auth0 y la cookie solo acepta HS256 con su propio issuer y audience.

| Tema | Decisión |
|---|---|
| Contraseñas | Argon2id. Mínimo 10 caracteres, sin claves comunes ni el email. |
| Acceso | JWT de 15 minutos en la cookie `dc_acceso`. |
| Renovación | Token aleatorio de 7 días en `dc_refresco`, guardado como hash SHA-256. Rota en cada uso. |
| Token robado | Reusar un refresh token revoca toda la familia. |
| Cookies | `HttpOnly`, `SameSite=Strict` y `Secure` con HTTPS. |
| CSRF | SameSite más el header `X-CSRF-Protection`. |
| Fuerza bruta | Cinco fallos bloquean la cuenta 15 minutos; nginx limita ingreso y registro por IP. |
| Enumeración | Mismo mensaje y mismo costo si el email existe o no. |
| Navegador | nginx sirve el panel y pasa `/api` y `/ws`: un origen, sin `config.js` ni claves. |
| Encabezados | CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`. |

### Roles

| Rol | Cómo se crea | Alcance |
|---|---|---|
| `CLIENTE` | Registro público | Solo sus reservas y contratos. Lo ajeno responde `404`. |
| `OPERADOR` | `OPERADOR_EMAIL` y `OPERADOR_PASSWORD` al arrancar | Toda la operación. |

Un DNI ya cargado no se puede reclamar por registro: daría acceso a las reservas de esa persona.

El registro no pide la licencia. El cliente carga su vencimiento antes del primer alquiler.

### Ingreso con Auth0

El backend hace Authorization Code con PKCE. El navegador solo recibe redirecciones. Entra quien ya
tiene una cuenta con ese email verificado, porque un cliente necesita DNI y licencia.

## Limitaciones

- No hay envío de emails: falta la verificación del email y recuperar la contraseña.
- El registro revela si un email o DNI no están disponibles (`409`), mitigado con el límite por IP.
- El límite por IP solo aplica por nginx; en producción el puerto de la API no debe quedar expuesto.
- El access token vive 15 minutos: bloquear a un cliente corta la sesión al renovar, no antes.
