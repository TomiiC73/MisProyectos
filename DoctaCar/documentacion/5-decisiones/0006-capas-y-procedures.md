# ADR 0006 — Capas del backend y procedures en SQL

- Estado: aceptada
- Fecha: 30/10/2026

## Contexto

El backend concentra las reglas que evitan el doble alquiler. Necesitamos que cada regla tenga un
solo lugar, que el SQL se pueda revisar sin leer Python y que las transacciones sean explícitas.
SQLite no tiene procedimientos almacenados.

## Decisión

El backend es un monolito con cuatro capas. Cada una llama solo a la de abajo.

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Rutas | `api/src/routes` | Reciben HTTP y WebSocket, validan la entrada y arman la respuesta. |
| Managers | `api/src/managers` | Reglas del negocio, permisos y transacciones. |
| Services | `api/src/services` | Llaman a los procedures por nombre. No deciden nada. |
| Base de datos | `api/src/db` | Modelos, procedures, vistas y triggers. |

Los modelos SQLAlchemy solo definen el esquema para Alembic: nunca leen ni escriben datos.

### Procedures

Cada procedure es un archivo `.sql` en `api/src/db/procedures`. Una migración lo guarda en la tabla
`procedimiento` y `Conexion.call()` lo ejecuta por nombre.

| Prefijo | Efecto |
|---|---|
| `get_` | Lectura. |
| `post_`, `put_`, `delete_`, `change_status_` | Escritura: `connection()` hace commit al salir. |

Cambiar un procedure exige una migración nueva que lo vuelva a cargar.

### Listados

Filtros, búsqueda, orden y paginado se resuelven en SQL con `LIMIT` y `OFFSET`. Cada listado tiene un
procedure `get_total_` con los mismos filtros, y el total viaja en headers para no cambiar el array
que reciben los integradores.

### Transacciones y concurrencia

- Una llamada suelta abre su propia transacción. Si escribe, arranca con `BEGIN IMMEDIATE`.
- Las operaciones de varios pasos comparten una conexión: `connection(inmediata=True)`.
- La base corre en modo WAL: las lecturas no bloquean a las escrituras.
- Los triggers son la última defensa contra superposiciones y transiciones inválidas. Abortan con
  `codigo|detalle`, y `connection()` lo convierte en el error de la API.

La prueba de carga mostró por qué importa: sin `BEGIN IMMEDIATE` ni WAL, las escrituras fallaban con
`database is locked` y respondían `500` (ver [guía de pruebas](../9-pruebas.md)).

## Consecuencias

- El SQL queda versionado, y se puede revisar y probar aparte.
- Cambiar una consulta lleva más pasos que editar un string.
- Las reglas críticas viven en dos niveles: el manager da el error claro y el trigger garantiza la
  integridad.

## Alternativas descartadas

- **SQLAlchemy ORM para leer y escribir:** esconde el SQL justo donde más queremos verlo.
- **SQL dentro del código Python:** mezcla las capas y dificulta revisar las consultas.
