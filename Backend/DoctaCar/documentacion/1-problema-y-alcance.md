# Problema y alcance

Dominio 7: Alquiler de vehículos urbanos.

## Problema

Una empresa alquila autos en varias sucursales. Los clientes reservan un auto para un período
y la empresa necesita evitar que el mismo auto quede reservado dos veces en fechas que se
superponen.

## Alcance

El sistema cubre:

- CRUD de vehículos y de reservas.
- Confirmación de una reserva en varios pasos: validar disponibilidad, bloquear el vehículo,
  simular la verificación del cliente y generar el contrato.
- Manejo de errores: vehículo no disponible, reserva duplicada, verificación rechazada y
  fechas inválidas.
- Evento `reserva.confirmada` para notificar al cliente (la notificación es simulada).
- WebSocket de disponibilidad para ver en vivo qué autos se ocupan.
- Scopes: `read:vehiculos`, `write:vehiculos`, `read:reservas`, `write:reservas` y
  `confirm:reservas` (ver [ADR-0004](5-decisiones/0004-seguridad.md)).

Queda afuera: pagos, seguros, retiro y devolución del auto, alta de clientes y verificación
real de la licencia.

## Entidades

Están en el [diagrama de clases](3-diagrama-de-clases.md).

- Vehículo: un auto de la flota, identificado por su patente.
- Cliente: la persona que alquila, identificada por su DNI. No tiene CRUD: los clientes se
  cargan con los datos iniciales.
- Reserva: un cliente pide un auto entre una fecha de inicio y una de fin.
- Contrato: se genera cuando la reserva se confirma.

El estado del vehículo indica cómo está el auto (`DISPONIBLE`, `EN_MANTENIMIENTO` o `BAJA`).
Si está libre en ciertas fechas se calcula mirando las reservas confirmadas.

## Estados de una reserva

| Estado | Significado | Desde dónde se llega |
|---|---|---|
| `PENDIENTE` | Pedido cargado. Todavía no ocupa el auto. | Al crear la reserva |
| `CONFIRMADA` | El auto queda ocupado en esas fechas y hay contrato. | Desde `PENDIENTE`, al confirmar |
| `RECHAZADA` | La confirmación falló. Se guarda el motivo. | Desde `PENDIENTE`, al confirmar |
| `CANCELADA` | La reserva se canceló. | Desde `PENDIENTE`, o desde `CONFIRMADA` antes de que empiece |

## Confirmación de una reserva

`POST /api/v1/reservas/{id}/confirmacion`, con el scope `confirm:reservas`.

1. Se busca la reserva. Tiene que existir (si no, `404`) y estar `PENDIENTE` (si no, `409`).
2. Validar disponibilidad: el auto tiene que estar `DISPONIBLE` y no tener otra reserva
   confirmada en fechas que se superpongan. Si falla, `409` y la reserva queda `RECHAZADA`.
3. Bloquear el vehículo: la reserva pasa a `CONFIRMADA`.
4. Simular la verificación del cliente: tiene que estar activo y con la licencia vigente hasta
   el fin de la reserva. Si falla, `422` y la reserva queda `RECHAZADA`.
5. Generar el contrato.
6. Publicar el evento `reserva.confirmada` y avisar por WebSocket que el auto se ocupó.

Los pasos 1 a 5 van dentro de una misma transacción: si alguno falla se deshacen todos los
cambios, y lo único que se guarda es el rechazo con su motivo.

Para que dos confirmaciones simultáneas no ocupen el mismo auto, la transacción arranca con
`BEGIN IMMEDIATE`. SQLite deja escribir a una sola conexión por vez, así que la segunda
confirmación espera a que termine la primera y, cuando valida la disponibilidad, ya ve la
reserva confirmada. Más detalle en el [modelo de datos](6-modelo-de-datos.md).

## Reglas de negocio

1. Solo una reserva confirmada ocupa el auto.
2. No puede haber dos reservas confirmadas del mismo auto con fechas que se superpongan. Si una
   termina a las 10:00 y otra empieza a las 10:00, no se superponen.
3. La fecha de fin tiene que ser posterior a la de inicio, y el inicio tiene que ser futuro.
4. Un auto en mantenimiento o dado de baja no se puede reservar.
5. Un cliente no puede tener dos reservas activas (pendientes o confirmadas) del mismo auto con
   fechas que se superpongan.
6. La verificación rechaza a un cliente bloqueado o con la licencia vencida.
7. El precio es la tarifa diaria por la cantidad de días. Un día empezado se cobra entero.
8. Una reserva confirmada solo se puede cancelar antes de que empiece.
9. No se puede dar de baja un auto que tenga reservas confirmadas a futuro.
10. Las fechas se guardan en UTC.

## Errores

Todas las respuestas de error usan el mismo formato (ver [ADR-0002](5-decisiones/0002-estilo-de-api.md)).

| Caso | HTTP | `type` |
|---|---|---|
| Faltan datos o tienen un formato incorrecto | 400 | `validacion` |
| Sin token, token inválido o API key incorrecta | 401 | `no-autenticado` |
| El token no tiene el scope necesario | 403 | `sin-permiso` |
| No existe el vehículo, la reserva, el cliente o el contrato | 404 | `no-encontrado` |
| Vehículo no disponible en esas fechas o en mantenimiento | 409 | `vehiculo-no-disponible` |
| Reserva duplicada: el cliente ya pidió ese auto en fechas que se superponen | 409 | `reserva-duplicada` |
| La reserva no está en un estado que permita la acción | 409 | `estado-invalido` |
| Ya existe un vehículo con esa patente | 409 | `patente-duplicada` |
| El vehículo tiene reservas confirmadas a futuro y no se puede dar de baja | 409 | `vehiculo-con-reservas` |
| Fechas inválidas: el fin no es posterior al inicio o el inicio ya pasó | 422 | `fechas-invalidas` |
| Verificación rechazada: cliente bloqueado o licencia vencida | 422 | `verificacion-rechazada` |
| Licencia requerida: el cliente no cargó el vencimiento de su licencia | 422 | `licencia-requerida` |
| Licencia vencida: el cliente carga una licencia que ya venció | 422 | `licencia-vencida` |
| Cuenta no disponible: el email o el DNI no se pueden usar para registrarse | 409 | `cuenta-no-disponible` |

Usamos `400` cuando el pedido está mal armado y `422` cuando está bien armado pero no cumple
una regla del negocio.
