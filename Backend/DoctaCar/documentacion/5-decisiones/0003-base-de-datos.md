# ADR 0003 — Base de datos SQLite

- Estado: aceptada
- Fecha: 25/09/2026

## Contexto

Teníamos que elegir entre una base SQL o NoSQL. Los datos de este dominio se relacionan
entre sí (una reserva tiene un vehículo, un cliente y un contrato) y la confirmación necesita
una transacción que modifique varias tablas a la vez.

## Decisión

Usamos SQLite. Es SQL, soporta transacciones, claves foráneas y restricciones, no necesita un
servidor y Python lo trae incluido. Para el volumen de este trabajo alcanza de sobra.

## Consecuencias

- La base es un archivo (`alquiler.db`) guardado en un volumen de Docker que comparten la API y
  el worker.
- Como SQLite no es un servidor, en `docker-compose.yml` el servicio `db` es un visor web que
  muestra el contenido de ese archivo.
- SQLite acepta un solo escritor a la vez. Lo aprovechamos para la confirmación: con
  `BEGIN IMMEDIATE` dos confirmaciones nunca se ejecutan al mismo tiempo, así que no se puede
  alquilar dos veces el mismo auto (ver el [modelo de datos](../6-modelo-de-datos.md)).
- La regla de no superponer reservas la controla la API dentro de la transacción, porque SQLite
  no tiene restricciones sobre rangos de fechas.
- No sirve para muchos servidores escribiendo a la vez. Si el sistema creciera habría que
  pasar a PostgreSQL; con SQLAlchemy ese cambio es principalmente de configuración.

## Alternativas descartadas

| | SQLite | PostgreSQL | MongoDB |
|---|---|---|---|
| Tipo | SQL | SQL | NoSQL |
| Transacciones | Sí | Sí | Sí, con más configuración |
| Claves foráneas y `CHECK` | Sí | Sí | No |
| Instalación | Ninguna: es un archivo y Python ya lo trae | Un servidor aparte | Un servidor aparte |
| Escrituras simultáneas | Una a la vez | Muchas | Muchas |

### PostgreSQL

Hubiera servido, pero agrega un servidor más que configurar y no necesitamos lo que ofrece de
más. Queda como camino si el sistema crece.

### MongoDB

Los datos son relacionales y tendríamos que controlar la integridad a mano.
