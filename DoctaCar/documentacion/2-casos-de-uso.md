# Casos de uso

![Diagrama de casos de uso](diagramas/uml-casos-de-uso.png)

## Actores

| Actor | Descripción |
|---|---|
| Usuario autenticado | Actor general: cualquiera que accede con un token de Auth0. El operador y el sistema integrador heredan sus casos de uso. |
| Operador de sucursal | Empleado que usa el panel web. Además de lo anterior, administra la flota y ve la disponibilidad en vivo. |
| Sistema integrador | Sistema de reservas de un socio comercial. En la demo lo representa Postman. |
| Sistema de reportes | Sistema externo que solo consulta el resumen de la flota, con una API key. |
| Cliente | Persona que alquila. No usa el sistema; recibe la notificación cuando se confirma su reserva. |

## Casos de uso

| Caso de uso | Actor | Descripción | Endpoint |
|---|---|---|---|
| Consultar vehículos | Usuario autenticado | Lista los vehículos o muestra uno. | `GET /vehiculos` |
| Gestionar reservas | Usuario autenticado | Crea, modifica, cancela y consulta reservas. | `/reservas` |
| Confirmar reserva | Usuario autenticado | Confirma una reserva pendiente. | `POST /reservas/{id}/confirmacion` |
| Consultar contrato | Usuario autenticado | Muestra el contrato de una reserva confirmada. | `GET /contratos/{id}` |
| Gestionar vehículos | Operador | Da de alta, modifica y da de baja vehículos. | `/vehiculos` |
| Ver disponibilidad en vivo | Operador | Muestra en el panel qué autos se ocupan o se liberan. | WebSocket `/ws/disponibilidad` |
| Consultar resumen de flota | Sistema de reportes | Devuelve cuántos autos hay disponibles, en mantenimiento y dados de baja. | `GET /flota/resumen` |

## Confirmar reserva

Es el caso de uso principal. Incluye (`«include»`) cuatro casos de uso que se ejecutan siempre
como parte de la confirmación:

1. Validar disponibilidad: el auto está `DISPONIBLE` y no tiene otra reserva confirmada en
   esas fechas.
2. Verificar cliente: el cliente está activo y su licencia sigue vigente al terminar la
   reserva. La verificación es simulada.
3. Generar contrato: se crea el contrato con el monto total.
4. Notificar confirmación: el worker avisa al cliente. También es simulada.

Si falla la validación o la verificación, la reserva queda `RECHAZADA` y no se genera el
contrato. Las reglas y los errores están en el [documento de dominio](1-problema-y-alcance.md).
