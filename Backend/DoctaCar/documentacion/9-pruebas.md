# Pruebas

| Prueba | Comando | Qué cubre |
|---|---|---|
| Unitarias e integración | `cd api && uv run pytest` | Reglas, seguridad, cuentas, worker y WebSocket. |
| Lint de la API | `cd api && uv run ruff check .` | Estilo y errores comunes. |
| Panel | `cd web && npm run lint && npm run build` | Lint, tipos y compilación. |
| API de punta a punta | `pruebas/postman/ejecutar.sh` | 63 pedidos y 291 aserciones. |
| Carga | `pruebas/carga/ejecutar.sh` | Lectura y escritura concurrentes. |

Newman y JMeter necesitan el Auth0 simulado, porque piden su propio token:

```bash
AUTH0_JWKS_URL=http://auth0-simulado:8090/.well-known/jwks.json \
AUTH0_ISSUER=http://localhost:8090/ \
docker compose --profile pruebas up -d --build --wait
```

Con Auth0 real, Newman se ejecuta con `ENTORNO=local-auth0` después de completar sus credenciales
en `local-auth0.postman_environment.json`, sin subirlas.

## Prueba de carga

El plan `pruebas/carga/alquiler.jmx` pide un token y corre dos grupos:

| Grupo | Usuarios | Flujo |
|---|---|---|
| Lectura | 20 | Lista vehículos, consulta uno y lista reservas. |
| Escritura | 5 | Crea un vehículo, lo reserva y confirma la reserva. |

Se puede ajustar con `HILOS`, `HILOS_ESCRITURA`, `RAMPA` y `DURACION`. El reporte HTML queda en
`pruebas/carga/reporte/html/index.html`; el de la entrega está en
[reportes/carga/html/index.html](reportes/carga/html/index.html).

### Resultados de la entrega

Corrida del 16/11/2026: 60 segundos, Docker Desktop en macOS y 5232 pedidos, sin errores. Es la del
[reporte adjunto](reportes/carga/html/index.html).

| Pedido | Cantidad | Errores | p95 (ms) | Pedidos por segundo |
|---|---|---|---|---|
| GET vehículo | 955 | 0 | 31 | 15,9 |
| GET vehículos | 961 | 0 | 1538 | 15,8 |
| GET reservas | 955 | 0 | 1754 | 15,8 |
| POST vehículo | 788 | 0 | 562 | 13,1 |
| POST reserva | 786 | 0 | 449 | 13,1 |
| POST confirmación | 786 | 0 | 428 | 13,1 |
| **Total** | **5232** | **0** | **1336** | **85,8** |

Las operaciones de escritura, incluida la confirmación de varios pasos, quedan por debajo de 600 ms de p95.
Los listados suben el p95 total porque durante la corrida se crean unos 800 vehículos (ver abajo).

La colección de Postman, corrida con Newman sobre los datos iniciales, dio 63 pedidos y 291 aserciones
sin fallas: [reportes/postman](reportes/postman).

### Corridas anteriores

Corrida del 30/10/2026: 60 segundos, Docker Desktop en macOS y 3815 pedidos, sin errores.

| Pedido | Cantidad | Errores | p95 (ms) | Pedidos por segundo |
|---|---|---|---|---|
| GET vehículo | 699 | 0 | 73 | 11,7 |
| GET vehículos | 710 | 0 | 1989 | 11,7 |
| GET reservas | 699 | 0 | 946 | 11,6 |
| POST vehículo | 570 | 0 | 579 | 9,5 |
| POST reserva | 568 | 0 | 507 | 9,5 |
| POST confirmación | 568 | 0 | 482 | 9,4 |
| **Total** | **3815** | **0** | **1611** | **62,3** |

Una corrida posterior, con cuentas, paginado y filtros, dio 7007 pedidos en 60 segundos, sin errores,
con p95 de 483 ms y 114,4 pedidos por segundo.

### Qué encontró

La primera corrida dio 562 errores `500` en `POST vehiculo` por `database is locked`. Había dos
causas: transacciones que pedían el permiso de escritura a mitad de camino, y lecturas continuas que
no dejaban escribir. Se corrigió con `BEGIN IMMEDIATE` y modo WAL
([ADR-0006](5-decisiones/0006-capas-y-procedures.md)).

`GET vehículos` tiene el p95 más alto porque el plan lo pide sin `pagina` ni `tamanio`, y cada corrida
agrega vehículos. Se vuelve a los datos iniciales con `docker compose down -v`.

## CI

`.github/workflows/ci.yml` corre en cada push y pull request: lint y tests de la API, lint y build del
panel, y después Newman y una carga corta contra Docker Compose con el Auth0 simulado.
