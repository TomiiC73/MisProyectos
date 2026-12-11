# Arquitectura

Describimos la arquitectura con los tres primeros niveles del modelo C4 y con un diagrama de
paquetes UML que muestra las capas del backend.

Los diagramas C4 están escritos en C4-PlantUML, en [diagramas/fuentes](diagramas/fuentes). Cada
flecha indica quién se relaciona con quién, para qué y con qué tecnología. Para regenerar las
imágenes después de un cambio:

```bash
docker run --rm -v "$PWD/documentacion/diagramas:/data" plantuml/plantuml -tpng -charset UTF-8 -o /data /data/fuentes/c4-1-contexto.puml /data/fuentes/c4-2-contenedores.puml /data/fuentes/c4-3-componentes.puml
```

## C4 nivel 1: Contexto

![C4 Contexto](diagramas/c4-1-contexto.png)

| Elemento | Relación con el sistema |
|---|---|
| Operador de sucursal | Usa el panel web para administrar la flota y las reservas. |
| Cliente | Consulta el catálogo sin cuenta, se registra, reserva y recibe la notificación (simulada). |
| Sistema integrador | Usa la API REST con un token de Auth0 obtenido con `client_credentials`. |
| Sistema de reportes | Consulta el resumen de la flota con una API key. |
| Auth0 | Emite los tokens de los sistemas y ofrece un ingreso alternativo al panel. |

## C4 nivel 2: Contenedores

![C4 Contenedores](diagramas/c4-2-contenedores.png)

| Contenedor | Tecnología | Función |
|---|---|---|
| Panel web | React y nginx | Catálogo, reservas y operación. nginx pasa `/api` y `/ws` a la API: el navegador usa un solo origen. |
| API REST | Python con FastAPI | Lógica del negocio, cuentas y sesiones. Expone los endpoints REST y el WebSocket. |
| Worker | Python | Recibe el evento `reserva.confirmada` y notifica al cliente. Comparte el código con la API, pero corre como un proceso aparte. |
| Base de datos | SQLite | Archivo `alquiler.db` en un volumen de Docker que comparten la API y el worker ([ADR-0003](5-decisiones/0003-base-de-datos.md)). |
| Broker | RabbitMQ | Transporta el evento `reserva.confirmada` ([ADR-0005](5-decisiones/0005-broker.md)). |
| Métricas | Prometheus y Grafana | Dashboard de latencia p95, throughput y tasa de errores. |
| Trazas | Jaeger | Recorrido de un pedido entre la API, RabbitMQ y el worker. |

### Por qué elegimos WebSocket

Varias sucursales trabajan sobre la misma flota al mismo tiempo. Si un operador confirma una
reserva, los demás tienen que enterarse enseguida de que ese auto ya no está libre en esas
fechas; si no, pueden ofrecérselo a otro cliente que está esperando en el mostrador. Solo con
REST, cada panel tendría que consultar la API cada pocos segundos para ver si algo cambió, y
casi todas esas consultas volverían sin novedades.

Con un WebSocket el panel abre una conexión y la API le avisa únicamente cuando un auto se
ocupa o se libera. Como la disponibilidad cambia en el servidor, lo lógico es que sea el
servidor el que avise.

Las otras dos opciones encajan peor en este caso. Un Webhook sirve para avisarle a otro sistema
que tiene una URL pública, pero acá los que necesitan el aviso son los paneles de los
operadores, que corren en el navegador. gRPC hacia un servicio de inventario tendría sentido si
la flota estuviera en otro sistema, pero en nuestro diseño la flota vive en la misma API y en la
misma base de datos.

## C4 nivel 3: Componentes de la API

![C4 Componentes](diagramas/c4-3-componentes.png)

## Capas del backend

El backend es un monolito organizado en capas. Cada capa usa solamente la que tiene debajo.

![Diagrama de paquetes por capas](diagramas/uml-paquetes-capas.png)

| Capa | Carpeta | Responsabilidad | No hace |
|---|---|---|---|
| Rutas | `api/src/routes` | Reciben HTTP y WebSocket, validan los datos y arman la respuesta. | No tienen reglas de negocio. |
| Managers | `api/src/managers` | Reglas del negocio, permisos, propiedad de los datos y transacciones. | No conocen HTTP ni SQL. |
| Services | `api/src/services` | Llaman a los procedures y publican eventos. | No toman decisiones. |
| Base de datos | `api/src/db` | Modelos, procedures, vistas y triggers. | |
| Transversal | `api/src/core` | Seguridad, configuración, logs, métricas y trazas. | |

Los detalles están en [ADR-0006](5-decisiones/0006-capas-y-procedures.md).

## Autenticación

| Quién | Cómo entra | Dónde va la credencial |
|---|---|---|
| Sistema integrador | Token de Auth0 con `client_credentials` | `Authorization: Bearer` |
| Sistema de reportes | API key | `x-api-key` |
| Persona en el panel | Cuenta propia, o Auth0 si ya tiene cuenta | Cookies `HttpOnly` |

Los detalles están en [ADR-0004](5-decisiones/0004-seguridad.md) y
[ADR-0008](5-decisiones/0008-cuentas-del-panel.md).

## Docker Compose

| Servicio | Qué corre |
|---|---|
| `web` | Panel en nginx, en el puerto 3001. |
| `api` | API REST y WebSocket. Aplica migraciones y seed al arrancar. |
| `worker` | Consumidor de `reserva.confirmada`. |
| `db` | Visor web del archivo SQLite. |
| `broker` | RabbitMQ con su consola. |
| `swagger-ui` | Contrato `contrato/openapi.yaml`. |
| `prometheus`, `grafana`, `jaeger` | Observabilidad. |
| `auth0-simulado` | Solo con `--profile pruebas`. |
