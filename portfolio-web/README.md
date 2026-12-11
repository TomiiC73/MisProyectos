# Portafolio · Tomás Carrió

Sitio estático (React 19 + Vite + Tailwind 4 + framer-motion + Lenis). Portada con datos personales y, abajo,
solo los nombres de los proyectos; cada proyecto abre su **propia página** (`#/proyecto/<id>`) con descripción,
stack, rol y un diagrama generado desde su código real. Tema claro por defecto y botón de modo oscuro.

## Levantarlo

```powershell
docker compose up -d --build        # http://localhost:4000  (solo 127.0.0.1)
```

Sin Docker: `npm ci && npm run dev` (http://127.0.0.1:4000) o `npm run build` y servir `dist/`.

Todo el conjunto (portafolio + cada proyecto, cada uno con su propio compose):

```powershell
.\scripts\dev-up.ps1                        # portafolio + proyectos (no incluye el HackerBank vulnerable)
.\scripts\dev-up.ps1 -IncludeVulnerable     # suma el HackerBank vulnerable (solo 127.0.0.1)
.\scripts\dev-down.ps1                      # los baja (conserva volúmenes; -Volumes los borra)
```

| Proyecto | URL local |
|---|---|
| Portafolio | http://localhost:4000 |
| Agencia de autos (API Gateway) | http://localhost:8086 (frontend; API en :8080) |
| BonVino (ranking de vinos) | http://localhost:3000 (API en :8084) |
| HackerBank FIDO2 | http://localhost:5000 |
| n8n · Aeropuertos | http://localhost:5680 |
| n8n · Trivia Telegram | http://localhost:5681 |
| HackerBank vulnerable (opcional) | http://localhost:5100 y :5101, solo loopback |

## Estructura

```
src/
  App.jsx                 router por hash: portada o página de proyecto
  components/             Sidebar (barra lateral), NavBar (barra y cajón en celular), TechIcon, Hero, About, Skills, Contact, ProjectIndex (solo nombres), ProjectPage,
                          ProjectShell, ThemeToggle, NavBar, diagram/LayeredDiagram, diagram/StageFlow
  projects/               UN componente por proyecto + index.js (orden y nombres cortos)
  diagrams/generated/     JSON de los diagramas de n8n y del pipeline (los genera scripts/gen-diagrams.mjs)
  data/profile.js         datos del CV (sin DNI, CUIL, teléfono, dirección ni foto)
  lib/                    useProjectsConfig, useRoute, theme
public/projects.config.json   ÚNICO archivo con las URLs de demo y de repositorio
```

## Links de demo y repositorio

`public/projects.config.json` define, por proyecto, `demoUrl` / `demoEnabled` / `repoUrl`. Un botón aparece solo
si su URL no está vacía. Hoy las demos apuntan a `localhost:PUERTO`. Al desplegar, cambiá cada `demoUrl` por la URL
pública: el archivo se lee en runtime, **no hace falta recompilar** (con el compose, `./public/projects.config.json`
está montado dentro del contenedor).

## Diagramas

Se generan desde el código real y quedan versionados: `npm run gen:diagrams` relee los JSON exportados de n8n y los
`.gitlab-ci*.yml` y reescribe `src/diagrams/generated/*.json`. El resto
está escrito a mano en `src/projects/*.jsx` a partir de su `docker-compose`, rutas y servicios.

## Tema

Claro por defecto; el botón de la barra lateral alterna a oscuro y recuerda la elección (`localStorage`). Paleta complementaria:
**ember** (naranja rojizo) para acentos de titulares y números, **lagoon** (azul petróleo) para etiquetas e información
secundaria. Los tokens están en `src/index.css` (`:root` y `:root.dark`).

## Ubicación

Vive en `Proyectos\portfolio-web`. Cada proyecto tiene su propio compose dentro de su carpeta (`Agencias`,
`BonVino`, `Proyectos n8n\...`; `HackerTech - UTNFRC` y `Banco (Seguridad)` usan `docker-compose.local.yml`
para no pisar los archivos existentes). `scripts/` tiene `dev-up` y `dev-down`. La puerta de entrada de ngrok
(`scripts/ngrok-up.ps1`, `ngrok/`) vive ahora acá; `Desktop\Portafolio` se borró. Al correr `scripts\ngrok-up.ps1` se recrea el contenedor `ngrok-gateway` desde esta carpeta.

## Mostrarlo con ngrok

```powershell
.\scripts\dev-up.ps1
```

```powershell
.\scripts\ngrok-up.ps1
```

Requiere tu authtoken ya cargado (`ngrok config add-authtoken <token>`). Compartí la URL `Forwarding`; Ctrl+C la baja.
El plan gratis da un solo dominio, así que el gateway (`127.0.0.1:4100`) elige la demo activa con una cookie; el botón
"← Portafolio" vuelve al sitio. Una demo activa por navegador a la vez. El HackerBank vulnerable no se publica.
Los editores n8n no se publican (sin botón de demo; su página tiene la demo web). El plan gratis muestra un aviso de ngrok en la primera visita.

## Despliegue (pendiente de tus decisiones)

El portafolio es un sitio estático: `npm run build` genera `dist/` (rutas relativas, `base: './'`) y sirve en cualquier
hosting estático, o con la imagen del `Dockerfile` (nginx sin root, puerto 8080).

1. Elegir dónde hostear el sitio (Vercel, Netlify, GitHub Pages, Cloudflare Pages o una VM con la imagen Docker).
2. Elegir dónde correr los backends de las demos (VM con `docker compose`, Azure, Railway, Fly.io...). Cada proyecto
   tiene su `docker-compose.yml`; el portafolio no depende de ellos para renderizar.
3. Reemplazar las `demoUrl` por URLs públicas en `projects.config.json` y ajustar CORS donde corresponda
   (BonVino: el backend acepta solo `http://localhost:3000` y el frontend llama fijo a `http://localhost:8084`;
   hay que parametrizarlo en el código de ese proyecto antes de publicarlo).
4. **No publicar** el HackerBank vulnerable (RCE, OAuth2 y JWT débiles a propósito): sin demo ni repo en la web.
5. Agencias valida JWT contra el Keycloak de la UTN (`KEYCLOAK_ISSUER_URI` en `../docker/agencias/.env`); las rutas protegidas
   necesitan ese servicio externo o uno propio.
6. n8n: Ollama (LLM de NOTAMs) y Telegram (webhook HTTPS público) no están incluidos; las credenciales se cargan a mano
   en cada n8n. No se versionan claves.

## Despliegue en la nube (sin desplegar todavía)

1. **Sitio estático**: `docker build -t portafolio-web .` produce una imagen nginx sin root (puerto 8080), o `npm run build` y subir `dist/` a cualquier hosting estático.
2. **URLs de demo**: editar solo `public/projects.config.json` (se lee en runtime, sin recompilar). Hoy apuntan a `localhost`. Un botón aparece únicamente si su URL no está vacía.
3. **Backends** (Agencias, BonVino, n8n, FIDO2): cada uno se levanta con su `docker compose` y necesita su propio host. Sin `.env` reales en las imágenes: copiar cada `.env.example`.
4. **Nunca publicar** `Banco (Seguridad)` ni `EscapeRoom` (vulnerables a propósito) ni sus demos.
5. `og:image` en `index.html` es relativa: poner la URL absoluta del dominio final.

### Decisiones pendientes (tuyas)
- Dónde alojar los backends (VPS, Render, Fly.io, etc.) y cuáles dejar con demo pública.
- Dominio y HTTPS; Keycloak real para que Agencias acepte tokens (hoy depende del issuer de UTN).
- DoctaCar: falta la carpeta del proyecto (no está en `Proyectos`).
- Aplicar los fixes de `docs/AUDITORIA.md` (seguridad y lógica) y rotar los secretos listados.
- Agencias y BonVino: migrar a MySQL o corregir el README (hoy usan SQLite).
- (Hecho) Subcarpeta `CD)` renombrada a `CD` con `git mv`; sin commit.
- Limpiar los datos personales de `agencia.db`.
