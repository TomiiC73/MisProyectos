# ADR 0001 — REST para la API

- Estado: aceptada
- Fecha: 25/09/2026

## Contexto

La API la van a usar sistemas integradores (en la demo, Postman) y el panel web en React, que
corre en el navegador. Además la API se documenta con un contrato OpenAPI 3.1 y se prueba
con Postman y JMeter.

## Decisión

Usamos REST sobre HTTP con JSON, descripto con un contrato OpenAPI 3.1.

## Consecuencias

- Todos los clientes (Postman, JMeter y el panel) usan la API de la misma forma.
- Podemos usar los códigos HTTP estándar para los errores (404, 409, 422, etc.).
- REST no sirve para avisos en tiempo real. Para eso usamos un WebSocket, que además es la
  integración adicional que elegimos.

## Alternativas descartadas

### gRPC

| | REST | gRPC |
|---|---|---|
| Contrato | OpenAPI | Archivos `.proto` |
| Uso desde el navegador | Directo con `fetch` | Necesita gRPC-Web y un proxy |
| Postman y JMeter | Soporte completo | Soporte parcial |
| Rendimiento | Suficiente para este volumen | Mejor |
| Experiencia del equipo | Alta | Baja |

gRPC rinde más, pero en este trabajo esa diferencia no se nota y nos obligaría a agregar un
proxy para el navegador y a mantener otro tipo de contrato.
