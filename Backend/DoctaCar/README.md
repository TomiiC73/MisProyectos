<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: doctaCar" width="100%"/>

# 🚗 doctaCar

**Sistema de alquiler de vehículos urbanos con reservas sin superposición**

Trabajo práctico integrador de **Integración de Aplicaciones en Entornos Web** · UTN FRC · 2026

<img src="../../assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
<img src="../../assets/badges/fastapi-009688-50a159.svg" alt="FastAPI"/>
<img src="../../assets/badges/sqlalchemy-d71f00-f3d386.svg" alt="SQLAlchemy"/>
<img src="../../assets/badges/sqlite-003b57-3f1f88.svg" alt="SQLite"/>
<img src="../../assets/badges/react-20232a-b5a018.svg" alt="React"/>
<img src="../../assets/badges/typescript-3178c6-1e35bc.svg" alt="TypeScript"/>
<img src="../../assets/badges/vite-646cff-4da066.svg" alt="Vite"/>
<img src="../../assets/badges/rabbitmq-ff6600-aedb75.svg" alt="RabbitMQ"/>
<img src="../../assets/badges/auth0-eb5424-7bbb59.svg" alt="Auth0"/>
<img src="../../assets/badges/jwt-000000-dc6a5b.svg" alt="JWT"/>
<img src="../../assets/badges/opentelemetry-425cc7-9f2b83.svg" alt="OpenTelemetry"/>
<img src="../../assets/badges/prometheus-e6522c-e4f006.svg" alt="Prometheus"/>
<img src="../../assets/badges/grafana-f46800-d9c0e5.svg" alt="Grafana"/>
<img src="../../assets/badges/jaeger-1e7f96-c769d3.svg" alt="Jaeger"/>
<img src="../../assets/badges/swagger-4c8c0f-5db89e.svg" alt="Swagger"/>
<img src="../../assets/badges/postman-ff6c37-974243.svg" alt="Postman"/>
<img src="../../assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
<img src="../../assets/badges/docker-compose-2496ed-ff5796.svg" alt="Docker Compose"/>
<img src="../../assets/badges/nginx-009639-83ad8a.svg" alt="Nginx"/>

</div>

## 📖 De qué trata

Una empresa alquila autos en varias sucursales y necesita evitar que **el mismo auto quede reservado dos veces** para fechas que se superponen. Cualquier persona ve los autos disponibles, se registra y reserva; un operador administra la flota y las reservas. Al confirmar, el sistema valida la disponibilidad, bloquea el auto, verifica al cliente y genera el contrato.

Es el **dominio 7** del TPI de la cátedra y lo desarrolló de forma individual Tomás Ezequiel Carrió. El sistema se llama **doctaCar**.

## ✨ Qué hace

- **CRUD de vehículos y reservas** con contrato OpenAPI y documentación en Swagger UI.
- **Confirmación de reserva en varios pasos**: valida disponibilidad, bloquea el vehículo, verifica la licencia del cliente y genera el contrato. Si algo falla, la reserva queda rechazada con el motivo.
- **Seguridad con OAuth 2.0**: tokens JWT de Auth0 con scopes para los sistemas integradores, cuentas propias con cookies `HttpOnly` para las personas y un endpoint protegido con `x-api-key`.
- **Eventos asíncronos**: al confirmar se publica `reserva.confirmada` en RabbitMQ y un worker notifica al cliente sin demorar la respuesta de la API.
- **Disponibilidad en vivo** por WebSocket: cuando un operador ocupa un auto, los demás paneles lo ven al instante.
- **Observabilidad completa**: logs JSON con correlation ID, dashboard de latencia p95, throughput y errores en Grafana, y trazas distribuidas entre API, broker y worker en Jaeger.
- **Panel web** en React con catálogo público, reserva, contrato y vista de operador.

## 🏗️ Arquitectura

![Arquitectura de contenedores (C4)](documentacion/diagramas/c4-2-contenedores.png)

```mermaid
flowchart LR
    W[Panel React + nginx] -->|REST y WebSocket| A[API FastAPI]
    S[Sistemas integradores] -->|JWT de Auth0| A
    A --> D[(SQLite)]
    A -->|reserva.confirmada| B{{RabbitMQ}}
    B --> K[Worker]
    K --> D
    A -.->|métricas| P[Prometheus] --> G[Grafana]
    A -.->|trazas| J[Jaeger]
```

Las decisiones de diseño están registradas como [ADRs](documentacion/5-decisiones): REST frente a gRPC, estilo de API, base de datos, seguridad, broker, capas, observabilidad y cuentas del panel.

## 🖼️ Capturas

| Catálogo | Reserva confirmada |
|---|---|
| ![Catálogo](documentacion/capturas/01-inicio-catalogo.png) | ![Reserva confirmada](documentacion/capturas/05-reserva-confirmada.png) |

| Dashboard en Grafana | Traza en Jaeger |
|---|---|
| ![Grafana](documentacion/capturas/16-grafana-dashboard.png) | ![Jaeger](documentacion/capturas/17-jaeger-traza.png) |

Las 19 capturas están en [documentacion/capturas](documentacion/capturas).

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Python 3.13, FastAPI, SQLAlchemy, Alembic, Pydantic |
| **Frontend** | React 18, TypeScript, Vite, React Router |
| **Base de datos** | SQLite con migraciones |
| **Mensajería** | RabbitMQ (productor, broker y worker consumidor) |
| **Seguridad** | OAuth 2.0 con Auth0, JWT y scopes, API key, hash de contraseñas con Argon2 |
| **Observabilidad** | OpenTelemetry, Prometheus, Grafana, Jaeger, logs JSON |
| **Pruebas** | pytest, colección de Postman con Newman, prueba de carga con JMeter |
| **Infraestructura** | Docker, Docker Compose, Nginx |
| **Diseño** | C4 y UML con PlantUML, ADRs |

## 🚀 Cómo levantarlo

Requiere Docker Desktop con Compose 2.23 o superior.

```bash
cp .env.example .env
```

```bash
docker compose up -d --build --wait
```

| Servicio | Dirección |
|---|---|
| Panel web | <http://localhost:3001> |
| API | <http://localhost:8000/health> |
| Swagger UI | <http://localhost:8080> |
| Grafana | <http://localhost:3000> |
| Jaeger | <http://localhost:16686> |

Antes de levantar hay que completar en `.env` las variables obligatorias, con valores propios (`openssl rand -hex 32`): `AUTH_JWT_SECRET`, `API_KEY`, `RABBITMQ_PASSWORD` y `GRAFANA_ADMIN_PASSWORD`.

La API, el visor de la base, RabbitMQ, Prometheus, Grafana y Jaeger escuchan solo en `127.0.0.1`. El visor de la base es de solo lectura.

## 📁 Estructura

```text
DoctaCar/
├── api/               API y worker en FastAPI (capas, migraciones Alembic, tests)
├── web/               Panel en React y TypeScript, servido con nginx
├── contrato/          Contrato OpenAPI de la API
├── observabilidad/    Configuración de Prometheus, Grafana y Jaeger
├── pruebas/           Colección de Postman y prueba de carga (JMeter)
├── documentacion/     Problema, casos de uso, arquitectura, ADRs, reportes y capturas
└── docker-compose.yml Todo el entorno en un comando
```

## 📚 Documentación

- [Problema y alcance](documentacion/1-problema-y-alcance.md) y [casos de uso](documentacion/2-casos-de-uso.md)
- [Arquitectura](documentacion/4-arquitectura.md) y [modelo de datos](documentacion/6-modelo-de-datos.md)
- [Observabilidad](documentacion/8-observabilidad.md) y [pruebas](documentacion/9-pruebas.md)
- [Reporte de la prueba de carga](documentacion/reportes/carga/html/index.html)

## 👤 Autor

**Tomás Ezequiel Carrió**

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
