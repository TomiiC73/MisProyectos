# Reglas del proyecto

TPI IAEW 2026, dominio 7: alquiler de vehículos. El [README](README-entrega.md) explica cómo usarlo.

## Commits

- Sin coautoría ni atribución de herramientas: nada de `Co-Authored-By` ni `Claude-Session`.
- El autor es el integrante que pide el commit.
- Mensajes en español, en infinitivo y en una línea.

## Código

- Código, comentarios, documentación y mensajes en español.
- Respetar las capas: rutas, managers, services y base de datos ([ADR-0006](documentacion/5-decisiones/0006-capas-y-procedures.md)).
- Las consultas van en un `.sql` de `api/src/db/procedures`, nunca en el código Python.
- Una migración aplicada no se modifica. Cambiar un procedure o una tabla lleva una migración nueva.
- Una escritura que empieza leyendo usa `connection(inmediata=True)`.
- Los errores salen de `api/src/core/errores.py`, en formato RFC 9457.

## Seguridad

- Nunca subir `.env`, secretos ni tokens.
- El panel no recibe claves ni configuración: todo pasa por nginx y el backend.
- Los tokens del panel viven en cookies `HttpOnly`. No guardarlos en `localStorage`.
- Bearer solo acepta RS256 de Auth0, y la cookie solo HS256 propio. No mezclar esos esquemas.
- Toda consulta de reservas o contratos respeta la propiedad del cliente.
- El registro público solo crea cuentas `CLIENTE`.

## Panel

- Sin footer, salvo el comercial del inicio.
- Íconos de `lucide-react`.
- Formularios grandes en modal lateral; el resto, centrado.
- No mostrar datos inventados.
- Tablas y listados paginados y filtrados por el backend, con selector de cantidad.

## Antes de commitear

```bash
cd api && uv run ruff check . && uv run ruff format --check . && uv run pytest -q
```

```bash
cd web && npm run lint && npm run build
```

Si cambia la API, actualizar `contrato/openapi.yaml`, la colección de Postman y la documentación.
Las pruebas de carga y Postman agregan datos: se vuelve al seed con `docker compose down -v`.
