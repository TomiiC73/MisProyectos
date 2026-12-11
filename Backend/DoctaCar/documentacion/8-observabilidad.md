# Observabilidad

Las decisiones están en [ADR-0007](5-decisiones/0007-observabilidad.md).

| Herramienta | Dirección |
|---|---|
| Grafana | <http://localhost:3000> |
| Prometheus | <http://localhost:9090> |
| Jaeger | <http://localhost:16686> |
| RabbitMQ | <http://localhost:15672> |

## Logs y correlation ID

La API y el worker escriben JSON por stdout. Para seguir un pedido:

```bash
curl -i -H 'X-Correlation-ID: demo-123' http://localhost:8000/health
```

```bash
docker compose logs api worker | grep demo-123
```

La respuesta devuelve el mismo `X-Correlation-ID`. El panel muestra los errores en lenguaje claro,
sin códigos: el correlation ID queda en el header de la respuesta y en los logs.

## Dashboard

Grafana abre con el dashboard de alquiler, sin iniciar sesión.

| Sección | Paneles |
|---|---|
| API HTTP | Latencia p95, throughput, errores 4xx y 5xx, tasa de errores y detalle por ruta. |
| Negocio | Reservas confirmadas, rechazos, flota por estado, notificaciones y eventos no publicados. |
| Trazas | Enlace a las trazas de Jaeger. |

## Métricas principales

| Métrica | Qué mide |
|---|---|
| `reservas_creadas_total`, `reservas_canceladas_total` | Reservas creadas y canceladas. |
| `reservas_confirmadas_total` | Confirmaciones. |
| `notificaciones_enviadas_total` | Avisos enviados por el worker. |
| `eventos_no_publicados_total` | Eventos que no llegaron a RabbitMQ. |
| `vehiculos` | Vehículos por estado. |

## Trazas

Confirmá una reserva y abrí Jaeger. El servicio `api` muestra el recorrido por la base de datos y
RabbitMQ hasta el worker.
