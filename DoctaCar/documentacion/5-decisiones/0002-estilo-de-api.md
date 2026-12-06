# ADR 0002 — Estilo de la API

- Estado: aceptada
- Fecha: 25/09/2026

## Contexto

Somos cinco personas escribiendo endpoints. Si no acordamos convenciones, cada uno va a nombrar
rutas, campos y errores de una forma distinta.

## Decisión

Escribimos el contrato (`contrato/openapi.yaml`) antes que el código, así el diseño de
la API queda acordado antes de programar. Para los errores usamos RFC 9457 (Problem Details),
que es un estándar y ya tiene soporte en muchas librerías.

Convenciones:

| Tema | Regla | Ejemplo |
|---|---|---|
| Versión | Prefijo en la ruta | `/api/v1/...` |
| Recursos | Sustantivos en plural, en español y sin tildes | `/vehiculos`, `/reservas` |
| Identificadores | Números enteros | `/reservas/15` |
| Acciones especiales | Subrecurso con `POST` | `POST /reservas/15/confirmacion` |
| Campos JSON | camelCase | `tarifaDiaria`, `clienteDni` |
| Fechas | ISO 8601 en UTC | `"2026-10-15T13:00:00Z"` |
| Montos | Enteros en pesos | `25000` |
| Listados | Array JSON, con filtros opcionales por query | `GET /reservas?estado=PENDIENTE` |

Métodos:

| Método | Uso | Respuesta exitosa |
|---|---|---|
| `GET` | Consultar | `200` |
| `POST` | Crear | `201` |
| `PUT` | Modificar | `200` |
| `DELETE` | Dar de baja o cancelar. El registro no se borra, cambia de estado | `204` |

Formato de error:

```json
{
  "type": "vehiculo-no-disponible",
  "title": "Vehículo no disponible",
  "status": 409,
  "detail": "El vehículo AE123BC ya está reservado en esas fechas."
}
```

`type` es un código fijo que el cliente puede usar para saber qué pasó. La lista completa está
en el [documento de dominio](../1-problema-y-alcance.md#errores). Los errores `400` suman un campo `errores`
con el detalle de cada campo inválido.

## Consecuencias

- El panel y Postman se pueden preparar con el contrato antes de tener el código.
- Todos los errores tienen el mismo formato.
- Hay que cuidar que el código respete el contrato.
- FastAPI devuelve `422` cuando falla la validación de los datos. Lo vamos a cambiar a `400`
  para respetar la regla del contrato.

## Alternativas descartadas

### Programar primero y generar el contrato desde el código

El diseño de la API quedaría definido recién cuando cada uno programe su parte, y el panel y
Postman no se podrían preparar hasta tener el código.

### Un formato de error propio

Tendríamos que documentarlo y explicarlo a cada consumidor, y ninguna librería lo entendería.
RFC 9457 ya resuelve lo mismo.
