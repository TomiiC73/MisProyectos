# ADR 0005 — Broker RabbitMQ

- Estado: aceptada
- Fecha: 25/09/2026

## Contexto

Cuando se confirma una reserva hay que avisarle al cliente. Esa tarea no debería demorar la
respuesta de la API, así que la resolvemos con un flujo productor, broker y consumidor usando
el evento `reserva.confirmada`.

## Decisión

Usamos RabbitMQ 4.1 con la consola de administración. Es liviano, corre en un solo contenedor y
la consola sirve para mostrar en la demo los mensajes que pasan.

Funcionamiento:

1. Cuando una reserva se confirma, la API publica el evento `reserva.confirmada` en el exchange
   `alquiler.eventos`.
2. El evento llega a la cola `notificaciones`.
3. El worker lo lee, simula el envío de un email al cliente y guarda la fecha en
   `reserva.notificada_en`.

Formato del evento:

```json
{
  "evento": "reserva.confirmada",
  "fecha": "2026-10-01T13:00:05Z",
  "reservaId": 15,
  "vehiculoId": 7,
  "patente": "AB987MN",
  "clienteDni": "30111222",
  "inicio": "2026-10-15T13:00:00Z",
  "fin": "2026-10-18T13:00:00Z",
  "contrato": "CTR-000124",
  "montoTotal": 69000
}
```

## Consecuencias

- La confirmación responde rápido: no espera a que se envíe la notificación.
- El efecto se ve en la demo de tres formas: `GET /reservas/{id}` muestra `notificadaEn` con
  fecha, el log del worker muestra el envío y la consola de RabbitMQ muestra el mensaje.
- Si RabbitMQ está caído en el momento de publicar, el evento se pierde y la API lo registra
  en el log. Es una limitación que aceptamos para mantener el diseño simple.

## Alternativas descartadas

| | RabbitMQ | Kafka | SQS |
|---|---|---|---|
| Corre en Docker Compose | Sí, un contenedor | Sí, pero es más pesado | No, necesita AWS |
| Consola web | Sí | No viene incluida | Sí, en AWS |
| Pensado para | Mensajes entre servicios | Grandes volúmenes de eventos | Colas en la nube |

### Kafka

Está pensado para volúmenes mucho más grandes que los de este trabajo, es más pesado de
levantar y no trae una consola web para mostrar los mensajes.

### Amazon SQS

No corre en Docker Compose: necesita una cuenta de AWS y conexión a la nube.
