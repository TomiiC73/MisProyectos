# Modelo de datos

La base de datos es SQLite ([ADR-0003](5-decisiones/0003-base-de-datos.md)). Cada clase del
[diagrama de clases](3-diagrama-de-clases.md) se guarda en una tabla.

## Tablas

| Tabla | Clave | Columnas principales |
|---|---|---|
| `cliente` | `id` | `dni` (única), `nombre`, `apellido`, `email`, `licencia_vencimiento`, `estado` |
| `vehiculo` | `id` | `patente` (única), `marca`, `modelo`, `anio`, `categoria`, `tarifa_diaria`, `sucursal`, `estado` |
| `reserva` | `id` | `vehiculo_id`, `cliente_id`, `inicio`, `fin`, `estado`, `precio`, `motivo_rechazo`, `notificada_en` |
| `contrato` | `id` | `reserva_id` (única), `numero` (único), `monto_total`, `emitido_en` |
| `usuario` | `id` | `email` (único), `nombre`, `password_hash`, `rol`, `cliente_id` (único), `intentos_fallidos`, `bloqueado_hasta` |
| `sesion_usuario` | `id` | `usuario_id`, `familia`, `token_hash` (único), `expira_en`, `usado_en`, `revocada` |
| `procedimiento` | `nombre` | `cuerpo`, `cargado_en` |

Relaciones:

- `reserva.vehiculo_id` referencia a `vehiculo.id`.
- `reserva.cliente_id` referencia a `cliente.id`.
- `contrato.reserva_id` referencia a `reserva.id` y es única, porque cada reserva tiene como
  máximo un contrato.
- `usuario.cliente_id` referencia a `cliente.id`. Es nula en las cuentas de operador.
- `sesion_usuario.usuario_id` referencia a `usuario.id`.

## Tipos de datos

SQLite tiene pocos tipos, así que definimos estas convenciones:

| Dato | Tipo | Ejemplo |
|---|---|---|
| Identificadores | `INTEGER` autoincremental | `1`, `2`, `3` |
| Fechas y horas | `TEXT` en formato ISO 8601, en UTC | `2026-10-15T13:00:00Z` |
| Fechas sin hora | `TEXT` en formato `AAAA-MM-DD` | `2030-12-31` |
| Montos | `INTEGER`, en pesos y sin decimales | `25000` |
| Estados y categorías | `TEXT` con un `CHECK` que limita los valores | `'PENDIENTE'` |

Guardar las fechas siempre con el mismo formato permite compararlas como texto: `'2026-10-14'`
es menor que `'2026-10-15'`.

## Esquema

Probado con SQLite 3.54.

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE cliente (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    dni                  TEXT    NOT NULL UNIQUE,
    nombre               TEXT    NOT NULL,
    apellido             TEXT    NOT NULL,
    email                TEXT    NOT NULL,
    licencia_vencimiento TEXT,
    estado               TEXT    NOT NULL DEFAULT 'ACTIVO'
                                 CHECK (estado IN ('ACTIVO', 'BLOQUEADO'))
);

CREATE TABLE vehiculo (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    patente       TEXT    NOT NULL UNIQUE,
    marca         TEXT    NOT NULL,
    modelo        TEXT    NOT NULL,
    anio          INTEGER NOT NULL CHECK (anio BETWEEN 1990 AND 2100),
    categoria     TEXT    NOT NULL
                          CHECK (categoria IN ('ECONOMICO', 'COMPACTO', 'SUV', 'UTILITARIO')),
    tarifa_diaria INTEGER NOT NULL CHECK (tarifa_diaria > 0),
    sucursal      TEXT    NOT NULL,
    estado        TEXT    NOT NULL DEFAULT 'DISPONIBLE'
                          CHECK (estado IN ('DISPONIBLE', 'EN_MANTENIMIENTO', 'BAJA'))
);

CREATE TABLE reserva (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    vehiculo_id    INTEGER NOT NULL REFERENCES vehiculo (id),
    cliente_id     INTEGER NOT NULL REFERENCES cliente (id),
    inicio         TEXT    NOT NULL,
    fin            TEXT    NOT NULL,
    estado         TEXT    NOT NULL DEFAULT 'PENDIENTE'
                           CHECK (estado IN ('PENDIENTE', 'CONFIRMADA', 'RECHAZADA', 'CANCELADA')),
    precio         INTEGER NOT NULL CHECK (precio > 0),
    motivo_rechazo TEXT    CHECK (motivo_rechazo IN
                               ('VEHICULO_NO_DISPONIBLE', 'CLIENTE_BLOQUEADO', 'LICENCIA_VENCIDA')),
    notificada_en  TEXT,
    creada_en      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (fin > inicio),
    CHECK ((estado = 'RECHAZADA') = (motivo_rechazo IS NOT NULL))
);

CREATE INDEX ix_reserva_vehiculo ON reserva (vehiculo_id, estado);

CREATE TABLE usuario (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    email             TEXT    NOT NULL UNIQUE,
    nombre            TEXT    NOT NULL,
    password_hash     TEXT    NOT NULL,
    rol               TEXT    NOT NULL CHECK (rol IN ('CLIENTE', 'OPERADOR')),
    cliente_id        INTEGER UNIQUE REFERENCES cliente (id),
    intentos_fallidos INTEGER NOT NULL DEFAULT 0,
    bloqueado_hasta   TEXT
);

CREATE TABLE sesion_usuario (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL REFERENCES usuario (id),
    familia    TEXT    NOT NULL,
    token_hash TEXT    NOT NULL UNIQUE,
    expira_en  TEXT    NOT NULL,
    usado_en   TEXT,
    revocada   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX ix_sesion_usuario_familia ON sesion_usuario (familia);

CREATE TABLE contrato (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    reserva_id  INTEGER NOT NULL UNIQUE REFERENCES reserva (id),
    numero      TEXT    NOT NULL UNIQUE,
    monto_total INTEGER NOT NULL CHECK (monto_total > 0),
    emitido_en  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
```

Notas:

- SQLite no controla las claves foráneas si no se activa `PRAGMA foreign_keys = ON`. La API lo
  ejecuta cada vez que abre una conexión.
- El `CHECK` sobre `motivo_rechazo` obliga a que haya motivo cuando la reserva está
  `RECHAZADA`, y a que no haya motivo en cualquier otro estado.
- El número de contrato lo arma la API con el formato `CTR-000001`.
- La base corre en modo WAL, con `busy_timeout` de 30 segundos: las lecturas no bloquean a las
  escrituras.
- Las contraseñas se guardan con Argon2id y los refresh tokens como hash SHA-256.
- Las consultas viven en procedures, vistas y triggers
  ([ADR-0006](5-decisiones/0006-capas-y-procedures.md)).

## Cómo se evita el doble alquiler

Dos reservas se superponen cuando una empieza antes de que la otra termine. Para saber si el
auto está libre entre `:inicio` y `:fin`, la API ejecuta:

```sql
SELECT COUNT(*)
FROM reserva
WHERE vehiculo_id = :vehiculo_id
  AND estado = 'CONFIRMADA'
  AND inicio < :fin
  AND :inicio < fin;
```

Si el resultado es mayor que cero, el auto está ocupado. Con esta comparación, una reserva que
termina a las 10:00 y otra que empieza a las 10:00 no se superponen.

La consulta y el cambio a `CONFIRMADA` se hacen dentro de una transacción abierta con
`BEGIN IMMEDIATE`, que toma el permiso de escritura de la base desde el principio. SQLite
permite un solo escritor a la vez, así que dos confirmaciones del mismo auto no pueden
mezclarse: la segunda espera y, cuando consulta, ya ve la primera reserva confirmada.

## Migraciones y datos iniciales

- Migraciones: usamos Alembic. Cada cambio en las tablas es un archivo numerado que se aplica
  una sola vez, y Alembic registra en la base cuáles ya se aplicaron. La API ejecuta
  `alembic upgrade head` al arrancar, así el esquema siempre está al día. Una migración que ya
  se aplicó no se modifica; si hay que cambiar algo, se crea una nueva.
- Datos iniciales (seed): un script carga clientes, vehículos y algunas reservas de prueba.
  Antes de insertar revisa si los datos ya están cargados, así que se puede ejecutar más de una
  vez sin duplicar nada. Solo se usa en local y en la demo.
- Operador: `python -m scripts.operador` crea la cuenta con `OPERADOR_EMAIL` y `OPERADOR_PASSWORD`.
  La API lo ejecuta al arrancar. El registro público solo crea clientes.
- Para empezar de cero se borra el volumen de Docker: `docker compose down -v`.

### Datos iniciales

Clientes:

| DNI | Nombre | Situación | Resultado de la verificación |
|---|---|---|---|
| 30111222 | Ana Gómez | Activa, licencia vigente | Aprueba |
| 40123456 | Elena Torres | Activa, licencia vigente | Aprueba |
| 28999888 | Bruno Díaz | Licencia vencida | Rechaza: `LICENCIA_VENCIDA` |
| 33444555 | Carla Ruiz | Bloqueada | Rechaza: `CLIENTE_BLOQUEADO` |

Vehículos: cincuenta autos en tres sucursales (Córdoba Centro, Aeropuerto y Nueva Córdoba), de las
cuatro categorías, con uno en mantenimiento y uno dado de baja.

Reservas, una por cada caso que queremos mostrar. Las fechas se calculan a partir del día en que
se carga el seed, para que sigan siendo futuras el día de la demo.

| Reserva (días contados desde la carga) | Estado inicial | Al confirmarla |
|---|---|---|
| Ana, Fiat Cronos, días 10 a 14 | `CONFIRMADA` | Ocupa el auto en esas fechas |
| Elena, Fiat Cronos, días 12 a 15 | `PENDIENTE` | `409`: se superpone con la de Ana |
| Bruno, VW Taos, días 5 a 7 | `PENDIENTE` | `422`: licencia vencida |
| Ana, Chevrolet Onix, días 20 a 23 | `PENDIENTE` | `200`: se confirma y se genera el contrato |
