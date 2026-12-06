# Auditoría (Fase A): solo lectura, sin fixes aplicados

Fecha: 2026-12-06. Alcance: carpetas de `Proyectos`. Los fixes se aplican con tu OK.
Herramientas: no había `gitleaks`, `detect-secrets`, `pip-audit`, `trivy` ni `mvn`. Escaneo de secretos con regex propio
(árbol + historial de git); `npm audit` solo en Charla IA. **Sin cobertura**: CVEs de Maven y pip, SAST profundo, IA con notebooks.

## 0. Inventario

| Proyecto | Stack | Ejecución (puerto) | Frontend | Docker | Arranca hoy | Credenciales |
|---|---|---|---|---|---|---|
| IA · Detección de objetos | Python, notebook, YOLO/Grounding DINO | Jupyter | No | No aplica | No ejecutado | No |
| IA · Dinosaurio RL | Python, `dino.py`, notebook | script de escritorio | No | No aplica | No ejecutado | No |
| IA · PLN toxicidad | Python, notebook, workflow | notebook | No | No aplica | No ejecutado | No |
| IA · Visión monedas | notebook + informe | notebook | No | No aplica | No ejecutado | No |
| Charla IA | Node/Express, Groq, IMAP/SMTP | `npm start` | Sí (`public/`) | No (falta) | No verificado | API key Groq + IMAP/SMTP en `.env` |
| HackerTech (FIDO2) | Flask, WebAuthn | :5000 | Sí | Sí (compose propio con ngrok in-process) + `docker-compose.local.yml` nuevo | Sí | `.env` (Flask secret) |
| EscapeRoom HackerTech | Flask | :5000 (lab) | Sí | Sí (Dockerfile/compose propios) | Lab, no se corre | `.env` |
| Banco (Seguridad) | Flask, OAuth2/JWT, RCE | :5100/:5101 | Sí | Sí (`docker/`) + `docker-compose.local.yml` nuevo | Sí, opt-in | claves de lab |
| DevOps (Docker) | Flask, FastAPI, MySQL, nginx, React | compose (:5000 api, nginx) | Sí | Sí | No verificado | secrets en `.env.example` |
| DevOps (Gitlab CI-CD) | igual + `.gitlab-ci.yml` | pipeline GitLab | Sí | Sí | No aplica | variables de CI |
| n8n Aeropuertos | n8n, JS | :5680 (nuestro compose) | n8n UI | Sí (nuevo, imagen oficial) | Sí | `.env` (JWT n8n) |
| n8n Trivia | n8n, JS, Telegram | :5681 | n8n UI | Sí (nuevo) | Sí | `.env` (JWT + 2 tokens Telegram) |
| Agencias | Spring Boot x3 (Gateway :8080, Pruebas :8082, Notificaciones :8083), **SQLite** | `docker compose up` | **Nuevo** (:8086) | **Nuevo** | Sí | Keycloak externo (issuer de UTN) |
| BonVino | Spring Boot (:8084) + React CRA (:3000), **SQLite** | `docker compose up` | Sí, **rediseñado** | **Nuevo** | Sí | no |
| DoctaCar | desconocido | desconocido | desconocido | desconocido | No | desconocido |

Verificaciones pedidas:
- **DoctaCar**: no está en `Proyectos` (búsqueda por nombre y por texto en `*.md`/`*.txt`, sin resultados). No busqué fuera de la carpeta. **Dime dónde vive** o dame acceso a esa carpeta.
- **`DevOps (Gitlab CI-CD)/CD)`**: la subcarpeta se llama literalmente `CD)`. Es un error de nombre (debería ser `CD`); además en el historial se llamó `DevOps (Gitlab CI/CD)`. **Renombrada a `CD`** con `git mv` (sin commit).
- **Agencias / BonVino**: usan **SQLite** (`jdbc:sqlite:` en `application.properties`, `agencia.db`, `vinos.db`). El README menciona MySQL: hay que corregir el README o migrar.
- **Puerto 5000**: HackerTech (FIDO2), EscapeRoom, Banco (Seguridad) y DevOps (Docker) lo usan por defecto. Mapeo en local: FIDO2 :5000, Banco :5100/:5101; EscapeRoom y DevOps (Docker) sin levantar.

## 1. Seguridad

Intencional, **laboratorio, no tocar**: Banco (Seguridad) y EscapeRoom (RCE, OAuth2/JWT con clave débil, redirect abierto,
`id_rsa` de CTF en `Banco (Seguridad)/home/admin/.ssh/`, usuarios y claves de prueba como `juli123`/`google123` en `app_banco.py`,
`INICIAR.bat`, scripts y docs, `debug`, reconocimiento facial sin liveness). Contenedores de lab sin `USER` no se cuentan como hallazgo.

| # | Proyecto | Hallazgo | Sev. | Ubicación | Por qué importa | Cómo solucionarlo |
|---|---|---|---|---|---|---|
| S1 | n8n Trivia | **Secretos reales** sin versionar: JWT de n8n y **2 tokens de bot de Telegram** (`AAG...iI8`, `AAG...s3k`) | Alta | `Proyectos n8n/trivia-telegram-n8n/.env` L9, L14, L15 (JWT `eyJ...Kc8`) | Quien lea el archivo controla los bots. Está ignorado por git, pero está en disco y se copió a un `.env.docker` local | Rotar los tokens en @BotFather y la API key de n8n; mantenerlos solo en `.env` |
| S2 | n8n Trivia | Clave privada `shadow.pem` en la carpeta | Media | `trivia-telegram-n8n/shadow.pem` (sin versionar) | Una clave privada suelta se filtra con cualquier zip o copia | Moverla fuera del repo o borrarla si no se usa; rotar si se usó |
| S3 | n8n Aeropuertos | JWT de n8n | Alta | `aeropuertos-cierre-rampa-n8n/.env` L2 (`eyJ...jpQ`) | Igual que S1 | Rotar la API key |
| S4 | n8n Aeropuertos | Claves de API embebidas en el workflow (`cierre_rampa_workflow.json`, **versionado**) | Alta (pendiente de verificar valor) | `cierre_rampa_workflow.json` | Quedan en el historial público del repo | Rotar, sacarlas a credenciales de n8n y reescribir historial si el repo es público |
| S5 | Agencias | JWT de Keycloak en la colección Postman (y en el historial, commit `9027def`) con `sub`, `jti`, sesión | Baja | `TP BACK.postman_collection.json` | Token ya vencido (exp 2024-11-11), pero expone issuer y IDs de usuario | Reemplazar por variable `{{token}}` |
| S6 | Agencias | **Datos personales reales** en la base versionada: Interesado 1 con nombre, apellido y documento; teléfonos de empleados | Media | `Agencias/agencia.db`, `Agencias/Pruebas/agencia.db` (tabla `Interesados`, `Empleados`) | DNI/nombre en repo público | Anonimizar la semilla (datos ficticios) y no versionar `.db` |
| S7 | Agencias | `anyRequest().permitAll()`: `en-curso`, `finalizar`, `nros-telefono`, `nro-telefono/{legajo}` y Notificaciones sin autenticación | Alta | `Pruebas/.../ResourceServerConfig.java` L38; `Notificaciones/.../ResourceServerConfig.java` L29 | `GET /api/pruebas/en-curso` devuelve nombres de clientes; `nros-telefono` lista teléfonos; `finalizar` cierra pruebas ajenas | Exigir rol EMPLEADO en esas rutas y ADMIN en teléfonos; denegar por defecto |
| S8 | Agencias | CSRF deshabilitado, sin límite de peticiones | Baja | `ResourceServerConfig.java` L22 (ambos) | Aceptable en API stateless con JWT, pero conviene documentarlo | Documentar; rate limiting en el gateway |
| S9 | Agencias | URLs internas fijas a `localhost` | Baja | `PosicionService.java` L43 | Obliga a compartir red entre contenedores | Mover a `application.properties` |
| S10 | BonVino | CORS fijo a `localhost:3000`; frontend con URL `http://localhost:8084` hardcodeada | Baja | `ReporteController.java` L13; `ReporteForm.js` | No sirve fuera de local | Variable de entorno / proxy |
| S11 | Charla IA | **10 vulnerabilidades en dependencias**: 1 crítica (`proxy-addr`), 8 altas (`imapflow`, `mailparser`, `smtp-server`, `nodemailer`, `body-parser`, `form-data`, `ip-address`, `linkify-it`), 1 moderada (`qs`) | Alta | `Charla IA/package.json` | CVEs conocidos en servidor de correo y parser HTTP | `npm audit fix`, probar IMAP/SMTP después |
| S12 | Charla IA | `cors()` abierto, sin rate limit ni helmet | Media | `server.js` L25 | Cualquier origen puede usar el servidor y consumir la API key de Groq | Restringir origen, agregar `helmet` y límite |
| S13 | Charla IA | Demo de prompt injection: es **laboratorio** (los PDF `CV-*` y el prompt) | n/a | `Charla IA/` | Intencional | No tocar |
| S14 | DevOps (Docker) | `debug=True` con `host=0.0.0.0` | Alta | `api/api.py` L199 | Consola Werkzeug = RCE si se expone | `debug` por variable de entorno (el de CI/CD ya lo hace, L224) |
| S15 | DevOps (Docker / CI-CD) | `CORS(app)` y `Access-Control-Allow-Origin *`, `allow_origins=["*"]` | Media | `api/app.py` L10; `nginx/nginx.conf` L28, 34, 52, 58; `notifications/simple_app.py` L57 | Cualquier sitio puede llamar a la API desde el navegador | Lista blanca de orígenes |
| S16 | DevOps (Docker / CI-CD) | Credenciales por defecto (`root`, `password`, `mi_...123`) documentadas y como fallback | Media | `api/db_config.py` L24; `READMES/ERRORES.md` L210-211; `SEGURIDAD.md` L483-484 | Se arrastran a despliegues reales | Quitar el fallback; fallar si falta el secreto |
| S17 | DevOps | Contenedores sin `USER` (root) | Media | `DevOps (Docker)/db`, `nginx`, `nginx/nginx`; `CD/nginx` | Escalada si se compromete el contenedor | `USER` no root (nginx-unprivileged) |
| S18 | EscapeRoom / HackerTech FIDO2 | `app.run(debug=True, host="0.0.0.0")` en FIDO2 | Alta (FIDO2) | `HackerTech - UTNFRC/banco_app/app.py` L366 | Igual que S14, y es el proyecto "seguro" | Quitar `debug`; en Docker se publica solo en 127.0.0.1 |
| S19 | HackerTech | Compose propio con **ngrok in-process** y `ports: "5000:5000"` en todas las interfaces | Media | `HackerTech - UTNFRC/docker-compose.yml` | Expone el puerto en la LAN y abre túnel | Usar `docker-compose.local.yml` (nuevo, solo loopback) |
| S20 | Historial git | Clave privada `id_rsa` (lab) y `gsk_` / JWT en el historial | Baja | commits `7951ff4` (lab), `817794b` (`Charla/api-documentation.md`, valor `gsk...xxx`, placeholder), `9027def` | Sin secretos reales vivos detectados en el historial; el `id_rsa` es de CTF | Nada, salvo S5 |
| S21 | Todos | Bases `.db` versionadas | Baja | `Agencias/agencia.db`, `BonVino/vinos.db` | Mezcla datos y código; ver S6 | Generar semilla desde SQL |

No se encontró: SQLi por concatenación en Agencias/BonVino (JPA con parámetros), XSS en los frontends propios.
Sin cobertura: `Banco`/`EscapeRoom` (fuera de alcance), notebooks.

## 2. Lógica de negocio

Fuentes: `TPI Backend 2024 (Enunciado).pdf` (Agencias) y `README`/`LEER.txt`/código (BonVino). Tests: JUnit de BonVino
(solo `contextLoads`), colección Postman `TP BACK` (requiere Keycloak, **no ejecutable** sin token), tests de Trivia (**ejecutados**).

| # | Proyecto | Hallazgo | Sev. | Ubicación | Caso (entrada → actual vs esperado) | Solución |
|---|---|---|---|---|---|---|
| L1 | Agencias | Al crear una prueba **no se valida licencia vencida ni cliente restringido** (consigna 1.a) | Alta | `PruebaService.java` L44-98 (no usa `fechaVencimientoLicencia` ni `restringido`) | Interesado con licencia de 2020 o `restringido=true` → 201 Created; esperado 400/409 | Validar ambos antes de crear |
| L2 | Agencias | Todo error de `crear-prueba` responde **500** | Media | `PruebaController.java` L50-54 | Vehículo en uso o id inexistente → 500; esperado 409/404 | Mapear `IllegalArgumentException` a 409/400 y `EntityNotFoundException` a 404 |
| L3 | Agencias | Posición inicial **fija** (42.5088, 1.5347) al crear prueba | Media | `PruebaService.java` L76-77 | La agencia real viene de la API externa; el km de reportes parte de ese punto | Tomar coordenadas de la configuración externa |
| L4 | Agencias | `verificarPunto`: si faltan coordenadas de la agencia, `dentroDelRadio=false` y **siempre dispara incidente**; y notifica **antes** de comprobar que el vehículo esté en una prueba | Alta | `PosicionService.java` L134-152 | Config sin `coordenadasAgencia` → cada posición genera notificación e incidente; vehículo sin prueba → notifica con legajo `null` y luego lanza excepción | Verificar la prueba en curso primero; sin config, no alertar |
| L5 | Agencias | Cada posición fuera de límites **repite** notificación e incidente (sin deduplicar) | Media | `PosicionService.java` L149-157 | 3 posiciones fuera → 3 SMS e incidentes duplicados | Alertar solo en la transición dentro→fuera |
| L6 | Agencias | Los incidentes viven en una **lista en memoria** (`ReporteService.incidentes`); se pierden al reiniciar y no escalan | Alta | `ReporteService.java` L26, L42-48 | Reiniciar Pruebas → reporte de incidentes vacío | Persistirlos en tabla |
| L7 | Agencias | `finalizar` no impide finalizar dos veces ni valida comentario vacío en servicio | Media | `PruebaService.java` L126-139 | Finalizar la misma prueba 2 veces sobrescribe fecha y comentario; esperado 409 | Rechazar si `fechaHoraFin != null` |
| L8 | Agencias | `GET /en-curso` no expone el **id** de la prueba, pero `finalizar` lo exige | Media | `DTOPruebaEnCurso.java` | El cliente no puede cerrar una prueba que listó | Agregar `id` al DTO |
| L9 | Agencias | Distancia por **fórmula esférica** (haversine) y zonas con comparación plana | Baja | `ObtenerDistancia.java` L13-25; `Area.java` L39-43 | La consigna permite ambas; mezclar es incoherente en zonas grandes | Documentar la decisión |
| L10 | BonVino | **`tenesReseñasEnPeriodo` sobrescribe `estado` en cada reseña**: solo cuenta la **última** | Alta | `Vino.java` L49-72 (L65-67) | Vino con reseña premium en período seguida de una normal fuera de período → excluido del ranking; esperado incluido | Salir con `true` al primer cumplimiento (o `anyMatch`) |
| L11 | BonVino | El **tipo de reseña elegido se ignora**: siempre "premium" (sommelier) | Media | `IteradorReseñas.java` L41; `Reseña.java` L45-47; `GestorRankingVinos.java` L61-64 | Elegir "normal" o "amigos" → mismo ranking que "premium" | Pasar el tipo al filtro |
| L12 | BonVino | `validarPeriodo` **devuelve un booleano que nadie usa** | Alta | `InterfazRankingVinos.java` L66-68; `ReporteService.java` L40 | `fechaDesde=2026-12-31`, `fechaHasta=2024-01-01` → "Reporte generado"; esperado 400 | Lanzar excepción si es falso |
| L13 | BonVino | `GestorRankingVinos` es un `@Component` **singleton con estado mutable** (fechas, tipo, vinos) | Media | `GestorRankingVinos.java` L25-32 | Dos pedidos simultáneos se pisan los filtros | Pasar los datos por parámetro o `prototype` |
| L14 | BonVino | Ranking sin **desempate** y "porcentaje" que en realidad es promedio de calificación | Baja | `GestorRankingVinos.java` L79-95, L125-132; `Vino.java` L74 | Empates → orden arbitrario | Desempatar por cantidad de reseñas o nombre |
| L15 | BonVino | El endpoint responde **200** con el texto "Error al generar el reporte." y la opción "Pantalla" **no hace nada** | Media | `ReporteController.java` L25-29 | Falla de escritura → 200 | Devolver 500; implementar o quitar "Pantalla" |
| L16 | BonVino | Tests: solo `contextLoads` | Baja | `PpaiApplicationTests.java` | No cubre el ranking | Agregar tests de L10-L12 |
| L17 | n8n Trivia | **7 de 23 tests fallan**: esperan 5 preguntas y el juego tiene 9 | Media | `trivia-telegram-n8n/tests/trivia.test.js` (tests 11, 13, 15, 16, 17, 20, 23: "Pregunta 1/5" vs "1/9") | `node --test tests/trivia.test.js` → 16 ok, 7 fallan | Actualizar los tests a 9 preguntas (o parametrizar) |

Sin hallazgos de lógica evaluables: IA (notebooks), DevOps, Charla IA (no hay reglas de dominio documentadas), laboratorios.

## 3. Estado de los fixes (aplicados el 2026-12-06, sin commit)

| Hallazgo | Estado |
|---|---|
| L1, L2, L4, L7, L8 (Agencias) | Aplicado: valida licencia y restricción (409), 404/400/409 en vez de 500, no alerta sin prueba en curso ni sin config de la agencia, no finaliza dos veces, `en-curso` devuelve `id`. Verificado con build; **sin pruebas funcionales** (necesitan token de Keycloak) |
| S7 (Agencias) | Aplicado: `en-curso` y `finalizar` exigen EMPLEADO (401 sin token, verificado); el gateway bloquea con 403 los teléfonos (verificado). Notificaciones sigue abierto porque Pruebas la llama sin token |
| L10, L11, L12, L15 (BonVino) | Aplicado y verificado por API: período invertido → 400; reseña en período ya no depende de la última; filtra por el tipo elegido (`amigos` → `amigo`); errores con código HTTP |
| L17 (Trivia) | Aplicado: tests dependen de `PREGUNTAS`; 23/23 pasan |
| S14, S18 | Aplicado: `debug` solo con `FLASK_DEBUG=true` (EscapeRoom y Banco sin tocar) |
| S5 | Aplicado: token de Postman reemplazado por `{{token}}` (sigue en el historial) |
| S11 | Parcial: `npm audit fix` en Charla IA, de 10 vulnerabilidades a 1 moderada (`qs`) |
| L5, L6 (Agencias) | Aplicado: los incidentes se guardan en la tabla `Incidentes` (creada y verificada en la base) y se alerta solo al cruzar el límite, sin repetir por la misma posición. Sin prueba funcional (requiere token de Keycloak) |
| L13, L14 (BonVino) | Aplicado: el tipo de reseña viaja por parámetro (sin estado compartido) y el ranking desempata por nombre. Verificado por API |
| S6 | Aplicado: fila 1 de `Interesados` en `Agencias/agencia.db` anonimizada (nombre y documento ficticios). Respaldo del original en `Desktop\Portafolio\respaldos\`. El dato real sigue en el historial de git |
| S12 | Aplicado: `helmet` (sin CSP, por los scripts en línea del laboratorio), CORS cerrado por defecto (`CORS_ORIGINS`) y límite de 60 pedidos/min por IP a `/api`. Verificado: sin cabecera CORS para un origen ajeno |
| S15 | Aplicado: CORS con origen explícito (`CORS_ORIGIN` / `CORS_ORIGINS`, por defecto el propio panel) en nginx, API y notificaciones de DevOps (Docker) y CI-CD. Sin probar el stack completo |
| S17 | Aplicado en DevOps (Docker): `db` corre como `mysql` y `nginx` como `nginx` en el puerto 8080 (compose publica `80:8080`). Probados solos: arrancan y responden |
| S4 | **Falso positivo**: las "claves" del workflow son marcadores (`TU_OPENWEATHER_KEY`, `TU_AVIATIONSTACK_KEY`). No hay clave real |
| S2 | Aplicado: `shadow.pem` movida a `Desktop\Portafolio\respaldos\` (fuera del repo). Si se usó para algo real, rotarla |
| L3 | **Aplicado**: posición inicial y origen del reporte de km salen de `APIExternaService.coordenadasAgencia()` (fallback a las coordenadas anteriores). Compila y el servicio arranca healthy; el flujo con token Keycloak no se probó |
| L16 | **Aplicado**: `RankingVinosTest` (8 tests: reseña fuera del período, tipo, extremos inclusivos, desempate, top 10); 8/8 en Maven vía Docker |
| L9 | **Aplicado**: decisión documentada en `ObtenerDistancia.java` (comentario; sin cambio de lógica) |
| S1, S3 | **Resuelto (2026-12-06)**: el autor rotó los 2 tokens de Telegram y los JWT de n8n. Los `.env` locales deben tener los valores nuevos |
| S19 | **Aplicado**: el compose original de HackerTech publica solo en `127.0.0.1:5000` |
| S21 | **Aceptado**: las `.db` versionadas son intencionales (decisión del autor) |


## 4. Revisión de UX/accesibilidad (2026-12-06)

Revisado en código (sin capturas) contra las pautas de movimiento con propósito, `prefers-reduced-motion` y componentes inclusivos:

- **Aplicado**: `MotionConfig reducedMotion="user"` en `main.jsx` (las animaciones de framer-motion ignoraban la preferencia; el CSS solo cubría las CSS); aviso para lectores de pantalla en los enlaces que abren pestaña nueva.
- **Ya cumplía**: menú modal con foco inicial, `inert` del fondo, cierre con Escape y devolución de foco; `:focus-visible` global; Lenis desactivado con reduced-motion y en táctil; botón de cierre de 44 px.
- **Sin tocar**: duraciones de `Reveal` (0,85 s, curva expo-out) y estilo visual, por ser decisiones de diseño del autor.

## 5. Dependencias (Trivy en Docker, 2026-12-06)

Alcance: severidad HIGH/CRITICAL, todas las carpetas salvo `Agencias` y `BonVino/Backend` (Java), que **no se pudieron escanear**: Maven Central bloqueó la IP por rate limit al resolver los POM. Reintentar más tarde o con `mvn dependency:resolve` previo.

| Manifiesto | CRITICAL | HIGH |
|---|---|---|
| `Banco (Seguridad)/requirements.txt` (vulnerable a propósito) | 1 | 5 |
| `EscapeRoom…/banco_app/requirements.txt` (vulnerable a propósito) | 4 | 34 |
| `BonVino/Frontend/package-lock.json` (CRA) | 7 | 110 |
| `DevOps (Docker)/web/package-lock.json` y copia en CI-CD | 6 | 93 |
| `DevOps (Docker)/notifications/requirements.txt` y copia en CI-CD | 1 | 12 |
| `Charla IA/package-lock.json` | 0 | 10 |
| `DoctaCar/web/package-lock.json` | 0 | 1 |

Notas: la mayoría de los `package-lock` son de `react-scripts` (herramientas de build, no corren en producción). `python-jose` y `ecdsa` no tienen versión corregida. No se aplicó ninguna actualización: subir versiones mayores puede romper los proyectos.

## 6. Stack DevOps (Docker) completo (2026-12-06)

Levantado con `docker-compose.local.yml` (nuevo: `build` por servicio, proxy en `127.0.0.1:80`, volumen propio). 5/5 healthy; crear y listar tareas por el proxy funciona; CORS devuelve `http://localhost` y no el origen ajeno. Hallazgos: el `db_data` existente (`todos-db-data`) es de MySQL 8.0 y el Dockerfile usa `mysql:9.4` (no abre; se usa `todos-db-data-m94`); la API corre con el servidor de desarrollo de Flask; MySQL avisa de root con contraseña vacía en la inicialización.

## 7. Lighthouse (2026-12-06, medido por el autor en Chrome)

| | Rendimiento | Accesibilidad | Mejores prácticas | SEO |
|---|---|---|---|---|
| Escritorio | 100 | 96 | 100 | 91 |
| Móvil | 92 | 96 | 100 | 91 |

Móvil: FCP 2,0 s, LCP 3,0 s, TBT 110 ms, CLS 0. Corregido: contraste del texto de la franja superior del hero (3,77:1) y del pie (2,81:1), subidos de `fg/55` y `fg/45` a `fg/70`; `robots.txt` inexistente (el servidor devolvía el `index.html`), se agregó uno válido. Sin tocar: JavaScript sin usar (~90 KiB, framer-motion), mapas de código fuente ausentes y CSS que bloquea el render (150 ms en móvil). **Re-medido en móvil tras los arreglos: rendimiento 93, accesibilidad 100, mejores prácticas 100, SEO 100** (LCP 2,9 s, TBT 60 ms, CLS 0). Escritorio sin re-medir.

axe DevTools (ejecutado por el autor, 2026-12-06): **0 problemas**. Con accesibilidad 100 en Lighthouse móvil queda sin hallazgos automáticos; falta solo la prueba manual con teclado y lector de pantalla.

## 8. Actualización de dependencias (2026-12-06)

- **Aplicado** `DevOps (Docker)/notifications` y su copia en CI-CD: `fastapi` a la última 0.x (con `starlette` resuelto por pip, ya sin pin), `pymongo` 4.18.3, `orjson` 3.11.6, `python-multipart` 0.0.22, `black` 26.10.1; se quitaron `python-jose` y `ecdsa` (no se importan y no tienen versión corregida). Imagen reconstruida: healthy.
- **Aplicado** `Charla IA`: `multer` 2.x; el servidor arranca y responde. Queda 1 vulnerabilidad moderada (`qs`).
- **No se tocó (a propósito)**: `Banco (Seguridad)` y `EscapeRoom` (vulnerables a propósito) y el frontend de `DoctaCar` (pedido del autor). Los `react-scripts` de `BonVino/Frontend` y `DevOps/web` arrastran ~100 alertas de herramientas de build; actualizarlos es un salto mayor.
- **Java (Agencias, BonVino Backend)**: sin escanear; Maven Central sigue bloqueando la IP.

## 9. Diagramas y stack (2026-12-06)

- `StageFlow` (pipelines de 5 proyectos) se leía de izquierda a derecha sin flecha al saltar de fila; ahora se lee en S (serpiente) con flecha ▾ al cambiar de fila y ◂ en filas invertidas. Verificado por DOM en 1024 y 375 px.
- `LayeredDiagram` (10 proyectos): extremos de las flechas medidos contra los bordes de las tarjetas en 1024 y 1440 px, sin desfases.
- Stack: agregados "Research & Planning" (ChatGPT, Gemini) y "Code Assistants" (Claude Code, Codex, Antigravity). Logos de Claude Code y Gemini de simple-icons; los de ChatGPT, Codex y Antigravity son marcas simplificadas propias.
- Índice de proyectos: columna con la categoría de cada uno. No se agregó año ni vista previa flotante: no hay datos de año y el autor había pedido que la portada tuviera solo los nombres.
