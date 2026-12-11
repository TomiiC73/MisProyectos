# ADR 0007 — Observabilidad

- Estado: aceptada
- Fecha: 30/10/2026

## Contexto

Un pedido atraviesa la API, RabbitMQ y el worker. Tenemos que poder seguirlo de punta a punta y
medir latencia p95, throughput y tasa de errores.

## Decisión

| Señal | Herramienta | Qué da |
|---|---|---|
| Logs | JSON por stdout | Eventos con `correlation_id`, ruta, status y duración. |
| Métricas | Prometheus y Grafana | Dashboard HTTP y de negocio, leído cada 5 segundos. |
| Trazas | OpenTelemetry y Jaeger | El recorrido API, RabbitMQ y worker. |

- El header `X-Correlation-ID` se respeta si llega. Si no, la API genera uno y lo devuelve.
- La API y el worker exponen `/metrics`. El worker lo hace en el puerto 9100, dentro de la red.
- El dashboard y sus datasources se cargan desde `observabilidad/grafana`, sin pasos manuales.
- Grafana se puede ver sin iniciar sesión, con rol Viewer.
- Los logs nunca incluyen contraseñas, tokens ni secretos.

## Consecuencias

- Se puede ir de un error en el dashboard a sus logs y su traza.
- Suma tres contenedores al entorno local.
- Jaeger guarda las trazas en memoria: se pierden al reiniciarlo.

## Alternativas descartadas

- **Stack ELK:** pesado para una sola persona y una máquina de desarrollo.
- **Solo logs:** no da percentiles de latencia ni el recorrido entre servicios.
