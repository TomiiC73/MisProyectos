# Panel web doctaCar

Panel de operación del alquiler de autos. React 18, Vite y TypeScript, servido con nginx.

## Pantallas

| Ruta | Qué hace | Scope |
|---|---|---|
| `/` | Inicio: búsqueda por sucursal, fechas y categoría, tarjetas de autos libres y "Tu reserva" (crea y confirma la reserva) | `read:vehiculos`, `write:reservas`, `confirm:reservas` |
| `/vehiculos` | Listado con filtros, alta, edición y baja | `read:vehiculos`, `write:vehiculos` |
| `/reservas` | Listado con filtros, alta, edición, cancelación y confirmación | `read:reservas`, `write:reservas`, `confirm:reservas` |
| `/contratos/:id` | Detalle del contrato | `read:reservas` |
| `/disponibilidad` | Estado de la flota y eventos en vivo por WebSocket | `read:vehiculos` |
| `/sesion` | Claims y scopes del token | |

Los botones se deshabilitan si el token no tiene el scope. Los errores RFC 9457 se muestran con
`title`, `detail`, `type` y el `X-Correlation-ID`.

## Ingreso

- **Cuenta propia**: registro e ingreso con cookies HttpOnly (ADR-0008).
- **Auth0**: el backend hace el flujo con PKCE; entra quien ya tiene cuenta con ese email.

## Configuración

El panel no recibe configuración ni claves. nginx (`docker/nginx.conf`) sirve los archivos y pasa
`/api` y `/ws` a la API, así que el navegador trabaja con un solo origen. En desarrollo hace lo mismo
el proxy de Vite (`vite.config.ts`).

## Docker

```bash
docker compose up -d --build web
```

nginx sirve en el puerto 80, con fallback a `index.html` para las rutas de la SPA y `/salud`
para el healthcheck.

Las imágenes están en `public/imagenes`. La
tipografía Plus Jakarta Sans va incluida con `@fontsource`, sin pedidos a servicios externos.
