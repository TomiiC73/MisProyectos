# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Monorepo de proyectos académicos y personales **independientes** (una carpeta por proyecto, cada uno con su stack, README y compose) más `portfolio-web/`, el sitio que los presenta. No mezclar código entre proyectos.

## Reglas

- **Vulnerables a propósito**: `Banco (Seguridad)` y `EscapeRoomHackerTech - UTNFRC`. No corregir sus vulnerabilidades, correrlos solo en `127.0.0.1` y en red aislada, nunca exponerlos ni publicar soluciones del CTF.
- Todo puerto local se publica solo en `127.0.0.1`. No desplegar nada sin pedido explícito.
- Los commits y pushes los hace el usuario, salvo que pida lo contrario.
- Los `.db` versionados son intencionales.
- No copiar secretos (incluidas URLs con token) a la web ni a imágenes Docker. En contenido público: sin DNI, CUIL, teléfono, dirección ni foto; contacto solo email, GitHub y LinkedIn.
- No inventar logros ni funcionalidades en textos del portafolio.
- No sacar capturas de pantalla del portafolio: verificar por DOM (`read_page`, JavaScript).
- No modificar el frontend de DoctaCar (`DoctaCar/web`) sin pedido explícito.
- `DoctaCar/` tiene reglas propias en `DoctaCar/AGENTS.md` (capas, SQL en `procedures`, commits en español **sin** líneas de coautoría). Leerlas antes de tocarlo.

## Comandos

### Portafolio (`portfolio-web/`, sin tests ni linter)

```powershell
npm ci
npm run dev              # http://127.0.0.1:4000
npm run build            # dist/
npm run gen:diagrams     # regenera src/diagrams/generated desde n8n y GitLab CI
docker compose up -d --build
```

### Conjunto (desde `portfolio-web/`)

```powershell
.\scripts\dev-up.ps1                      # -Only a,b  -Skip a,b  -IncludeVulnerable
.\scripts\dev-down.ps1                    # -Volumes borra datos
.\scripts\ngrok-up.ps1                    # publica en internet; -SoloGateway prueba sin túnel
```

`dev-up` no incluye DoctaCar ni `DevOps (Docker)`; se levantan en su carpeta:

```powershell
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

### Tests por proyecto

```powershell
# BonVino/Backend (igual en Agencias/{Api-Gateway,Notificaciones,Pruebas})
.\mvnw.cmd test
.\mvnw.cmd test "-Dtest=RankingVinosTest"           # una clase; Clase#metodo para uno solo

# DoctaCar/api
uv run ruff check .
uv run ruff format --check .
uv run pytest -q
uv run pytest tests/test_reservas.py -q             # un archivo; -k nombre para uno solo

# DoctaCar/web
npm run lint
npm run typecheck

# Proyectos n8n/trivia-telegram-n8n
npm test
node --test --test-name-pattern="texto" tests/trivia.test.js
```

## Puertos locales

| Servicio | Puerto |
|---|---|
| Portafolio / gateway ngrok | 4000 / 4100 |
| Agencias: API gateway / frontend | 8080 / 8086 |
| BonVino: web / API | 3000 / 8084 |
| HackerBank FIDO2 / vulnerable (opt-in) | 5000 / 5100, 5101 |
| n8n aeropuertos / trivia | 5680 / 5681 |
| DoctaCar: API / web | 8000 / 3001 (más observabilidad, ver su compose) |
| `DevOps (Docker)` | 80 |

El 5678 pertenece a un n8n ajeno a este repo: no tocarlo.

## Arquitectura del portafolio

React 19 + Vite + Tailwind 4 + framer-motion + Lenis, 100% estático (`base: './'`), router por hash (`#/proyecto/<id>`).

Un proyecto se conecta **por su `id`** en cuatro lugares:

1. `src/projects/<Nombre>Project.jsx`: pasa textos a `ProjectShell` y el diagrama (`LayeredDiagram` o `StageFlow`) como hijos. El `number` se escribe a mano y debe coincidir con el orden.
2. `src/projects/index.js`: orden, nombre corto y etiqueta (índice y navegación anterior/siguiente).
3. `public/projects.config.json`: `demoUrl` / `demoEnabled` / `repoUrl`. Se lee en runtime (cambiarlo no requiere recompilar); sin URL no hay botón.
4. `src/demos/index.js` (opcional): demo en el navegador, cargada con `lazy`, para proyectos sin interfaz propia.

- Los diagramas se arman a mano a partir del código real, salvo n8n y pipeline: `scripts/gen-diagrams.mjs` falla si un nodo no cae en exactamente una etapa. Sus JSON se versionan porque el build Docker no ve las otras carpetas; el script asume que el repo se llama `Proyectos`.
- Tema: tokens en `src/index.css` (`:root` y `:root.dark`). `MotionConfig reducedMotion="user"` en `main.jsx`.
- `ngrok/nginx.conf`: el plan gratis da un dominio, así que una cookie elige la demo activa. Reescribe `http://localhost:8084` de BonVino con `sub_filter` y usa su propio `projects.config.public.json` (actualizarlo junto con el local). Las demos vulnerables y los editores n8n no tienen ruta.
- Auditoría de seguridad y lógica, con estado de cada hallazgo: `portfolio-web/docs/AUDITORIA.md`.

## Particularidades

- Agencias y BonVino usan SQLite aunque parte de la documentación mencione MySQL. Las rutas protegidas de Agencias validan JWT contra un Keycloak externo.
- BonVino: el frontend llama fijo a `localhost:8084` y el backend solo acepta CORS de `localhost:3000`.
- Windows: los `.sh` que entran a contenedores necesitan LF (`DoctaCar/.gitattributes`).
- `docker compose` no crea los archivos que se montan: si la ruta no existe, Docker crea una carpeta con ese nombre.
