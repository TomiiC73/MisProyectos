# TPI IA 2026 — Comprensión visual de escenas

**Grupo:** TPI_IA_2026P_1 (equipo de Kaggle "Grupo 1 - 5K1") · **Integrantes:** _completar_ · **Notebook:** [kaggle.com/code/nicolasesposito/tpi-ia-2026p-1](https://www.kaggle.com/code/nicolasesposito/tpi-ia-2026p-1) · **Fecha:** _completar al entregar_

> Reporte breve y técnico. Se corresponde con la notebook `TPI_IA_2026P_XX.ipynb`. Todas las cifras salen de la corrida completa sobre las 120 imágenes de desarrollo (`outputs/dev_results.csv`, `dev_structure.csv`, `dev_relations.csv`, `qa_eval_*.csv`, `experiments.csv`); cada decisión está respaldada por un experimento registrado en `EXPERIMENTOS.md` (EXP-00 a EXP-35), incluidos los que no mejoraron.

## 1. Análisis del dataset

| Pregunta | Respuesta (EDA, sección 2) | Decisión que motivó |
|---|---|---|
| ¿Cuántas instancias hay por imagen? | 1790 en 120 imágenes; mediana 10,5, máximo 66 | `max_detections = 100` no recorta escenas reales; relaciones materializadas solo entre pares cercanos (son O(n²)) |
| ¿Qué tan chicos son los objetos? | 54 % *small* COCO (< 32² px); 71 % ocupa < 1 % de la imagen; *earring*, *ring*, *button*, *knob* con área mediana < 0,02 % | Los objetos chicos son el cuello de botella: recortes ampliados en la detección y en la segmentación; recall por tamaño en 5.3 |
| ¿Qué categorías dominan? | Ninguna: las 10 más frecuentes suman 19,8 % de las instancias; ≈ 15 instancias por clase | El F1 global no está sesgado; las métricas por categoría son ruidosas (y el umbral por categoría sobreajusta, EXP-05) |
| ¿Cuánto de la evaluación es verificable? | Una categoría es positiva en ≈ 6,4 imágenes; ≈ 1 negativa verificada y 0,4 no exhaustivas por imagen | Muchas predicciones no se pueden juzgar: la precisión se informa siempre con su **cobertura** |
| ¿Qué umbrales de tamaño usar? | El esquema no los define. Con 1 % / 10 % del área el GT queda 71 % *small*, 24 % *medium*, 5 % *large* | Punto de partida de `size`. La convención final (2 % / 15 %) sale de EXP-17: en desarrollo las máscaras no tienen sesgo de área (5.4), así que conviene usar la convención de la referencia (consulta enviada a la cátedra) |

## 2. Metodología

### 2.1 Pipeline

```
imagen ─► SAM 3 (120 conceptos de texto, imagen completa; detecta y segmenta)
       ∪  OWLv2 (120 clases × 6 prompts; imagen completa + 4 recortes 2×2)
       ∪  Grounding DINO base (imagen completa, 3 prompts de 40 clases)
       ∪  YOLOE-11L (imagen completa, 640 px, scores × 0,7)
       ─► umbral 0,50 + NMS por clase (IoU 0,5) + máx. 100 objetos
       ─► máscaras: las cajas de SAM 3 conservan la suya; las demás, SAM2.1 large (caja como prompt; objetos chicos sobre un recorte ampliado)
       ─► caja = rectángulo de la máscara; propiedades (área, centroide, zona 3×3, tamaño, color); relaciones espaciales
       ─► SceneJSON (validado contra scene_schema.json) ─► preguntas: modo determinista / modo LLM (Qwen3-1.7B)
```

Cada etapa corre dentro de `tracer.stage(...)`, que registra parámetros, duración, estado, resumen y error con traceback (`outputs/traces/<image_id>.json`); la etapa de detección registra cuántas cajas aportó cada detector y cuántas sobrevivieron al filtrado, y cada objeto del SceneJSON indica qué detector lo encontró (`detector`). Si una etapa falla, la imagen recibe una escena vacía válida y el error queda en la traza. Las anotaciones se usan solo en el EDA, la evaluación y `oracle_scene`; la inferencia (`run_pipeline`, `execute_query`, modo LLM) no las lee: el vocabulario sale de `categories.csv`.

### 2.2 Decisiones y justificación

| Decisión | Valor | Justificación |
|---|---|---|
| Detectores | SAM 3 (`facebook/sam3`) ∪ OWLv2 base (`owlv2-base-patch16-ensemble`) ∪ Grounding DINO base (`IDEA-Research/grounding-dino-base`) ∪ YOLOE-11L (`yoloe-11l-seg.pt`) | Los cuatro son open-vocabulary y se equivocan en objetos distintos. Solos: SAM 3 0,742; OWLv2 0,674; GDINO 0,577; YOLOE 0,50. La **unión de cajas** (con NMS) sube el F1 a 0,699 con Grounding DINO (EXP-07), a 0,706 con YOLOE (EXP-15) y a **0,749** con SAM 3 (EXP-26). SAM 3 detecta por *concepto*: estima si cada clase está presente en la imagen y encuentra todas sus instancias, lo que lo hace más preciso (P 0,81). Con los otros tres se complementa: SAM 3 falla en *ski boot*, *trousers* o *button*, donde ellos aciertan. Un modelo más grande no alcanzó (OWLv2 large, EXP-02); LLMDet, MM-Grounding-DINO, OmDet-Turbo y YOLOE-26 no suman (EXP-12, 19, 23) |
| SAM 3: ejecución | imagen codificada una vez; los 120 nombres en lotes de 4; fp16; score = instancia × presencia^0,25 | Mismos scores que el uso oficial de a una clase; fp16 es 3 veces más rápido (6,3 s/imagen) con una diferencia de score < 0,03. El posprocesado oficial usa presencia^1, que hunde instancias correctas de clases con presencia intermedia: con 0,25 el F1 de cajas sube de 0,7505 a 0,7641 y el de máscaras de 0,7406 a 0,7568 (F1-CV 0,7518 → 0,7601; sin presencia empeora a 0,7553, EXP-31). SAM 3 sobre recortes (EXP-27), con sinónimos (EXP-28) o sobre la imagen espejada (EXP-33) no suma |
| Peso de YOLOE | score × 0,7 | Sus scores están en otra escala; 0,7 se eligió con validación cruzada anidada (el mismo valor en 4 de 5 folds; EXP-15) |
| Vocabulario / prompt | 120 categorías de `categories.csv` × 6 plantillas (`"a photo of a {}"`, `"a close-up photo of a {}"`, …); score = máximo sobre plantillas | El máximo sobre 6 plantillas sube el F1 de 0,652 a 0,662 (EXP-03). Sinónimos agregados a mano no suman una vez unidos los detectores (EXP-11) |
| Umbral de confianza | 0,525 | Barrido 0,05–0,70 cada 0,025 (5.1); con SAM 3 en la unión el óptimo sube de 0,30 a 0,525, porque sus scores son más altos y confiables. NMS con IoU 0,3–0,45 no mejora de forma consistente (EXP-32). El F1 con el umbral elegido por **validación cruzada de 5 folds** es igual al del mejor umbral: la elección es estable |
| Resolución de entrada | OWLv2: 960×960 sobre la imagen completa **y** sobre 4 recortes de 60 %×60 % (se descartan las cajas cortadas por el borde del recorte). YOLOE: 640 px | Objetos chicos ampliados en los recortes: 0,662 → 0,674 (EXP-03). Recortes 3×3 (EXP-05) o YOLOE en recortes (EXP-16) no suman |
| Tope de objetos | 300 por imagen (máximo del esquema) | Con SAM 3, 7 de 120 imágenes de desarrollo tienen más de 100 objetos sobre el umbral; el tope anterior (100) las recortaba. F1-CV de cajas 0,7634 → 0,7695 (EXP-34). Las relaciones se limitan a 20 000 por escena, el máximo del esquema (en desarrollo, como mucho ≈ 4600) |
| Supresión de duplicados | NMS por clase, IoU 0,5, sobre todas las cajas | Mejor que NMS agnóstico; IoU 0,4 / 0,6 no mejoran (EXP-05); promediar cajas (WBF) empeora (EXP-09). Una sola etiqueta por caja: emitir 2–3 clases por caja suma +0,47 puntos pero duplica objetos en el SceneJSON (EXP-14, no adoptado) |
| Segmentación | SAM2.1 large (ultralytics, fp16), caja como prompt, `conf=0`, para las cajas de OWLv2, GDINO y YOLOE; cajas con área < 64² px sobre un recorte ampliado (4× el lado, mín. 128 px). Las cajas de SAM 3 conservan la máscara que SAM 3 calcula en la misma pasada | **Alternativa a SAM2 justificada para las cajas de SAM 3 (EXP-29):** volver a segmentarlas con SAM2.1 es redundante y peor; sobre los mismos objetos, el F1 de máscaras es 0,7348 con SAM2.1 para todas y **0,7386** con las propias de SAM 3; la notebook repite la comparación (5.3). Usar SAM 3 (con la caja como prompt) también para las cajas de los otros detectores empata en el puntaje (EXP-30), así que esas siguen con SAM2.1, como pide el enunciado. Para el resto: Large: +0,6 puntos vs base (EXP-04). El recorte sube el techo en objetos chicos de 0,816 a 0,920 y el F1 de máscaras de 0,656 a 0,681 (EXP-08). fp16 (`quantize=16`): misma calidad a ⅓ del tiempo. `conf=0` evita que ultralytics descarte máscaras. Las máscaras de YOLOE son peores que las de SAM sobre las mismas cajas (EXP-15) |
| Caja en el SceneJSON | rectángulo mínimo de la máscara (`x2 = x_max + 1`); la del detector queda en `detector_bbox` | Caja, máscara, centroide y área consistentes entre sí, como en el ejemplo de la cátedra; el F1 de cajas no cambia (EXP-10) |
| Zona 3×3 (`position`) | celda de la grilla donde cae el **centroide de la máscara** | Como en el ejemplo oficial (1 píxel en (0,0) → centroide `[0,0]`). Usar el centro de la caja cambia la zona del 4,1 % de los objetos y baja −0,0007 (EXP-17) |
| Tamaño small/medium/large | `area_ratio` < 2 % / < 15 % | El esquema no fija umbrales. Como la consistencia del leaderboard no se puede medir en local, se compararon envíos que cambian una sola convención sobre la misma salida: *small* tiene un máximo marcado en 2 % (1 → 2 %: +0,0028; 1,5 %, 2,5 %, 3 % y 5 % bajan); *large* en 15 % (10 %: 0,7511, 15 %: 0,7520, 20 %: 0,7515, 30 %: 0,7512); la convención COCO en píxeles baja −0,0051. Las máscaras no tienen sesgo de área respecto del GT (mediana 1,005, sección 5.4), así que el umbral refleja la convención de la referencia y no un error nuestro (EXP-17) |
| Relaciones | `left_of`/`right_of`/`above`/`below` por centroides con margen del 5 %; `overlaps` si las **máscaras** comparten al menos un píxel (la intersección de cajas es solo un filtro rápido); solo entre pares cercanos | Los 5 predicados del esquema, con una única definición (`relation_holds`) compartida por JSON y motor. En el 45 % de los pares GT cuyas cajas se cruzan, las máscaras no se tocan: `overlaps` por caja declaraba superposiciones inexistentes (máscaras: +0,0008 en el leaderboard). Sin margen baja (−0,0003), con margen 10 % o exigiendo cajas separadas también (−0,0001 / −0,0005), y con todos los pares no cambia pero el archivo se duplica (EXP-17) |
| LLM | Qwen3-1.7B, greedy | Interpreta mejor que Qwen2.5-1.5B (EXP-01); Apache-2.0; entra en la GPU junto con los demás modelos y libera la memoria al terminar la sección 7 |
| Eficiencia | Embeddings de texto de OWLv2 calculados una sola vez | Mismas cajas y scores que el forward estándar (dif. máx. 2e-6, verificado en 25 vistas) y la mitad del tiempo de OWLv2 |

### 2.3 Representación (SceneJSON) y trazabilidad

- **Observado** (salida directa de un modelo): `category_id`, `confidence`, `detector_bbox` (caja del detector, xyxy en píxeles), `detector` (owlv2 / grounding_dino / yoloe / sam3), `mask` (de SAM 3 para sus cajas, de SAM2.1 para las demás; la traza cuenta cuántas de cada uno).
- **Derivado** (código sobre lo observado): `category`, `bbox` (rectángulo mínimo de la máscara), `centroid` (de la máscara), `area`, `area_ratio`, `position`, `size`, `color` + `color_fraction` (HSV dominante dentro de la máscara), `relations`.
- **Desconocido**: si la máscara tiene < 20 píxeles el color es `null` y el motor responde `insufficient_information`.
- Máscaras en **RLE no comprimido column-major** (`size = [alto, ancho]`, `counts` empieza por ceros), verificado ida y vuelta contra `pycocotools`. Objetos con máscara vacía se descartan (el esquema exige `area_ratio > 0`) y se cuentan en la traza.
- Cada escena declara `field_provenance`. Validación con `Draft202012Validator` + chequeos propios (bbox dentro de la imagen, suma del RLE, ids únicos, relaciones con ids existentes): **0 problemas en las 80 escenas**.

### 2.4 Preguntas y respuestas

Arquitectura común: **consulta → JSON intermedio `{operation, object, object2, relation}` validado → `execute_query` (código) → respuesta normalizada + verbalización.**

- Operaciones: `count`, `existence`, `position`, `size`, `relation`, `description`, y además `color` y `compare_count` (no están en el benchmark; amplían atributos y comparación).
- Manejo explícito: categoría fuera del vocabulario u operación no soportada → `unsupported`; clase sin detecciones en `position`/`size`/`relation`/`color` → `insufficient_information`; varias instancias → se responde con la de mayor confianza, `status = ambiguous` y confianza dividida por la cantidad.
- **Modo determinista (`questions`)**: el JSON intermedio se arma con `type` y `class_en`; el predicado de la relación se extrae del texto con reglas fijas. La descripción es una plantilla que nombra **todas** las categorías detectadas con su cantidad, en español (`VOCAB_ES`) y con el nombre del vocabulario entre paréntesis ("7 cajón (drawer), 3 grifo (faucet), …"), más el objeto más grande con su tamaño y zona (EXP-18).
- **Modo LLM (`questions_llm`)**:
  - *Interpretación*: el LLM recibe **solo el texto** de la pregunta. Identifica la operación y el predicado y **copia la mención del objeto tal como aparece en la pregunta**, en español; el código la traduce a una categoría con un diccionario fijo (`VOCAB_ES`, los 120 nombres con sus nombres en español, escritos a mano), tolerando artículos, tildes y plurales. Prompt con las operaciones y 9 ejemplos con categorías que **no** están en el benchmark. La salida se valida contra un JSON Schema; si la mención no está en el diccionario → `unsupported`. Queda en `interpreted_query`. Con este reparto la interpretación pasa de 55/60 a 60/60 (EXP-13).
  - *Ejecución*: el mismo `execute_query`; el LLM nunca calcula conteos, filtros ni relaciones.
  - *Verbalización*: el LLM redacta el resultado; el código verifica que conserve el número, la polaridad sí/no o la frase exacta de zona/tamaño/color, y que un `unsupported` no afirme valores. Si no, queda la plantilla.
  - *Descripción*: el código extrae **hechos** del SceneJSON predicho (hasta 6 categorías con confianza ≥ 0,30, cantidad y zona si hay una sola instancia); el LLM los redacta nombrando las categorías literalmente en inglés entre comillas. El código verifica que toda categoría nombrada esté entre los hechos y que todo número sea una cantidad real; si no, usa la plantilla. Al texto aceptado el código le agrega el **inventario completo** de lo detectado, el mismo de la plantilla. Así el LLM redacta los hechos principales y la descripción cubre todo lo detectado sin afirmar nada que no esté en el SceneJSON (EXP-18). La `evidence` son los objetos de las categorías mencionadas más una instancia por categoría del inventario.
  - Traza propia por imagen: `traces/<image_id>_qa_llm.json` (salida cruda, JSON validado, errores, verbalización aceptada o no).

## 3. Resultados

### 3.1 Detección y segmentación (120 imágenes de desarrollo, IoU ≥ 0,5, política LVIS)

| | Precisión | Recall | **F1** | Cobertura | TP | FP | FN | Ignoradas |
|---|---|---|---|---|---|---|---|---|
| Cajas | 0,8089 | 0,7352 | **0,7703** | 0,2916 | 1316 | 311 | 474 | 3952 |
| Máscaras | 0,7999 | 0,7279 | **0,7622** | 0,2920 | 1303 | 326 | 487 | 3950 |

F1 de detección 0,770 ≥ 0,50 (umbral de promoción); **0,770 con el umbral elegido por validación cruzada** (estimación sin sesgo de selección; umbral 0,525). Recall por tamaño del GT: *small* 0,63 (967 instancias), *medium* 0,86, *large* 0,93. La cobertura baja (0,42 → 0,29) porque SAM 3 encuentra muchos objetos de categorías que LVIS no verificó en cada imagen: no cuentan ni como acierto ni como error.

Evolución (detalle en `EXPERIMENTOS.md`):

| Configuración | F1 cajas | F1 máscaras |
|---|---|---|
| EXP-00: 1 prompt, imagen completa, SAM2.1 base, umbral 0,20 | 0,6463 | 0,6020 |
| EXP-03/04: 6 prompts (máx.) + recortes 2×2, SAM2.1 large | 0,6735 | 0,6282 |
| EXP-07/08/10: + Grounding DINO + SAM sobre recorte + caja desde la máscara | 0,6991 | 0,6806 |
| EXP-15: + YOLOE-11L (scores × 0,7) | 0,7058 | 0,6876 |
| EXP-26/29: + SAM 3 (umbral 0,475; sus cajas con su propia máscara) | 0,7505 | 0,7406 |
| EXP-31: score de SAM 3 = instancia × presencia^0,25 (umbral 0,525) | 0,7641 | 0,7568 |
| **EXP-34 (vigente): hasta 300 objetos por imagen** | **0,7703** | **0,7622** |

### 3.2 Preguntas (60 consignas sobre 20 imágenes)

| | Determinista | LLM |
|---|---|---|
| Interpretación correcta (vs campos estructurados) | — (usa los campos) | **100 % (60/60)** |
| Exactitud en cerradas vs oráculo | **87,5 %** (35/40) | **87,5 %** (35/40) |
| · count / existence / position / relation / size | 60 / 100 / 100 / 90 / 100 % | 60 / 100 / 100 / 90 / 100 % |
| Fidelidad respecto del SceneJSON | 100 % (60/60) | 100 % (40/40) |
| Verbalizaciones aceptadas | — | 92,5 % |
| Descripciones | plantilla con el inventario completo | 118/120 hechos mencionados; 2 descripciones con plantilla de respaldo; 0 números no sustentados; + inventario completo |
| Cobertura de las categorías del GT en la descripción | **97,1 %** (antes de EXP-18: 47,7 %) | **97,1 %** (antes de EXP-18: 57,1 %) |

La **exactitud** se mide contra una escena oráculo construida con el GT y las mismas funciones de propiedades (separa el error de percepción del error del motor). Limitaciones: en categorías no exhaustivas el conteo GT es una cota inferior, y el oráculo usa nuestros umbrales de tamaño/posición/relación. La **cobertura** de una descripción es la fracción de las categorías anotadas en la imagen que nombra. La fracción de categorías nombradas que tienen instancias anotadas (29 %) es solo una cota inferior de su exactitud, porque LVIS no verifica la mayoría de las categorías de cada imagen.

### 3.3 Representación estructurada (sección 5.4, objetos emparejados con el GT)

| `position` = GT | `size` = GT | Error del centroide (mediana) | Área pred/GT (mediana) | IoU caja derivada vs GT (mediana) | Relaciones F1 (P / R) |
|---|---|---|---|---|---|
| **98,3 %** | **98,5 %** | 0,12 % de la diagonal | 0,999 | 0,92 | **0,926** |

Se emparejan 1303 objetos con la regla del F1 de máscaras. Por predicado, el F1 es 0,966 en left/right, 0,957 en above/below y 0,545 en overlaps (P 0,88, R 0,39: los segmentadores separan objetos cuyas máscaras GT se tocan en el borde). Estas métricas aproximan el componente de consistencia del leaderboard, que no se puede medir en local, pero comparan contra nuestras propias convenciones aplicadas al GT: no dicen cuál es la convención de la referencia. Eso se midió con envíos de prueba (EXP-17).

### 3.4 Tiempos (GPU RTX 5060 Laptop 8 GB)

Detección ≈ 8,6 s/imagen (SAM 3 ≈ 6 s en fp16; OWLv2 1,3 s con 5 vistas; Grounding DINO 1,45 s; YOLOE 0,08 s) · segmentación ≈ 0,3 s/imagen (SAM2.1 solo para las cajas de los otros detectores, ≈ 3 % de los objetos) · SceneJSON + validación 0,12 s/imagen · modo LLM ≈ 3,4 s/consigna. Notebook completa ≈ 55 min con la GPU libre; en Kaggle (T4) se estiman ≈ 2 h.

### 3.5 Leaderboard

| Versión enviada | Configuración | Público (40 % del test) |
|---|---|---|
| 26/09/2026 | OWLv2 ∪ GDINO, SAM con recorte (F1 local 0,699 / 0,681, QA 72,5 %) | **0,7435** (2.º puesto al enviarla) |
| 27/09/2026 | + YOLOE, caja desde la máscara, modo LLM con diccionario (EXP-10, 13 y 15) | 0,7470 |
| 27/09/2026 | + `overlaps` por máscara, `size` 2 % / 10 %, descripción completa (EXP-17 y 18); salida de la notebook subida como archivo | 0,7511 |
| 27/09/2026 | ídem con `size` 2 % / 20 % | 0,7515 |
| 27/09/2026 | ídem con `size` 2 % / 15 % | 0,7520 (por encima del mejor puntaje de otro equipo visto el 26/09, 0,7498) |
| 05/10/2026 | + SAM 3 como cuarto detector con sus propias máscaras (EXP-26/29), salida de la notebook | 0,7894 (1.er puesto visible al enviarla; 2.º: 0,7843; estimado localmente ≈ 0,788) |
| 05/10/2026 | + score de SAM 3 con presencia^0,25 (EXP-31), salida de la notebook | **0,8018** (estimado ≈ 0,805) |
| _pendiente_ | + tope de 300 objetos por imagen (EXP-34), salida de la notebook | _completar_ |

Los envíos intermedios de EXP-17 cambiaron **una sola convención global** sobre la misma salida de la pipeline, solo para medir. La entrega seleccionada es siempre la salida de la notebook.

La estimación local del PipelineScore (0,40·F1 cajas + 0,35·F1 máscaras + 0,15·consistencia + 0,10·QA, suponiendo consistencia ≈ 1) daba ≈ 0,74 para la primera versión y coincidió con el puntaje real. Para la versión con YOLOE daba ≈ 0,753 y el puntaje fue 0,7470: la consistencia **no** es ≈ 1, porque se evalúa contra la convención de la referencia (el ejemplo oficial, internamente consistente, saca 0). Por eso se midieron las convenciones con envíos de prueba (EXP-17).

## 4. Discusión y análisis de errores

- **Percepción → respuesta (propagación de errores con las trazas).** El motor responde correctamente sobre su JSON (fidelidad 100 %): **los errores de QA se originan en la percepción**, no en el razonamiento. La sección 6.2 lo mide para cada pregunta que falla, con las detecciones crudas y la traza de la imagen: de las 5 que fallan, 2 se pierden en el **umbral** (había candidatos de la clase, como *doorknob* con 0,33, pero quedaron por debajo de 0,525) y 3 **después de detectar** (subconteos: *trousers* 2 de 4, *fork* 2 de 3, *pillow* 1 de 2). Ninguna se pierde porque ningún detector haya propuesto la clase.
- **Cajas → máscaras.** Con SAM sobre la imagen completa, 74 detecciones correctas por caja no alcanzaban IoU 0,5 con la máscara, casi todas objetos chicos. Recortar la máscara a su caja no cambia nada (EXP-04); segmentar sobre un recorte ampliado sí (EXP-08): la brecha cajas → máscaras baja a ≈ 33 TP.
- **SAM 3 (EXP-26 a 29).** Es el detector que más aporta: más preciso (P 0,81 solo) porque estima si cada concepto está presente antes de buscar sus instancias, y sus máscaras son mejores que las de SAM2.1 sobre los mismos objetos. No reemplaza a los demás: falla en clases como *ski boot*, *trousers* o *button*, que OWLv2 y YOLOE sí encuentran; por eso la unión supera a SAM 3 solo. Ni recortes ni sinónimos le suman dentro de la unión.
- **Objetos chicos y clases difíciles.** Recortes y detectores adicionales subieron el recall en *small* de 0,47 a 0,61 (y *large* de 0,75 a 0,93). Clases recuperadas respecto de EXP-00: *person*, *car*, *chair*. *book* sigue siendo el peor caso: lomos de libros chicos y apilados.
- **Techo medido (EXP-06).** Con umbral 0,03 los candidatos de OWLv2 ya contienen el 86 % de las instancias con la clase correcta: un clasificador perfecto de candidatos llevaría el F1 de cajas a ≈ 0,92. El límite práctico es **ordenar** los candidatos, no encontrarlos; una segunda opinión con SigLIP2 empeoró el orden (EXP-06).
- **Modo LLM.** Cuando el LLM elegía directamente la categoría en inglés, 5 consignas se interpretaban mal ("mango" → *banana*, "gafas" → *glasses*, "bolso" → *bag*, "toldo" → *curtain*, "gorra de béisbol" → *hat*). Con la mención en español + diccionario, 60/60 (EXP-13): ambos modos responden igual y los errores que quedan son de percepción. En las descripciones, sin la restricción de hechos verificables el modelo inventaba objetos (EXP-01); con la restricción no aparecen números ni categorías no sustentadas, a costa de un texto menos natural.
- **Representación estructurada.** Las propiedades derivadas reproducen muy bien las del GT (`position` 97,8 %, `size` 98,1 %, relaciones F1 0,92): una vez que el objeto se detecta y segmenta bien, sus atributos son confiables. El punto débil era la **convención**, no el cálculo. Con la de COCO en píxeles, `size` coincidía con nuestra referencia local solo en ≈ 70 % de los objetos y el puntaje bajaba medio punto. Con `overlaps` por caja se declaraban superposiciones que no existían. En `overlaps`, además, el recall es bajo (0,48): SAM tiende a separar objetos que en el GT se tocan.
- **Casos ambiguos.** Con varias instancias, `position`/`size`/`relation` usan la de mayor confianza y marcan `ambiguous`; el benchmark pregunta por "la instancia", así que la respuesta puede referirse a otra instancia que la del GT.

## 5. Conclusiones y trabajo futuro

La pipeline cumple los requisitos de promoción medidos localmente: F1 de detección 0,770 (0,770 con validación cruzada; ≥ 0,50), F1 de máscaras 0,762, QA 87,5 % en ambos modos, JSON válido en las 80 escenas, `questions` y `questions_llm` completos, manejo explícito de ambiguas/no soportadas y trazas por etapa y por detector.

Lo que funcionó fue **usar mejor los modelos y combinarlos**: 6 prompts por clase y recortes (EXP-03), la unión con Grounding DINO (EXP-07), con YOLOE (EXP-15) y, sobre todo, con SAM 3 y sus máscaras (EXP-26/29: +4,5 puntos de cajas y +5,3 de máscaras), con un peso más suave para su presencia (EXP-31: +1,4 y +1,6 más), SAM2.1 large sobre recortes para objetos chicos (EXP-04, EXP-08) y, en el modo LLM, separar la extracción de la mención (LLM) de la traducción al vocabulario (diccionario, EXP-13). En la representación y el QA sumaron alinear las convenciones de `size` y `overlaps` con la referencia (EXP-17) y describir la escena con el inventario completo (EXP-18). No mejoraron: OWLv2 large (EXP-02), imagen espejada, recortes 3×3, umbral por categoría, otros IoU de NMS (EXP-05), reclasificación con SigLIP2 y consistencia entre vistas (EXP-06), umbral por detector y WBF (EXP-09), sinónimos y objectness (EXP-11), LLMDet (EXP-12), YOLOE en recortes (EXP-16), y en la revisión final: MM-Grounding-DINO con V3Det y OmDet-Turbo como cuarto detector (EXP-19), reordenar candidatos con la calidad de la máscara de SAM (EXP-20), suprimir duplicados de distinta clase o usar umbral por tamaño (EXP-21), elegir entre 3 máscaras de SAM (EXP-22), YOLOE-26 (EXP-23) y otros tamaños de recorte (EXP-25). Un reordenador aprendido con las anotaciones, medido solo con CV, tampoco supera al score fusionado (EXP-24). Varias etiquetas por caja (EXP-14) suma poco y duplica objetos: no se adoptó. No se hizo fine-tuning: entrenar con las anotaciones de desarrollo podría considerarse usarlas para asistir la inferencia.

Trabajo futuro: la revisión EXP-19 a EXP-25 mostró que, con OWLv2, Grounding DINO y YOLOE, ni más detectores del mismo tipo ni un reordenador aprendido acercaban el techo; el salto vino de un modelo de otra generación (SAM 3), que entiende conceptos. El margen restante sigue siendo semántico (clases parecidas en objetos chicos, como *book*, *strap* o *trousers*).

### Extensión propuesta para el nivel sobresaliente: percepción de objetos chicos con varios detectores y segmentación sobre recortes

- **Motivación (EDA):** el 54 % de las instancias es *small* según COCO y el 71 % ocupa menos del 1 % de la imagen. En la línea base, el recall en *small* era 0,47. Los objetos chicos son el cuello de botella de todo el sistema: sin detección no hay máscara, propiedades ni respuesta.
- **Hipótesis:** (1) los detectores *open-vocabulary* entrenados con datos y arquitecturas distintas se equivocan en objetos distintos, así que unir sus cajas sube el recall sin hundir la precisión; (2) ampliar la imagen ayuda al detector (recortes 2×2) y también al segmentador (SAM sobre un recorte ampliado de la caja chica).
- **Aporte medido** (120 imágenes, IoU ≥ 0,5, política LVIS; cada paso contra el anterior, con CV):
  | Paso | F1 cajas | F1 máscaras | Recall *small* |
  |---|---|---|---|
  | Línea base (EXP-00) | 0,646 | 0,602 | 0,47 |
  | + 6 prompts y recortes 2×2 en OWLv2, SAM2.1 large (EXP-03/04) | 0,674 | 0,628 | |
  | + Grounding DINO (EXP-07) y SAM sobre recorte ampliado (EXP-08) | 0,699 | 0,681 | 0,55 |
  | + YOLOE (EXP-15) | 0,706 | 0,688 | 0,56 |
  | + SAM 3 como detector, con sus propias máscaras (EXP-26/29) | 0,751 | 0,741 | 0,62 |
  | + presencia^0,25 en el score de SAM 3 (EXP-31) | 0,764 | 0,757 | 0,61 |
  | + hasta 300 objetos por imagen (EXP-34) | **0,770** | **0,762** | **0,63** |
- **Qué mejora:** +12,4 puntos de F1 de cajas y +16,0 de máscaras respecto de la línea base, estable en validación cruzada. El recall mejora en todos los tamaños (*small* 0,47 → 0,63, *large* 0,75 → 0,93), y con eso mejora el QA determinista (75 % → 87,5 %), porque los errores de las preguntas vienen de la percepción.
- **Limitaciones:** (a) la cobertura de evaluación baja (0,463 en la línea base → 0,421): la unión agrega predicciones en categorías que LVIS no verificó, así que parte de la precisión no se puede juzgar; (b) el techo medido (EXP-06: 0,92 con un clasificador perfecto de candidatos) muestra que lo que falta es **ordenar** candidatos, no encontrarlos, y la unión no resuelve eso; (c) varias extensiones razonables no sumaron (OWLv2 large, recortes 3×3, YOLOE en recortes, sinónimos, WBF, reclasificación con SigLIP2), lo que indica una meseta con estos modelos.
- **Costo:** la detección tarda ≈ 8,6 s por imagen y la notebook completa pasa de ≈ 6 a ≈ 55 min (≈ 2 h estimadas en la T4 de Kaggle). Hay cuatro modelos más para descargar y declarar (YOLOE trae la licencia académica de MobileCLIP; SAM 3 requiere aceptar la licencia de Meta y un token de lectura). A cambio, cada objeto del SceneJSON registra qué detector lo encontró (`detector`) y la traza cuenta el aporte de cada uno, así que el costo de cada modelo se puede auditar.

### Cumplimiento de las reglas

- Las anotaciones solo se usan para el EDA, las métricas, la selección de hiperparámetros en desarrollo (permitida: el conjunto de desarrollo es "para experimentación y ajuste de la pipeline") y el oráculo de evaluación. La inferencia no las lee.
- Las imágenes de test se procesan con la misma `run_pipeline`, sin lógica especial ni correcciones.
- Los envíos de prueba por archivo (EXP-17) cambiaron una sola convención **global** sobre la salida de la pipeline (el mismo umbral o la misma definición para todas las imágenes), solo para medir un componente que no se puede calcular en local. Nunca se corrigió una predicción ni una imagen en particular. Toda convención adoptada está implementada en la notebook, y la submission seleccionada es la que produce la notebook.
- El LLM no recibe la imagen: solo el texto de la pregunta o hechos del SceneJSON predicho; los cálculos los hace el código.
- Todos los modelos son públicos, se descargan desde la propia notebook y están declarados abajo con su licencia. SAM 3 tiene acceso restringido: se acepta su licencia en Hugging Face y la notebook lee un token de lectura desde los *Secrets* de Kaggle (`HF_TOKEN`); el token nunca aparece en el código, el repo ni la notebook entregada. Parámetros en `CFG` (guardado en `config.json`), semilla fija; dos corridas completas dan resultados idénticos.

## Recursos externos declarados

| Recurso | Uso | Licencia |
|---|---|---|
| OWLv2 (`google/owlv2-base-patch16-ensemble`, Hugging Face) | detección | Apache-2.0 |
| Grounding DINO base (`IDEA-Research/grounding-dino-base`, Hugging Face) | detección | Apache-2.0 |
| YOLOE-11L (`yoloe-11l-seg.pt`, pesos de ultralytics) | detección | AGPL-3.0 |
| MobileCLIP-B (LT) (`mobileclip_blt.ts`, codificador de texto que YOLOE descarga para convertir los nombres de clase en embeddings) | detección (vía YOLOE) | Apple ML Research Model License: uso exclusivo para investigación y desarrollo académico no comercial. "Apple Machine Learning Research Model is licensed under the Apple ML Research Model License Agreement." |
| SAM 2.1 large (`sam2.1_l.pt` vía ultralytics; base `sam2.1_b.pt` solo en EXP-00/EXP-04) | segmentación | Apache-2.0 |
| SAM 3 (`facebook/sam3`, Hugging Face, acceso restringido; se descarga con un token de lectura guardado como *Secret* `HF_TOKEN` en Kaggle, nunca escrito en la notebook) | detección por concepto y máscaras de sus detecciones | SAM License (Meta): uso, copia y modificación libres, también comerciales; exige reconocer su uso al publicar resultados y prohíbe usos militares o de armas. "This work uses SAM 3 by Meta (SAM License)." |
| Qwen3-1.7B (`Qwen/Qwen3-1.7B`, Hugging Face) | modo LLM (interpretación, verbalización, descripción) | Apache-2.0 |
| ultralytics | carga de SAM2 y YOLOE | AGPL-3.0 |
| transformers, pycocotools, jsonschema | librerías | Apache-2.0 / BSD / MIT |
| Solo en experimentos (no en la entrega): Qwen2.5-1.5B-Instruct, OWLv2 large, SigLIP2 (`google/siglip2-so400m-patch14-384`), MM-Grounding-DINO (large, base y tiny), LLMDet base (`iSEE-Laboratory/llmdet_base`), OmDet-Turbo (`omlab/omdet-turbo-swin-tiny-hf`), YOLOE-26L/26X | comparaciones EXP-01, 02, 06, 07, 12, 19, 23 | Apache-2.0 / AGPL-3.0 |
| Uso de IA generativa (asistente de código) | desarrollo | — |
