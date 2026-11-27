# TPI IA 2026 — Comprensión visual de escenas

Pipeline OWLv2 → SAM2 → SceneJSON → preguntas (determinista + LLM). Contexto completo, reglas y convenciones en [CLAUDE.md](CLAUDE.md); enunciado en [docs/](docs/).

## Puesta en marcha (una vez por máquina)

1. Clonar el repo (privado) y entrar a la carpeta.
2. Descargar los datos: en la competencia de Kaggle → **Data** → **Download All**, y descomprimir el zip dentro de `data/`. Tiene que quedar `data/development/`, `data/tpi_ia_2026_competition_public/`, `data/tpi_2026_qa_public/`, `data/scene_schema.json` y `data/sample_submission.csv`.
3. Crear el entorno (Windows / PowerShell; en Linux/Mac usar `.venv/bin/python`):

```powershell
py -3.12 -m venv .venv
```

```powershell
.venv\Scripts\python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128
```

(`cu128` para RTX serie 50; para series 20/30/40 usar `cu126`.)

```powershell
.venv\Scripts\python -m pip install -r requirements.txt
```

4. Limpiar las salidas de la notebook automáticamente al commitear (evita conflictos en git):

```powershell
.venv\Scripts\nbstripout --install
```

5. Verificar la GPU (tiene que imprimir `True`):

```powershell
.venv\Scripts\python -c "import torch; print(torch.cuda.is_available(), torch.cuda.get_device_name(0))"
```

## Uso

- **Local:** abrir `TPI_IA_2026P_XX.ipynb` en VS Code (extensión Jupyter, kernel `.venv`) o con `.venv\Scripts\python -m jupyter notebook`. Para pruebas rápidas poner `CFG["dev_limit"] = 10`.
- **Kaggle (versión oficial):** en la competencia → **Code** → **New Notebook** → **File → Import Notebook**. En **Settings**: GPU T4 + Internet ON. **Run All** y **Save Version** con todas las salidas. Nombre: `TPI_IA_2026P_[nro_de_grupo]`.
- **Validar la entrega:** `.venv\Scripts\python tools/validate_submission.py outputs/submission.csv data` (o `/validar-entrega` en Claude Code).

## Claude Code en el equipo

La carpeta `.claude/` y `CLAUDE.md` están versionadas para que todos trabajen con el mismo contexto y reglas. Skills disponibles:

| Comando | Para qué |
|---|---|
| `/validar-entrega` | Chequea `submission.csv` contra el esquema y el benchmark |
| `/registrar-experimento` | Agrega un experimento a `EXPERIMENTOS.md` |
| `/revisar-reglas` | Audita la notebook contra las reglas del TPI (fuga de anotaciones, LLM, contrato) |

Preferencias personales (permisos extra, etc.) van en `.claude/settings.local.json`, que no se versiona.

## Flujo git

- `main` siempre ejecutable. Una rama por tarea, PR para mergear.
- Coordinar quién toca qué sección de la notebook para evitar conflictos en el `.ipynb`.
- Cada experimento queda en `EXPERIMENTOS.md`; cada decisión adoptada, en `REPORTE.md`.
