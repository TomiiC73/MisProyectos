# Diagrama de clases

![Diagrama de clases](diagramas/uml-clases.png)

## Clases

| Clase | Qué representa | Métodos |
|---|---|---|
| Vehiculo | Un auto de la flota | `estaOperativo()` devuelve verdadero si el auto está `DISPONIBLE`. `darDeBaja()` lo pasa a `BAJA`. |
| Cliente | La persona que alquila | `puedeAlquilarHasta(fecha)` devuelve verdadero si el cliente está activo y su licencia vence después de esa fecha. |
| Reserva | Un cliente pide un auto entre dos fechas | `calcularPrecio()`, `sePisaCon(otra)`, `confirmar()`, `rechazar(motivo)` y `cancelar()`. |
| Contrato | El documento que se genera al confirmar | No tiene comportamiento propio. |

## Relaciones

| Relación | Tipo | Lectura |
|---|---|---|
| Cliente y Reserva | Asociación 1 a 0..* | Un cliente puede tener muchas reservas; cada reserva es de un solo cliente. |
| Vehiculo y Reserva | Asociación 1 a 0..* | Un vehículo puede reservarse muchas veces; cada reserva es de un solo vehículo. |
| Reserva y Contrato | Composición 1 a 0..1 | Una reserva genera como máximo un contrato, y el contrato no existe sin su reserva. |
| Clase y enumeración | Dependencia | El atributo solo acepta los valores de esa enumeración. |

## Enumeraciones

| Enumeración | Valores |
|---|---|
| `Categoria` | `ECONOMICO`, `COMPACTO`, `SUV`, `UTILITARIO` |
| `EstadoVehiculo` | `DISPONIBLE`, `EN_MANTENIMIENTO`, `BAJA` |
| `EstadoCliente` | `ACTIVO`, `BLOQUEADO` |
| `EstadoReserva` | `PENDIENTE`, `CONFIRMADA`, `RECHAZADA`, `CANCELADA` |
| `MotivoRechazo` | `VEHICULO_NO_DISPONIBLE`, `CLIENTE_BLOQUEADO`, `LICENCIA_VENCIDA` |

## Notación

- `-` indica un atributo privado y `+` un método público.
- `[0..1]` indica que el atributo puede quedar vacío. Por ejemplo, `motivoRechazo` solo tiene
  valor si la reserva fue rechazada.
- Los montos son enteros, en pesos.
- Cada clase se guarda en una tabla (ver el [modelo de datos](6-modelo-de-datos.md)).
