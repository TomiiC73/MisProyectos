# TPI IAEW 2026: Alquiler de vehículos urbanos

Integración de Aplicaciones en Entornos Web, UTN Facultad Regional Córdoba.
Dominio 7: Alquiler de vehículos urbanos. El sistema se llama **doctaCar**.

- Repositorio: <https://github.com/Shadow987654/TPI-IAEW>
- [Enunciado del TPI](https://utn-frc-iaew.github.io/iaew-2026-ecommerce-api/tpi/)
- [Detalle de los dominios](https://utn-frc-iaew.github.io/iaew-2026-ecommerce-api/tpi/detalle-dominios.html)

## Integrantes

| Integrante | Legajo |
|---|---|
| Bailey, Julián Eduardo | 96032 |
| Carrió, Tomás Ezequiel | 94763 |
| Noto, Claudia Carina | 95215 |
| Castro Monzón, Martín Horacio | 91429 |
| Nass, David Franco | 88534 |

## Checklist de la entrega

| Requisito | Dónde está |
|---|---|
| CRUD de dos entidades | Vehículos y reservas: [contrato](contrato/openapi.yaml) |
| Transacción de varios pasos | `POST /api/v1/reservas/{id}/confirmacion` |
| OAuth 2.0, JWT y scopes | [ADR-0004](documentacion/5-decisiones/0004-seguridad.md), [guía de Auth0](documentacion/7-configurar-auth0.md) |
| Endpoint con `x-api-key` | `GET /api/v1/flota/resumen` |
| Productor, broker y consumidor | RabbitMQ: [ADR-0005](documentacion/5-decisiones/0005-broker.md) |
| Integración adicional | WebSocket `/ws/disponibilidad` |
| Docker y migraciones | `docker-compose.yml`, `api/alembic` |
| Logs JSON y correlation ID | [Observabilidad](documentacion/8-observabilidad.md) |
| Dashboard p95, throughput y errores | Grafana: [Observabilidad](documentacion/8-observabilidad.md) |
| Colección de Postman | [pruebas/postman](pruebas/postman) |
| Prueba de carga con reporte | [Pruebas](documentacion/9-pruebas.md) |
| CI (optativo) | [.github/workflows/ci.yml](.github/workflows/ci.yml) |

## Problema y alcance

Una empresa alquila autos en varias sucursales y necesita evitar que el mismo auto quede reservado
dos veces para fechas que se superponen. Cualquier persona ve los autos disponibles, se registra y
reserva. La confirmación valida la disponibilidad, bloquea el auto, verifica al cliente y genera el
contrato. Después se publica un evento para notificarlo, y un WebSocket muestra los cambios en vivo.

El detalle está en [documentacion/1-problema-y-alcance.md](documentacion/1-problema-y-alcance.md).

## Arquitectura

![C4 Contenedores](documentacion/diagramas/c4-2-contenedores.png)

| Parte | Tecnología |
|---|---|
| API REST y WebSocket | Python con FastAPI |
| Worker | Python |
| Panel web | React y nginx |
| Base de datos | SQLite |
| Broker | RabbitMQ |
| Autenticación | Auth0 para sistemas; cuentas propias para personas |
| Observabilidad | Prometheus, Grafana y Jaeger |

Más detalle en [documentacion/4-arquitectura.md](documentacion/4-arquitectura.md).

## Requisitos previos

- Docker Desktop con Docker Compose 2.23 o superior.
- Puertos libres: 3000, 3001, 5672, 8000, 8080, 8081, 9090, 15672 y 16686. Se pueden cambiar en `.env`.
- Para desarrollar: [uv](https://docs.astral.sh/uv/) con Python 3.13 y Node 22.

## Cómo levantar el proyecto

```bash
git clone https://github.com/Shadow987654/TPI-IAEW.git
```

```bash
cd TPI-IAEW && cp .env.example .env
```

Completar en `.env` estas variables. `AUTH_JWT_SECRET` se genera con `openssl rand -hex 32`.

| Variable | Para qué |
|---|---|
| `AUTH_JWT_SECRET` | Firma las sesiones del panel. Obligatoria. |
| `OPERADOR_EMAIL`, `OPERADOR_PASSWORD` | Cuenta de operador inicial. |
| `AUTH0_DOMAIN` | Tenant de Auth0. |

```bash
docker compose up -d --build --wait
```

| Servicio | Dirección |
|---|---|
| Panel web | <http://localhost:3001> |
| API | <http://localhost:8000/health> |
| Swagger UI | <http://localhost:8080> |
| Visor de SQLite | <http://localhost:8081> |
| RabbitMQ | <http://localhost:15672> |
| Grafana | <http://localhost:3000> |
| Prometheus | <http://localhost:9090> |
| Jaeger | <http://localhost:16686> |

Para apagar:

```bash
docker compose down
```

Para apagar y borrar los datos:

```bash
docker compose down -v
```

## Variables de entorno

[.env.example](.env.example) tiene todas las variables comentadas. `.env` no se sube al repositorio.

| Variable | Uso |
|---|---|
| `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` | Tenant y audience de la API. |
| `AUTH0_SPA_CLIENT_ID` | Aplicación de Auth0 para el ingreso al panel. La usa el backend. |
| `AUTH0_JWKS_URL`, `AUTH0_ISSUER` | Vacías con Auth0 real. Se completan para el Auth0 simulado. |
| `AUTH_JWT_SECRET` | Secreto de las sesiones del panel. |
| `COOKIE_SEGURA` | `true` con HTTPS; `false` en local. |
| `OPERADOR_EMAIL`, `OPERADOR_PASSWORD` | Operador que se crea al arrancar. |
| `API_KEY` | Clave de `GET /api/v1/flota/resumen`. |
| `RABBITMQ_USER`, `RABBITMQ_PASSWORD` | Usuario del broker. |
| `SEED`, `LOG_LEVEL` | Datos iniciales y nivel de logs. |
| `GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD` | Administrador de Grafana. |
| `*_PORT` | Puertos publicados. |

## Datos iniciales

Con `SEED=true`, la API aplica las migraciones y carga 4 clientes, 50 vehículos y 4 reservas al
arrancar. Se puede repetir sin duplicar datos. Para empezar de cero: `docker compose down -v`.

## Configuración de Auth0

La [guía de Auth0](documentacion/7-configurar-auth0.md) explica cómo crear la API, el audience, el
issuer, los scopes y los clientes Machine to Machine.

| Elemento | Valor |
|---|---|
| Audience | `https://api.alquiler-vehiculos.utn` |
| Issuer | `https://<tenant>.us.auth0.com/` |
| Scopes | `read:vehiculos`, `write:vehiculos`, `read:reservas`, `write:reservas`, `confirm:reservas` |

### Obtener un token

```bash
curl -s https://<tenant>.us.auth0.com/oauth/token -H 'content-type: application/json' -d '{"grant_type":"client_credentials","client_id":"CLIENT_ID","client_secret":"CLIENT_SECRET","audience":"https://api.alquiler-vehiculos.utn"}'
```

### Probar un endpoint protegido

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/v1/reservas
```

Sin token responde `401`, y sin el scope, `403`.

### Probar la API key

```bash
curl -H "x-api-key: $API_KEY" http://localhost:8000/api/v1/flota/resumen
```

## Cuentas del panel

Quien se registra en <http://localhost:3001/ingresar> es `CLIENTE` y solo ve lo suyo. El registro no pide la licencia: se carga antes del primer alquiler. La cuenta
`OPERADOR` sale de `.env` y administra todo. Los tokens van en cookies `HttpOnly`, y el navegador no
recibe claves. Ver [ADR-0008](documentacion/5-decisiones/0008-cuentas-del-panel.md).

## Cómo ejecutar las pruebas

```bash
cd api && uv run pytest -q
```

```bash
pruebas/postman/ejecutar.sh
```

```bash
pruebas/carga/ejecutar.sh
```

Newman y JMeter usan el Auth0 simulado. La [guía de pruebas](documentacion/9-pruebas.md) explica cómo
levantarlo y muestra los resultados.

## Evidencias

| Evidencia | Dónde está |
|---|---|
| Reporte de Newman (JUnit y salida de consola) | [documentacion/reportes/postman](documentacion/reportes/postman) |
| Reporte HTML de la prueba de carga (JMeter) | [documentacion/reportes/carga/html/index.html](documentacion/reportes/carga/html/index.html) |
| Capturas del panel, Grafana, Jaeger, RabbitMQ y Swagger | [documentacion/capturas](documentacion/capturas) |
| Diagramas C4 y UML | [documentacion/diagramas](documentacion/diagramas) |

| Captura | Muestra |
|---|---|
| [01](documentacion/capturas/01-inicio-catalogo.png), [02](documentacion/capturas/02-ingreso.png) | Catálogo público e ingreso |
| [03](documentacion/capturas/03-reserva-detalle.png), [04](documentacion/capturas/04-reserva-pregunta.png), [05](documentacion/capturas/05-reserva-confirmada.png), [06](documentacion/capturas/06-contrato.png) | Reserva de punta a punta: detalle, confirmación, resultado y contrato con el cliente notificado |
| [07](documentacion/capturas/07-disponibilidad-tiempo-real.png) | Evento de la reserva en vivo por WebSocket |
| [08](documentacion/capturas/08-aviso-antes-de-reservar.png), [09](documentacion/capturas/09-mi-cuenta.png), [10](documentacion/capturas/10-menu-perfil.png) | Aviso de licencia antes de reservar, Mi cuenta y menú de perfil |
| [11](documentacion/capturas/11-operador-reservas.png), [12](documentacion/capturas/12-rechazo-no-disponible.png), [13](documentacion/capturas/13-rechazo-licencia.png) | Reservas del operador y los rechazos por superposición y por licencia |
| [14](documentacion/capturas/14-vehiculos.png), [15](documentacion/capturas/15-disponibilidad-flota.png) | Vehículos y flota |
| [16](documentacion/capturas/16-grafana-dashboard.png), [17](documentacion/capturas/17-jaeger-traza.png) | Grafana con carga y una traza de la API al worker |
| [18](documentacion/capturas/18-rabbitmq-cola.png), [19](documentacion/capturas/19-swagger.png) | Cola `notificaciones` en RabbitMQ y contrato en Swagger |

## Flujo asincrónico

1. Entrá como cliente o usá la API, y confirmá una reserva.
2. La API publica `reserva.confirmada` en RabbitMQ.
3. El worker la consume y marca la reserva como notificada.

El efecto se ve en el campo **Cliente notificado** del contrato, en la consola de RabbitMQ y en
`docker compose logs worker`.

## Integración adicional: WebSocket

Entrá como operador a <http://localhost:3001/disponibilidad> y confirmá o cancelá una reserva en otra
pestaña. El evento aparece en vivo en **Eventos en tiempo real**.

Elegimos WebSocket porque varias sucursales necesitan enterarse al instante de que un auto se ocupó
(ver [arquitectura](documentacion/4-arquitectura.md#por-qué-elegimos-websocket)).

## Observabilidad

Cada pedido genera logs JSON con `X-Correlation-ID`. Grafana muestra latencia p95, throughput y tasa
de errores, y Jaeger el recorrido entre servicios. Ver [la guía](documentacion/8-observabilidad.md).

```bash
curl -i -H 'X-Correlation-ID: demo-123' http://localhost:8000/health
```

```bash
docker compose logs api | grep demo-123
```

## Endpoints principales

El contrato completo está en [contrato/openapi.yaml](contrato/openapi.yaml).

| Método y ruta | Acceso | Qué hace |
|---|---|---|
| `GET /api/v1/catalogo` | Público | Vehículos disponibles. |
| `POST /api/v1/auth/registro` | Público | Crea una cuenta de cliente. |
| `POST /api/v1/auth/ingreso` | Público | Inicia sesión. |
| `GET, POST /api/v1/vehiculos` | `read:` y `write:vehiculos` | Lista y crea vehículos. |
| `GET, PUT, DELETE /api/v1/vehiculos/{id}` | `read:` y `write:vehiculos` | Consulta, modifica y da de baja. |
| `GET, POST /api/v1/reservas` | `read:` y `write:reservas` | Lista y crea reservas. |
| `GET, PUT, DELETE /api/v1/reservas/{id}` | `read:` y `write:reservas` | Consulta, modifica y cancela. |
| `POST /api/v1/reservas/{id}/confirmacion` | `confirm:reservas` | Confirma y genera el contrato. |
| `GET /api/v1/contratos` | `read:reservas` | Lista contratos. |
| `GET /api/v1/contratos/{id}` | `read:reservas` | Consulta un contrato. |
| `GET /api/v1/flota/resumen` | `x-api-key` | Resumen de la flota. |
| `WS /ws/disponibilidad` | `read:vehiculos` | Eventos en vivo. |

Los listados aceptan `pagina` y `tamanio` (hasta 100), y el catálogo y los vehículos también `orden`.
El backend calcula filtros y totales, e informa estos últimos en los headers `X-Total-Count` y
`X-Total-Paginas`.

```bash
curl -i -H "Authorization: Bearer $TOKEN" 'http://localhost:8000/api/v1/vehiculos?texto=cronos&orden=precio-asc&pagina=1&tamanio=10'
```

Ejemplo: crear y confirmar una reserva.

```bash
curl -X POST http://localhost:8000/api/v1/reservas -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"vehiculoId":5,"clienteDni":"30111222","inicio":"2030-01-01T13:00:00Z","fin":"2030-01-04T13:00:00Z"}'
```

```bash
curl -X POST http://localhost:8000/api/v1/reservas/5/confirmacion -H "Authorization: Bearer $TOKEN"
```

## Decisiones técnicas

| ADR | Decisión |
|---|---|
| [0001](documentacion/5-decisiones/0001-rest-o-grpc.md) | REST en lugar de gRPC. |
| [0002](documentacion/5-decisiones/0002-estilo-de-api.md) | Contrato primero, rutas en plural y errores RFC 9457. |
| [0003](documentacion/5-decisiones/0003-base-de-datos.md) | SQLite. |
| [0004](documentacion/5-decisiones/0004-seguridad.md) | Auth0, `client_credentials`, JWT y cinco scopes. |
| [0005](documentacion/5-decisiones/0005-broker.md) | RabbitMQ para `reserva.confirmada`. |
| [0006](documentacion/5-decisiones/0006-capas-y-procedures.md) | Capas y procedures en SQL. |
| [0007](documentacion/5-decisiones/0007-observabilidad.md) | Logs JSON, Prometheus, Grafana y Jaeger. |
| [0008](documentacion/5-decisiones/0008-cuentas-del-panel.md) | Cuentas propias con cookies HttpOnly. |

## Limitaciones y mejoras futuras

- SQLite admite un escritor a la vez. Con más volumen conviene PostgreSQL.
- No hay envío real de emails: la notificación es simulada, y faltan la verificación del email y
  recuperar la contraseña.
- La verificación del cliente es simulada.
- La API publica el evento después de confirmar; si RabbitMQ falla, el evento se pierde y se cuenta en
  una métrica (ADR-0005). Un outbox lo resolvería.
- Pasajeros y baúl dependen de la categoría, no de cada vehículo.
- En producción hacen falta HTTPS, `COOKIE_SEGURA=true` y no exponer el puerto de la API.

## Estructura del repositorio

```text
.
├── api/               API, worker, migraciones y tests
├── web/               Panel web y nginx
├── contrato/          Contrato OpenAPI
├── documentacion/     Guías, ADRs y diagramas
├── observabilidad/    Prometheus y Grafana
├── pruebas/           Postman, JMeter y Auth0 simulado
└── docker-compose.yml
```

## Release

| | |
|---|---|
| Entrega 1 | Tag `v1.0.0`, commit `63a92a46d0da60b156e139a472386f3c735c0200` |
| Entrega 2 | Tag `v2.0.0`, commit `223b0bd0afc2524da4e8ab90b3a5e755391873f2` |
