# portfolio-lab

Tres propuestas de portafolio con el mismo contenido, para elegir estilo. No reemplaza a `portfolio-web/`.

| Ruta | Propuesta | Idea |
|---|---|---|
| `#/a` | El resaltador | Un documento con tres profundidades (30 segundos, 3 minutos, a fondo). Resaltado = importante, tachado = descartado y por qué. `#/a?t=30` abre directo la versión corta. |
| `#/b` | Mapa de subte | Cinco líneas, 15 estaciones. Se pega una búsqueda laboral y el mapa ilumina los proyectos que la cubren (se procesa en el navegador). |
| `#/c` | La prueba | Un filtro de IA que se deja engañar por texto oculto y cuatro simulaciones basadas en reglas del código real. |

## Comandos

```powershell
npm ci
npm run dev        # http://127.0.0.1:4001
npm run build      # dist/
npm test           # lógica del buscador (B) y de las simulaciones (C)
```

## Dónde está cada cosa

- `src/content/`: datos compartidos. `proyectos.js` (los 15, agrupados por área), `profile.js` (perfil y tecnologías), `enTusPalabras.js` (campos para escribir a mano).
- `src/variants/<propuesta>/`: cada propuesta, con su CSS y su carga diferida.
- `src/lib/`: ruta por hash, buscador (`match.js`) y simulaciones (`simulaciones.js`), con sus tests.
- `public/cv/`: CV para la web, sin teléfono ni foto.

## Reglas de contenido

- Nada sin fuente: cada dato sale del CV, de los `*Project.jsx` de `portfolio-web` o de los ADR y READMEs de cada proyecto.
- Contacto público: solo email, GitHub y LinkedIn.
- Las simulaciones de C están rotuladas como tales y no llaman a ningún servidor.
