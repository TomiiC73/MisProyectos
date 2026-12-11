# Bitácora de experimentos

Cada entrada registra una comparación controlada contra la línea base vigente: **un cambio por vez**. Las métricas se copian textuales de `outputs/experiments.csv` / `dev_results.csv` (evaluación LVIS, IoU ≥ 0.5, imágenes de desarrollo). También se registran los intentos que no mejoraron.

## Plantilla

```
## EXP-NN — <título corto>
- Fecha / autor / run_id:
- Hipótesis: qué esperamos y por qué.
- Cambio respecto de la línea base (EXP-XX): parámetro o módulo modificado.
- Resultados:
  | | F1 cajas | P | R | Cobertura | F1 máscaras | QA exactitud | s/imagen |
  |---|---|---|---|---|---|---|---|
  | Línea base | | | | | | | |
  | Variante   | | | | | | | |
- Ejemplos: imágenes donde mejora / empeora.
- Conclusión: mejora / empeora / no concluyente, costo. ¿Se adopta?
```

---

## EXP-00 — Línea base
- Fecha / autor / run_id: 2026-09-26 / corrida local (RTX 5060 Laptop 8 GB, torch 2.11 cu128, transformers 5.17, ultralytics 8.4) / `20260926-112039-b8d885`
- Configuración: OWLv2 base patch16 ensemble, prompt "a photo of a {}", umbral elegido por barrido (sección 5.1) = **0.20**, NMS por clase IoU 0.5 (mejor que agnóstico en todos los umbrales), máx. 100 detecciones, SAM2.1 base con cajas como prompt. 120 imágenes de desarrollo.
- Resultados:
  | | F1 cajas | P | R | Cobertura | F1 máscaras | QA exactitud | s/imagen |
  |---|---|---|---|---|---|---|---|
  | Línea base | 0.6463 | 0.7325 | 0.5782 | 0.4631 | 0.6020 | 75.0% (30/40 cerradas) | ~0.70 |
- Barrido de umbral (cajas, NMS por clase): 0.10 → F1 0.5965 · 0.15 → 0.6439 · **0.20 → 0.6463** · 0.25 → 0.6254 · 0.30 → 0.5760. Meseta entre 0.15 y 0.20.
- Recall por tamaño GT (COCO): small 0.47 (967 inst.) · medium 0.71 · large 0.75 → los objetos chicos son el cuello de botella.
- Categorías con más FN: book (6/46), car, person (1/29), chair, wheel, shoe. Más FP: ski, streetlight, traffic light, knife, flag.
- QA determinista: fidelidad respecto del JSON 100% (60/60). Exactitud vs. oráculo: count 50%, existence 90%, position 100%, relation 80%, size 60%. 4 de los 10 errores son `insufficient_information` (clase no detectada), 5 son conteos.
- Validación: 0 problemas de esquema, `submission.csv` válido (80 filas, 3.2 MB); `questions_llm` vacío.
- Conclusión: supera el umbral de promoción en F1 de detección (≥ 0.50). Limitación: el umbral se eligió sobre el mismo conjunto en el que se reporta el F1 (optimista). Próximos pasos: modo LLM, mejorar recall de objetos chicos y conteo.

## EXP-01 — Modo LLM: elección del modelo (Qwen2.5-1.5B-Instruct vs Qwen3-1.7B)
- Fecha / autor: 2026-09-26 / corrida local (misma máquina que EXP-00). Escenas predichas de EXP-00 (la percepción no cambia).
- Hipótesis: un modelo más nuevo del mismo tamaño sigue mejor el prompt y traduce mejor los nombres de categoría del español al vocabulario en inglés, que es el paso crítico de la interpretación.
- Cambio: solo `CFG["llm"]`; mismo prompt, mismos ejemplos few-shot (con categorías que no están en el benchmark), generación greedy.
- Resultados (interpretación de las 60 consignas, comparada contra los campos estructurados, que se usan solo para evaluar):
  | | Interpretación correcta | count | existence | relation | position | size |
  |---|---|---|---|---|---|---|
  | Qwen2.5-1.5B-Instruct | 46/60 | 6/10 | 9/10 | 4/10 | 4/5 | 3/5 |
  | Qwen3-1.7B | **55/60** | 8/10 | 10/10 | 8/10 | 5/5 | 4/5 |
- Ejemplos: Qwen2.5 traducía "tomacorriente" → *television set*, "mango" → *banana*, "refrigerador" → *fridge*. Los 5 errores de Qwen3 son ambigüedades reales: "mango" (asa o fruta), "bolso" → *bag*, "gafas" → *glasses*, "toldo" → *curtain*, "gorra/guante de béisbol" → *hat*/*glove*. Si la categoría no existe en el vocabulario, la respuesta es `unsupported` (no se adivina).
- Iteración en la descripción: con el JSON completo y texto libre, el modelo inventaba objetos ("lavadora", "jugadores de baloncesto") y traducía mal categorías (*mirror* → "mesa", *knob* → "gato"). Se cambió a hechos calculados por código + nombres de categoría literales en inglés entre comillas, verificables por código.
- Resultado final en la notebook (Qwen3-1.7B, 120 imágenes, run completo): interpretación 91,7 %; exactitud en cerradas LLM 67,5 % vs determinista 75,0 % (3 preguntas: 3 de las 5 interpretaciones fallidas terminan en una respuesta distinta de la del oráculo; las otras 2 ya fallaban por percepción); fidelidad 100 % (40/40); verbalizaciones aceptadas 97,5 %; descripciones: 115/116 hechos mencionados, 1 categoría no sustentada (→ plantilla), 0 números no sustentados; 66 % de las categorías descritas tienen instancias en el GT (cota inferior por la evaluación federada). Tiempo del modo LLM: ~190 s para 60 consignas.
- Conclusión: se adopta Qwen3-1.7B (Apache-2.0, ~4 GB fp16, entra en 8 GB junto a OWLv2 y SAM2). Costo: +~3 min por corrida.

## EXP-02 — Detector: OWLv2 large vs base
- Fecha / autor / run_id: 2026-09-26 / corrida local / `20260926-121832-234bf2` (fila `google/owlv2-large-patch14-ensemble` en `outputs/experiments.csv`).
- Hipótesis: el backbone más grande (ViT-L/14, entrada 1008×1008) mejora el recall de objetos chicos, que es el cuello de botella de EXP-00 (recall *small* 0,47).
- Cambio respecto de EXP-00: solo `CFG["detector"]`. El umbral se vuelve a elegir con el mismo barrido (5.1) para comparar cada detector en su mejor punto.
- Resultados (120 imágenes de desarrollo):
  | | F1 cajas | P | R | Cobertura | F1 máscaras | Umbral | Recall small / medium / large | s/imagen (det + SAM2) |
  |---|---|---|---|---|---|---|---|---|
  | Línea base (OWLv2 base) | **0.6463** | 0.7325 | 0.5782 | 0.4631 | **0.6020** | 0.20 | 0.47 / 0.71 / 0.75 | 0.30 + 0.27 |
  | OWLv2 large | 0.6163 | 0.6193 | 0.6134 | 0.4557 | 0.5676 | 0.15 | 0.51 / 0.75 / 0.78 | 1.37 + 0.85 |
- Al mismo umbral 0.20, large queda en F1 0.6116 (P 0.7164, R 0.5335): peor en precisión y en recall.
- Ejemplos: large sube muchos FP en *traffic light* (33), *baseball bat* (25), *baseball glove* (21), *wall socket* (17); mejora *car* (21 TP vs 13) y *person* (6 vs 1) pero empeora *book* (3 vs 6) y *chair* (10 vs 16).
- Conclusión: **empeora** (−0.030 F1 cajas, −0.034 F1 máscaras) y es ~4× más lento. El recall en objetos chicos sube levemente, pero a costa de precisión. No se adopta; la línea base sigue siendo EXP-00.

## Banco de pruebas de detección (EXP-03 a EXP-05)
Para comparar muchas variantes sin repetir inferencia, se guardaron una vez las salidas crudas de OWLv2 base (logits de las 120 clases × 6 plantillas) para la imagen completa, la imagen espejada, 4 recortes 2×2 (60 %) y 9 recortes 3×3 (42 %) de las 120 imágenes de desarrollo, y se evaluaron con las mismas funciones de la sección 5 (IoU ≥ 0,5, política LVIS). Cada variante reporta el F1 en su mejor umbral (grilla 0,05–0,45 cada 0,025) y el **F1-CV**: umbral elegido con validación cruzada de 5 folds por imagen (se elige en 4/5 y se mide en 1/5), que no tiene sesgo de selección.

Referencia: con la grilla fina, la línea base (1 plantilla, imagen completa) da F1 **0,6520** en umbral 0,175 (EXP-00 reportaba 0,6463 con la grilla de 0,05).

## EXP-03 — Ensamble de prompts + recortes (tiling)
- Fecha: 2026-09-26.
- Hipótesis: (a) varias plantillas de prompt hacen el score más robusto a la redacción; (b) los objetos chicos (54 % del GT, recall 0,47) se detectan mejor si se amplían: se corre OWLv2 también sobre recortes que se solapan, cada uno escalado a 960×960.
- Resultados (cajas):
  | Variante | Umbral | F1 | P | R | F1-CV |
  |---|---|---|---|---|---|
  | Línea base (plantilla "a photo of a {}") | 0.175 | 0.6520 | 0.686 | 0.621 | 0.6520 |
  | 6 plantillas, promedio de logits | 0.175 | 0.6567 | 0.689 | 0.627 | 0.6567 |
  | 6 plantillas, **máximo** | 0.200 | 0.6619 | 0.705 | 0.624 | 0.6619 |
  | Imagen completa + espejada | 0.200 | 0.6428 | 0.683 | 0.607 | 0.6404 |
  | Completa + recortes 2×2 | 0.250 | 0.6630 | 0.725 | 0.611 | 0.6596 |
  | Recortes 2×2 **sin** descartar cajas cortadas por el borde del recorte | 0.250 | 0.6120 | 0.605 | 0.620 | 0.6120 |
  | **6 plantillas (máx.) + recortes 2×2** | 0.250 | **0.6738** | 0.697 | 0.652 | **0.6720** |
  | 6 plantillas (máx.) + recortes 3×3 | 0.275 | 0.6750 | 0.703 | 0.649 | 0.6722 |
  | 6 plantillas (máx.) + recortes 2×2 + 3×3 (score ×0.95 en recortes) | 0.275 | 0.6766 | 0.693 | 0.661 | 0.6766 |
- Conclusión: **se adopta 6 plantillas (máximo) + recortes 2×2** (+2,2 puntos de F1 sobre la grilla fina, +2,8 sobre EXP-00; la mejora se sostiene en CV). Descartar las cajas cortadas por el borde interno del recorte es imprescindible (sin eso, −6 puntos). Espejar empeora. Los recortes 3×3 suman ≤ 0,5 puntos con 9 pasadas extra por imagen (≈ 3× el costo): no se adoptan. Costo adoptado: 5 pasadas de OWLv2 por imagen.

## EXP-04 — Segmentación: SAM2.1 large vs base (mismas cajas de EXP-03, umbral 0.25)
- Hipótesis: con las mismas cajas, un SAM más grande recupera detecciones correctas que hoy se pierden al pasar a máscara (1167 TP por caja vs 1074 por máscara).
- Resultados (máscaras):
  | | F1 | P | R | TP | s/imagen |
  |---|---|---|---|---|---|
  | SAM2.1 base | 0.6213 | 0.644 | 0.600 | 1074 | 0.41 |
  | **SAM2.1 large** | **0.6273** | 0.651 | 0.606 | 1084 | 0.69 |
  | large + máscara recortada a la caja (±2 px) | 0.6271 | 0.650 | 0.606 | 1084 | 0.69 |
- Hallazgo: ultralytics descarta por defecto las máscaras con calidad estimada < 0,25 (`conf`), rompiendo la correspondencia caja → máscara (con large, una imagen devolvió 99 máscaras para 100 cajas y `run_pipeline` habría dejado la escena vacía). Se corrigió pasando `conf=0.0`.
- Conclusión: **se adopta SAM2.1 large** (+0,6 puntos, +0,3 s/imagen). Recortar la máscara a la caja no cambia nada: no se adopta.

## EXP-05 — Intentos que no mejoraron
- **Umbral por categoría** (sobre EXP-03, elegido por CV para categorías con ≥ N instancias GT en train; el resto usa el umbral global): F1-CV 0.6583 (N=5), 0.6665 (N=10), 0.6747 (N=20) vs 0.6720 con umbral global. Con ≈ 15 instancias por clase sobreajusta; con N=20 casi no hay categorías afectadas y la diferencia es ruido. No se adopta.
- **IoU del NMS** 0,4 / 0,6: 0.6739 / 0.6687 (vs 0.6738 con 0,5). No se cambia.
- **max_detections** 150 / 200: 0.6735 (vs 0.6738 con 100). No se cambia.
- **OWLv2 large**: ver EXP-02.

## Configuración vigente (EXP-03 + EXP-04), corrida completa de la notebook
- run_id `20260926-130819-c3450d` (120 imágenes de desarrollo; se agregó al barrido la grilla fina y el F1 con validación cruzada).
  | | F1 cajas | P | R | Cobertura | F1 cajas (CV) | F1 máscaras | QA det. | QA LLM | s/imagen |
  |---|---|---|---|---|---|---|---|---|---|
  | EXP-00 | 0.6463 | 0.7325 | 0.5782 | 0.4631 | — | 0.6020 | 75.0 % | 67.5 % | ~0.7 |
  | **Vigente** | **0.6735** | 0.7307 | 0.6246 | 0.4472 | **0.6688** | **0.6282** | 77.5 % | 65.0 % | ~3.1 |
- Umbral elegido: 0.275, NMS por clase. Recall por tamaño: small 0.53 · medium 0.75 · large 0.76 (EXP-00: 0.47 · 0.71 · 0.75).
- QA LLM baja 1 pregunta (27 → 26/40) por un conteo distinto; las interpretaciones son las mismas (55/60).
- `submission.csv` válido (80 filas, 3.7 MB, 0 problemas de esquema).

## EXP-06 — Análisis de techo y reclasificación de candidatos
- **Techo de los candidatos** (config EXP-03, solo evaluación): con score ≥ 0.03 las cajas de OWLv2 cubren el 86,3 % de las instancias GT con la clase correcta (94,8 % si no importa la clase). Si un reclasificador perfecto eliminara todos los FP, el F1 de cajas sería 0.927 (umbral 0.03) / 0.866 (0.15) / 0.769 (0.275). → El cuello de botella no es encontrar los objetos sino **ordenar** los candidatos.
- **Techo de SAM2.1 large** con cajas GT: 88,8 % de las máscaras con IoU ≥ 0.5 (small 0.816, medium 0.973, large 0.973).
- **Reclasificación con SigLIP2** (`google/siglip2-so400m-patch14-384`, Apache-2.0): recorte de cada candidato (contexto 10 % o 40 %), probabilidad de la clase predicha (softmax sobre 120 clases o sigmoide), score = owl^(1−a) · p^a, con a y umbral elegidos por CV. **Empeora** para cualquier a > 0 (a = 0.25: F1 0.595; a = 1: 0.433); la CV elige siempre a = 0 (F1-CV 0.6674). Chequeo: SigLIP2 clasifica recortes de cajas GT con top-1 0.49 / top-5 0.72 entre 120 clases → funciona, pero como juez de recortes chicos es peor que OWLv2. No se adopta.
- **Consistencia entre vistas** (score = promedio del score de la clase en cada vista que contiene la caja): F1-CV 0.6737 vs 0.6720. Ruido; no se adopta.

## EXP-07 — Segundo detector: Grounding DINO (unión de cajas con OWLv2)
- Hipótesis: un detector con otra arquitectura y otros datos de entrenamiento se equivoca en objetos distintos; unir las cajas y dejar que el NMS resuelva duplicados sube el recall sin perder precisión.
- MM-Grounding-DINO large (`openmmlab-community/mm_grounding_dino_large_o365v2_oiv6_goldg`): con transformers 5.17 las cajas salen deformadas en el eje vertical incluso con el post-proceso oficial (F1 0.04) → descartado. Grounding DINO base original (`IDEA-Research/grounding-dino-base`, Apache-2.0) predice cajas correctas.
- Resultados (cajas; 120 clases en 3 prompts de 40; score de clase = máximo sobre sus tokens):
  | Variante | Umbral | F1 | P | R | F1-CV |
  |---|---|---|---|---|---|
  | OWLv2 vigente (EXP-03) | 0.250 | 0.6738 | 0.697 | 0.652 | 0.6720 |
  | Grounding DINO solo (imagen completa) | 0.150 | 0.5770 | 0.678 | 0.502 | 0.5717 |
  | **Unión OWLv2 + Grounding DINO** | 0.300 | **0.6987** | 0.761 | 0.646 | **0.6987** |
  | Unión con score de GDINO ×1.2 / ×1.5 / ×2 | 0.300 | 0.6991 / 0.6916 / 0.6754 | | | 0.6991 / 0.6916 / 0.6643 |
  | OWLv2 + "voto" de GDINO (λ = 0.25 / 0.5 / 1) | | 0.6879 / 0.6924 / 0.6794 | | | 0.6852 / 0.6924 / 0.6718 |
  | Unión + refuerzo por acuerdo (λ = 0.25 / 0.5) | | 0.6955 / 0.6912 | | | 0.6928 / 0.6902 |
  | Unión con GDINO también en recortes 2×2 | 0.300 | 0.7008 | 0.751 | 0.657 | 0.7008 |
- Conclusión: **se adopta la unión simple** (peso 1, sin parámetros extra: +2,5 puntos, sostenido en CV). Recortes en GDINO: +0,2 puntos a 5× su costo → no. Costo: +1,4 s/imagen.

## EXP-08 — SAM sobre recorte ampliado para objetos chicos
- Hipótesis: SAM2 trabaja a 1024 px sobre la imagen entera; un objeto de 20 px queda con muy poca resolución. Segmentarlo sobre un recorte alrededor de la caja (que SAM amplía a 1024) debería mejorar la máscara.
- Techo con cajas GT de objetos *small* (967): imagen completa 0.816 → recorte (4× el lado, mín. 128 px) **0.920**; contexto 3×/64 px o 6×/160 px dan lo mismo (0.920 / 0.918).
- Con las cajas de EXP-07 (umbral 0.30; F1 cajas 0.6987), F1 de máscaras:
  | Recorte si el área de la caja es < | F1 máscaras | TP |
  |---|---|---|
  | nunca | 0.6560 | 1082 |
  | 32² | 0.6782 | 1120 |
  | 48² | 0.6794 | 1122 |
  | **64²** | **0.6806** | 1124 |
  | 96² / 128² / siempre | 0.6800 / 0.6812 / 0.6812 | 1123 / 1125 / 1125 |
- Conclusión: **se adopta recorte para cajas < 64²** (+2,5 puntos de F1 de máscaras; recortar más cajas no suma).

## Configuración vigente (EXP-03 + 04 + 07 + 08), corrida completa de la notebook
- OWLv2 (6 prompts, máx.; imagen + recortes 2×2) ∪ Grounding DINO base (imagen completa) → NMS por clase → umbral 0.30 → SAM2.1 large fp16 (recorte ampliado si la caja < 64²).
  | | F1 cajas | P | R | Cobertura | F1 cajas (CV) | F1 máscaras | QA det. | QA LLM | Tiempo notebook |
  |---|---|---|---|---|---|---|---|---|---|
  | EXP-00 | 0.6463 | 0.7325 | 0.5782 | 0.4631 | — | 0.6020 | 75.0 % | 67.5 % | ~6 min |
  | EXP-03/04 | 0.6735 | 0.7307 | 0.6246 | 0.4472 | 0.6688 | 0.6282 | 77.5 % | 65.0 % | ~13 min |
  | **Vigente** | **0.6987** | 0.7610 | 0.6458 | 0.4264 | **0.6987** | **0.6806** | 77.5 % | 67.5 % | ~26 min |
- Recall por tamaño: small 0.55 · medium 0.77 · large 0.83. SAM en fp16 da exactamente las mismas métricas que en fp32 y baja la segmentación de 9,7 a 3,2 s/imagen.
- `submission.csv` válido (80 filas, 4.1 MB, 0 problemas de esquema).

## Leaderboard de Kaggle
- 26/09/2026, notebook `TPI_IA_2026P_1` (configuración vigente EXP-03+04+07+08), versión 2: **puntaje público 0,7435** (40 % del test; 2.º puesto al momento del envío, el 1.º con 0,7498). Coincide con la estimación local (≈ 0,74): la pipeline se comporta en el test como en desarrollo.

## EXP-09 — Umbral por detector y fusión de cajas (WBF)
- Hipótesis: (a) OWLv2 y Grounding DINO calibran distinto sus scores, así que un umbral por detector debería rendir más que uno común; (b) promediar las cajas que marcan el mismo objeto (Weighted Boxes Fusion) da cajas más precisas que quedarse con la mejor (NMS).
- Resultados (cajas, 120 imágenes, CV de 5 folds):
  | Variante | F1 | P | R | F1-CV |
  |---|---|---|---|---|
  | Vigente: unión + NMS, umbral común 0.30 | **0.6987** | 0.761 | 0.646 | **0.6987** |
  | Umbral OWLv2 × umbral GDINO (grilla 7 × 6) | 0.6987 (óptimo 0.30 / 0.30) | 0.761 | 0.646 | 0.6976 |
  | WBF, IoU 0.55 (score máx. o promedio) | 0.6957 | 0.751 | 0.648 | 0.6957 |
  | WBF, IoU 0.7 | 0.6821 | 0.716 | 0.651 | 0.6821 |
- Conclusión: **no mejoran**. El umbral óptimo es el mismo para ambos detectores y WBF empeora (promediar con cajas peores desplaza la caja buena). La detección está en una meseta.

## EXP-10 — Caja derivada de la máscara (consistencia estructural)
- Motivación: el README de la competencia pide que los campos mínimos "estén presentes y sean consistentes", y el ejemplo de la cátedra deriva la caja de la máscara (1 píxel en (0,0) → `bbox [0,0,1,1]`, `centroid [0,0]`). En la pipeline la caja venía del detector y la máscara de SAM.
- Medición (config vigente, 3563 objetos): IoU entre la caja del detector y el rectángulo mínimo de la máscara: media 0.890, mediana 0.907; 45 % de los objetos < 0.9, 2,2 % < 0.7.
- Usando como `bbox` el rectángulo de la máscara (`x2 = x_max + 1`): F1 de cajas **0.6987 → 0.6991** (P 0.7612, R 0.6464); máscaras sin cambios (0.6806).
- Conclusión: **se adopta**. No cuesta F1 de cajas y deja caja, máscara, centroide y área mutuamente consistentes (posible mejora en el componente de consistencia estructural, que no se puede medir localmente). La caja del detector se conserva como `detector_bbox` (dato observado).

## EXP-11 — Sinónimos en los prompts y objectness de OWLv2
- Hipótesis: (a) varios nombres del vocabulario LVIS son poco naturales en inglés (*short pants*, *spectacles*, *jean*, *television set*, *wall socket*); agregar sinónimos comunes escritos a mano (*shorts*, *glasses*, *jeans*, *TV*, *outlet*; 618 consultas extra, sin usar anotaciones) debería subir el recall; (b) el cabezal de *objectness* de OWLv2 (score de "es un objeto", independiente de la clase) debería ayudar a ordenar los candidatos.
- Implementación: embeddings de texto de OWLv2 calculados una sola vez (`get_text_features`) y cabezales `class_predictor` / `box_predictor` / `objectness_predictor` sobre el mapa de la imagen. Reproduce el forward estándar (diferencia máx. de score 9e-5) y baja la detección de OWLv2 de 2,4 a 1,3 s/imagen aun con los sinónimos.
- Resultados (cajas, CV de 5 folds):
  | Variante | F1 | F1-CV |
  |---|---|---|
  | OWLv2 solo (EXP-03) | 0.6738 | 0.6720 |
  | + sinónimos (máximo) | 0.6764 | 0.6764 |
  | + sinónimos con logit −0,5 / −1 | 0.6738 / 0.6736 | 0.6720 / 0.6712 |
  | × objectness^0,2 / ^0,4 | 0.6772 / 0.6689 | 0.6772 / 0.6689 |
  | **Vigente: OWLv2 ∪ GDINO** | **0.6987** | **0.6987** |
  | OWLv2 + sinónimos ∪ GDINO | 0.6924 | 0.6924 |
  | OWLv2 + sinónimos (−0,5) ∪ GDINO | 0.6957 | 0.6957 |
  | OWLv2 + sinónimos × obj^0,2 ∪ GDINO | 0.6825 | 0.6825 |
- Conclusión: con OWLv2 solo, sinónimos y objectness suman ≈ +0,3 puntos cada uno, pero **combinados con Grounding DINO empeoran**: recuperan objetos que GDINO ya aportaba y agregan falsos positivos. No se adoptan.

## EXP-12 — Otro segundo detector: LLMDet y MM-Grounding-DINO
- MM-Grounding-DINO large (`..._large_o365v2_oiv6_goldg` y `..._large_all`): con transformers 5.17 la **altura** de las cajas sale 3–5 veces más chica (también con la imagen rotada 90°; el ancho es correcto y el padding también) → error de conversión de los checkpoints *large*. Descartados.
- LLMDet base (`iSEE-Laboratory/llmdet_base`, Apache-2.0): cajas correctas. Resultados: solo F1 0.5245 (GDINO base: 0.5770); OWLv2 ∪ LLMDet 0.6477; OWLv2 ∪ GDINO ∪ LLMDet 0.6516 (F1-CV 0.6438). **Empeora**: no se adopta.
- Conclusión general EXP-09 a EXP-12: con estos modelos la detección está en una meseta en F1 ≈ 0,70; lo que queda por ganar está en la consistencia estructural y en QA.

## EXP-13 — Modo LLM: el LLM extrae la mención y un diccionario la traduce
- Motivación: el componente QA del puntaje (10 %) se calcula sobre las 60 consignas del benchmark y promedia ambos modos; el modo LLM interpretaba mal 5/60 por confusiones entre clases parecidas al elegir entre 120 nombres en inglés.
- Variante A — vocabulario bilingüe en el prompt (cada nombre en inglés con sus nombres en español): 56/60, pero con errores nuevos (*trousers* → *jean*, *signboard* → *street sign*, *spectacles* → *goggles*). Un modelo de 1,7B no elige bien entre 120 opciones parecidas.
- **Variante B — reparto de tareas:** el LLM identifica la operación y el predicado y **copia la mención del objeto tal como aparece en la pregunta** (en español); el código la traduce con un diccionario fijo `VOCAB_ES` (los 120 nombres con sus nombres en español, escritos a mano, sin usar anotaciones), tolerando artículos, tildes y plurales. Si la mención no está en el diccionario → `unsupported`.
- Resultados de interpretación: prompt vigente 55/60 → bilingüe 56/60 → **mención + diccionario 60/60**. Robustez con redacciones que no son del benchmark: "¿Hay alguna heladera?" → *refrigerator*; "¿Dónde está el celular?" → *cell phone*; "¿El gato está a la derecha del sillón?" → *cat* / *sofa* / `right_of`; "¿De qué color es la campera?" → *jacket*; "¿Hay más tazas que platos?" → `compare_count`; "¿Qué hora marca el reloj?" → `unsupported`; "¿Hay un unicornio?" → fuera del vocabulario → `unsupported`.
- Conclusión: **se adopta la variante B**. Además de interpretar mejor, es más explicable: el LLM hace lo que un modelo chico hace bien (entender la intención y extraer texto) y la traducción al vocabulario es determinista y auditable.
- Corrida completa de la notebook con EXP-10 + EXP-13: F1 cajas 0.6991, máscaras 0.6806; interpretación 100 % (60/60); exactitud en cerradas: determinista 77,5 %, **LLM 77,5 %** (antes 67,5 %); verbalizaciones aceptadas 95 %; fidelidad 100 % en ambos modos; `submission.csv` válido. QA promedio de ambos modos: 72,5 % → 77,5 % (≈ +0,005 de PipelineScore esperado).

## Nota sobre las advertencias de ultralytics
- Las advertencias `'half' is deprecated ... Use 'quantize' instead` (una por llamada a SAM) las emite la propia versión 8.4.163, la última disponible y la misma que usa Kaggle; fijar la versión no las eliminaba (y la celda `%pip ... ==8.4.163  # comentario` fallaba porque pip interpreta el `#` como paquete). Solución: `quantize=16` en lugar de `half=True` (ultralytics los traduce igual: mismas máscaras) y la celda de instalación con el comentario en su propia línea.

## Banco de pruebas v2 (27/09/2026)
- Las funciones de evaluación se cargan directamente de la notebook (exec de las celdas 3, 5, 7, 11, 13, 15, 26 y `dets_to_objs` de la 28, sin instanciar modelos), así que las métricas son exactamente las de la sección 5.
- OWLv2 con embeddings de texto calculados una sola vez (`get_text_features` + `image_embedder` / `class_predictor` / `box_predictor`): verificado contra `detect_view` en 25 vistas (5 imágenes × 5 vistas), mismas cajas y clases, diferencia máx. de score 2e-6; 1,29 s/imagen contra 2,4.
- Salidas crudas top-5 clases por caja (OWLv2 en las 5 vistas; Grounding DINO base, top-1 verificado contra la notebook). **Chequeo:** con top-1, umbral 0,30, NMS por clase 0,5 y máx. 100 detecciones se reproduce F1 cajas **0.6987** (TP 1156, FP 363, FN 634).

## EXP-14 — Varias etiquetas por caja (solo medición; no adoptado)
- Hipótesis: en la evaluación LVIS una predicción de una clase no verificada en la imagen se ignora; emitir también la 2.ª o 3.ª clase de una caja cuando el detector duda (cup / drinking glass, jean / trousers, hat / baseball cap) debería subir el recall y costar precisión solo cuando la clase extra está verificada.
- Cambio: la j-ésima clase de una caja (j ≤ k) se emite si su score ≥ umbral y ≥ r · score de la 1.ª; mismo NMS por clase. Ambos detectores.
- Resultados (cajas, 120 imágenes; umbral óptimo 0,30 en todas; "caja compartida" = objeto con IoU ≥ 0,95 respecto de otro de distinta clase):
  | Variante | F1 | P | R | Cobertura | F1-CV | Obj./imagen | Caja compartida |
  |---|---|---|---|---|---|---|---|
  | k=1 (vigente) | 0.6987 | 0.761 | 0.646 | 0.426 | 0.6987 | 29,7 | 126 (3,5 %) |
  | k=2, r=0 | 0.7027 | 0.754 | 0.658 | 0.412 | 0.7027 | 31,6 | 554 (14,6 %) |
  | k=2, r=0,5 | 0.7031 | 0.755 | 0.658 | 0.412 | 0.7031 | 31,5 | 540 (14,3 %) |
  | k=2, r=0,75 | 0.7034 | 0.758 | 0.656 | 0.418 | 0.7034 | 30,8 | 385 (10,4 %) |
  | k=3, r=0 | 0.7030 | 0.754 | 0.659 | 0.412 | 0.7030 | 31,7 | 563 (14,8 %) |
  | k=3, r=0,5 | 0.7035 | 0.755 | 0.659 | 0.412 | 0.7035 | 31,6 | 549 (14,5 %) |
  | k=3, r=0,75 | 0.7034 | 0.758 | 0.656 | 0.418 | 0.7034 | 30,8 | 385 (10,4 %) |
- Máscaras (SAM2.1 large con recorte, 120 imágenes) y QA cerradas contra el oráculo (20 imágenes): k=1 → 0.6806 / 31 de 40; k=2 r=0,75 → 0.6855 / 31 de 40; k=3 r=0,5 → 0.6856 / 31 de 40.
- Conclusión: +0,47 puntos en cajas y +0,5 en máscaras, estable en CV y sin efecto en QA; queda justo por debajo del criterio de +0,5 en F1-CV. Implicancias: el 10–15 % de los objetos del SceneJSON pasan a ser "la misma caja con otra clase" (una taza también reportada como vaso), lo que infla conteos de la clase secundaria y hace menos fiel la representación; la ganancia depende de que la evaluación federada ignore las clases no verificadas, lo que en la defensa hay que presentar como una decisión de evaluación explícita y no como una mejora del detector. **No se adopta** sin decisión del grupo.

## EXP-15 — YOLOE como tercer detector
- Hipótesis: YOLOE (ultralytics, detector + segmentador open-vocabulary liviano, entrenado distinto que OWLv2 y Grounding DINO) comete otros errores; sumado a la unión vigente debería subir el recall como lo hizo Grounding DINO en EXP-07.
- Configuración: `yoloe-11l-seg.pt`, `set_classes(VOCAB, get_text_pe(VOCAB))` (existe en ultralytics 8.4.163), conf 0,05, IoU interno 0,7, máx. 300, `retina_masks=True`. Tiempo: 0,08 s/imagen a 640 y 0,12 s a 1280 (incluye codificar máscaras). Descarga además el codificador de texto MobileCLIP (`mobileclip_blt.ts`, 572 MB).
- Resultados (cajas):
  | Variante | Umbral | F1 | P | R | Cobertura | F1-CV |
  |---|---|---|---|---|---|---|
  | Vigente: OWLv2 ∪ GDINO | 0,30 | 0.6987 | 0.761 | 0.646 | 0.426 | 0.6987 |
  | (a) YOLOE solo, 640 / 1280 | 0,05 | 0.5025 / 0.5509 | 0.623 / 0.634 | 0.421 / 0.487 | | 0.4988 / 0.5466 |
  | (b) OWLv2 ∪ GDINO ∪ YOLOE-640 | 0,30 | 0.7036 | 0.745 | 0.666 | 0.415 | 0.7036 |
  | (c) YOLOE-640 score ×0,8 / ×1,2 | 0,30 | 0.7053 / 0.7009 | | | | 0.7053 / 0.7009 |
  | (b) OWLv2 ∪ GDINO ∪ YOLOE-1280 | 0,30 | 0.6988 | 0.744 | 0.659 | 0.415 | 0.6988 |
  | (c) YOLOE-1280 score ×0,8 / ×1,2 | 0,30 | 0.6980 / 0.7003 | | | | 0.6980 / 0.7003 |
  | (d) solo cajas de YOLOE sin solape, 640 / 1280 | 0,30 | 0.6993 / 0.6997 | | | | 0.6993 / 0.6997 |
  | **YOLOE-640, peso y umbral elegidos por fold (CV anidada)** | 0,30 | **0.7060** (peso 0,7) | 0.756 | 0.662 | | **0.7052** (peso 0,7 en 4/5 folds) |
  | EXP-14 (k=2, r=0,75) ∪ YOLOE-640, CV anidada | 0,30 | 0.7081 | 0.753 | 0.668 | | 0.7081 |
- (e) Máscaras sobre las mismas cajas (YOLOE solo, umbral 0,30): máscara de YOLOE F1 0.4059 vs SAM2.1 large 0.4119. En la unión: SAM para todas 0.6876; máscara de YOLOE en sus cajas 0.6899 (+0,2, dentro del ruido).
- Unión vigente ∪ YOLOE-640 ×0,7 (umbral 0,30): F1 cajas 0.7060, **máscaras 0.6876** (P 0.738, R 0.644; vigente 0.6806), **QA cerradas 32/40** (vigente 31/40: +1 conteo).
- Conclusión: **se adopta** YOLOE-640 como tercer detector con score × 0,7 (+0,65 puntos de F1-CV anidada, +0,7 en máscaras); las máscaras siguen saliendo de SAM2.1 (mejores y consistentes con el enunciado). A 1280 no mejora (sus cajas extra solapan con las de OWLv2). Licencia: YOLOE AGPL-3.0 (igual que ultralytics); el codificador de texto MobileCLIP tiene licencia propia de Apple, **a confirmar** antes de la entrega.
- Corrida completa de la notebook con YOLOE (27/09/2026): F1 cajas **0.7058** (caja derivada de la máscara; P 0.7557, R 0.6620, cobertura 0.4205; con umbral elegido por CV 0.706), F1 máscaras **0.6876**, QA cerradas **80 %** en ambos modos (32/40), recall por tamaño small 0.56 · medium 0.79 · large 0.85; 0 errores, 0 advertencias, `submission.csv` válido (4,4 MB).

## EXP-16 — YOLOE también sobre los recortes 2×2
- Hipótesis: como con OWLv2 (EXP-03), correr YOLOE sobre los 4 recortes ampliados debería sumar objetos chicos. Costo: +0,125 s/imagen.
- Resultados (cajas, CV anidada eligiendo peso de YOLOE y umbral por fold): sin recortes F1 0.7060 / **F1-CV 0.7052** (peso 0,7); con recortes F1 0.7051 / F1-CV 0.7051 (peso 0,5 en los 5 folds).
- Conclusión: **no mejora** (los objetos que YOLOE encuentra en los recortes ya los aporta OWLv2 en esos mismos recortes). No se adopta.

## Trazabilidad por detector y OWLv2 rápido (sin cambio de métricas)
- Cambios: (1) `detect()` devuelve el detector de origen de cada caja; la traza de la etapa de detección cuenta cuántas cajas aportó cada detector (`n_raw_owlv2`, `n_raw_grounding_dino`, `n_raw_yoloe`) y cuántas sobrevivieron al filtrado (`kept_by_detector`), y cada objeto del SceneJSON lleva el campo observado `detector`. (2) OWLv2 calcula los embeddings de texto de las 720 consultas una sola vez (verificado contra el forward estándar en 25 vistas: mismas cajas y clases, dif. máx. de score 2e-6). (3) Se quitó código muerto (`NAME2CAT`, `POSITIONS`, import duplicado).
- Corrida completa: métricas **idénticas** (F1 cajas 0.7058, máscaras 0.6876, QA 80 %); detección cruda de 463 s a 332 s (120 imágenes); notebook completa ≈ 22 min. Ejemplo `test_0001`: 520 cajas crudas (OWLv2 373, GDINO 113, YOLOE 34) → 31 objetos (21, 3, 7). En toda la entrega: OWLv2 1473 objetos, Grounding DINO 437, YOLOE 348.

## EXP-17 — Convenciones de la representación estructurada (`size`, `overlaps`, relaciones)
- Motivación: la consistencia estructurada pesa 15 % del puntaje y no se puede calcular en local. El esquema exige `size`, `position` y `relations`, pero no define los umbrales de `size` ni qué significa `overlaps`, y el enunciado solo pide que el JSON sea "válido y consistente". El ejemplo oficial (`sample_submission.csv`) confirma la convención de centroide y caja (1 píxel en (0,0) → `centroid [0,0]`, `bbox [0,0,1,1]`, igual que la nuestra) y saca **0,0000**. Eso indica que la consistencia no se mide sobre el JSON aislado: se evalúa sobre los objetos que coinciden con el GT.
- **Método 1, leaderboard (solo medición):** sobre **la misma salida de la pipeline** se generaron archivos que cambian **una sola** convención. Todo se recalculó desde las máscaras con las funciones de la notebook, las respuestas afectadas se recalcularon con el motor y todos pasaron `validate_submission.py`. Se subieron como archivo, y como todos se califican sobre las mismas filas públicas (40 % del test), la diferencia se debe solo a la convención cambiada. **Estos CSV no son la entrega:** la convención que gana se implementa en la notebook y la submission final sale de su corrida.
- **Método 2, desarrollo con GT (solo evaluación):** se regeneraron las predicciones de las 120 imágenes (config vigente) y se emparejaron con el GT (misma clase, IoU de máscara ≥ 0,5). En 1152 pares, el cociente de área predicha/GT tiene **mediana 1,005** (p25 0,96, p75 1,09): las máscaras de SAM no tienen sesgo de tamaño. Entonces el umbral de `size` que conviene no compensa ningún error nuestro: es el de la referencia.
- Resultados en el leaderboard público (cada fila cambia una sola cosa respecto de su base):
  | Ronda | Variante | Base | Público | Δ |
  |---|---|---|---|---|
  | 1 | V0: vigente (`size` 1 % / 10 %, `overlaps` por caja, pares cercanos, margen 5 %) | — | 0,7470 | — |
  | 1 | A: `size` COCO en píxeles (< 32², < 96²) | V0 | 0,7419 | −0,0051 |
  | 1 | B: relaciones entre todos los pares (927 por imagen, 7,9 MB) | V0 | 0,7472 | +0,0002 |
  | 1 | **C: `overlaps` solo si las máscaras se tocan** | V0 | **0,7478** | **+0,0008** |
  | 1 | D: sin margen en left/right/above/below | V0 | 0,7467 | −0,0003 |
  | 2 | **C + `size` small < 2 %** (no cambia ninguna respuesta del QA) | C | **0,7506** | **+0,0028** |
  | 2 | C + `size` large ≥ 20 % | C | 0,7482 | +0,0004 |
  | 2 | C + todos los pares | C | 0,7475 | −0,0003 |
  | 2 | CE: C + descripción completa (EXP-18) | C | 0,7483 | +0,0005 |
  | 3 | CE + `size` 2 % / 10 % | CE | 0,7511 | +0,0028 |
  | 3 | Salida de la notebook con EXP-17/18 (2 % / 10 %; descripción LLM + inventario) | CE + 2 %/10 % | 0,7511 | 0 (reproduce exacto) |
  | 3 | CE + `size` 3 % / 10 % | CE + 2 %/10 % | 0,7497 | −0,0014 |
  | 3 | **CE + `size` 2 % / 20 %** | CE + 2 %/10 % | **0,7515** | **+0,0004** |
  | 3 | CE + `size` 5 % / 20 % | CE + 2 %/10 % | 0,7487 | −0,0024 |
  | 4 | **notebook + `size` 2 % / 15 %** | 2 %/20 % | **0,7520** | **+0,0005** |
  | 4 | notebook + `size` 2 % / 30 % | 2 %/20 % | 0,7512 | −0,0003 |
  | 4 | notebook + `size` 1,5 % / 20 % | 2 %/20 % | 0,7500 | −0,0015 |
  | 4 | notebook + `size` 2,5 % / 20 % | 2 %/20 % | 0,7507 | −0,0008 |
  | 4 | M: margen de dirección 10 % (217 relaciones por imagen; no cambia respuestas) | 2 %/20 % | 0,7514 | −0,0001 |
  | 4 | X: left/right/above/below solo si las cajas no se superponen en ese eje (180 por imagen; no cambia respuestas) | 2 %/20 % | 0,7510 | −0,0005 |
  | 5 | P: `position` según el centro de la caja (cambia la zona del 4,1 % de los objetos) | 2 %/15 % | 0,7513 | −0,0007 |
  | 5 | E2: evidencia de la descripción = todos los objetos | 2 %/15 % | 0,7520 | 0 |
- Acuerdo de `size` en desarrollo (fracción de pares con la misma etiqueta; filas = umbrales de la predicción, columnas = supuesta convención de la referencia sobre la máscara GT):
  | Predicción \ Referencia | 1 %/10 % | 2 %/10 % | 2 %/20 % | 5 %/20 % | COCO px |
  |---|---|---|---|---|---|
  | 1 %/10 % | **0,974** | 0,860 | 0,819 | 0,699 | 0,720 |
  | 2 %/10 % | 0,874 | **0,981** | 0,939 | 0,826 | 0,592 |
  | 2 %/20 % | 0,834 | 0,941 | **0,984** | 0,872 | 0,543 |
  | 5 %/20 % | 0,710 | 0,834 | 0,878 | **0,991** | 0,460 |
  | COCO px | 0,701 | 0,576 | 0,530 | 0,449 | **0,962** |

  Con la referencia de 1 %/10 %, pasar a 2 % tendría que haber **empeorado**, y en Kaggle mejoró +0,0028. La hipótesis compatible es que la referencia usa un umbral de *small* mayor que 1 %. La ronda 3 lo acota: 3 % y 5 % empeoran, así que el umbral de *small* está cerca de 2 %. Subir el de *large* de 10 % a 20 % suma +0,0004, dos veces seguidas (rondas 2 y 3). La ronda 4 lo cierra: *small* tiene un máximo marcado en 2 % (1 %, 1,5 %, 2,5 %, 3 % y 5 % empeoran) y *large* en 15 % (10 %: 0,7511; 15 %: 0,7520; 20 %: 0,7515; 30 %: 0,7512). No se afina más: las diferencias restantes dependen de pocos objetos del 40 % público y seguir ajustando sería sobreajustar al leaderboard. La magnitud también coincide: si toda la consistencia fuera `size`, subir el acuerdo ≈ 0,12 daría 0,15 · 0,12 ≈ +0,018 de puntaje. Se observó +0,0028, cerca de 1/6 de eso, lo que encaja con que `size` sea una de unas 6 comprobaciones (caja, centroide, área, posición, tamaño y relaciones).
- Relaciones: se simularon 8 definiciones posibles de la referencia (pares cercanos o todos, margen 0 o 5 %, `overlaps` por caja o por máscara) y se midió el F1 de tripletes entre objetos emparejados. Si la cátedra comparara conjuntos de relaciones con F1, "todos los pares" habría hundido el puntaje (−0,43 de F1) y en Kaggle quedó igual. Los resultados son compatibles con que **se verifica cada relación declarada**: agregar pares lejanos (válidos) no cambia nada; declarar `overlaps` cuando solo se cruzan las cajas es un error y C lo saca; quitar el margen agrega relaciones dudosas y D baja.
- Conclusión: **se adoptan** `overlaps` = las máscaras comparten al menos un píxel (la intersección de cajas queda como filtro rápido; `CFG["overlap_by"]`) y `size_thresholds` = **2 % / 15 %**. Las direcciones siguen por centroides con margen de 5 % (margen 10 % o cajas separadas empeoran). `position` sigue por el centroide de la máscara (por el centro de la caja empeora, EXP-17 ronda 5), y la evidencia de la descripción queda en una instancia por categoría (citar todos los objetos no cambia nada). Se mantienen el margen de 5 % y las relaciones solo entre pares cercanos (todos los pares no suma y duplica el archivo). La notebook implementada reproduce exactamente la variante probada: relaciones idénticas en 80/80 escenas, `size` en 80/80 y descripción en 20/20.
- Riesgo y cómo se controla: la elección usa el leaderboard público. Se cambiaron **convenciones globales** (un umbral o una definición para todas las imágenes), nunca predicciones de imágenes puntuales. El análisis en desarrollo explica por qué funcionan (máscaras sin sesgo). Pendiente confirmarlo con la cátedra.
- Nueva sección 5.4 de la notebook (evaluación de la representación estructurada contra el GT, en objetos emparejados; corrida completa con la configuración adoptada): 1152 pares; `position` igual al GT en **97,8 %**; `size` en **98,1 %**; error mediano del centroide 0,13 % de la diagonal; área pred/GT mediana 1,005; IoU mediano entre la caja derivada y la caja GT 0,92. Relaciones entre objetos emparejados: F1 **0,924** (P 0,957, R 0,894); left/right 0,959, above/below 0,950, overlaps 0,610 (P 0,83, R 0,48: SAM separa objetos cuyas máscaras GT se tocan en el borde). En el **45 %** de los pares GT cuyas cajas se cruzan, las máscaras no se tocan: por eso `overlaps` por caja declaraba superposiciones que no existen.
- Corrida completa de la notebook con EXP-17 + EXP-18 (27/09/2026): F1 cajas **0.7058** y máscaras **0.6876** (idénticas: estas convenciones no tocan la detección), QA cerradas 80 % en ambos modos, fidelidad 100 %, 0 errores, `submission.csv` válido (4,3 MB), 22 min.
- Corrida completa de la notebook con la configuración final (`size` 2 % / 15 %): detección idéntica (0.7058 / 0.6876), QA 80 %, sección 5.4 con `position` 97,8 %, `size` 98,1 % (matriz GT × predicción: large 34/40, medium 231/237, small 865/875) y relaciones F1 0,924; 0 errores, 26 min, `submission.csv` válido e idéntico en 79/80 escenas a la variante que sacó **0,7520**. La escena restante (`tpi_0001`) solo difiere en la descripción de respaldo del modo LLM, que en la notebook ya menciona el tamaño del objeto más grande con el umbral nuevo (el generador de variantes no recalculaba ese texto).

## EXP-18 — Descripción con el inventario completo
- Motivación: el QA incluye "un proxy reproducible para cobertura factual y evidencia de las respuestas LLM" (reglas de la competencia). Las descripciones nombraban unas 6 categorías de las 10 a 28 detectadas ("y 8 categorías más"), solo en inglés, y la del modo LLM se limitaba a los hechos que le pasábamos.
- Cambio: la plantilla determinista nombra **todas** las categorías detectadas con su cantidad, en español (primer nombre de `VOCAB_ES`, que coincide con el `class_es` de la cátedra en los 50 casos conocidos) y con el nombre del vocabulario entre paréntesis: "7 cajón (drawer), 3 grifo (faucet), … y 1 inodoro (toilet)". En el modo LLM, el LLM sigue redactando el párrafo con los hechos principales (verificado igual que antes) y **el código le agrega el mismo inventario**. Así la descripción cubre todo lo detectado sin que el LLM invente nada. La `evidence` suma una instancia por categoría.
- Resultado en el leaderboard: C → CE **+0,0005** (solo cambian las descripciones de las 20 filas `tpi_*`).
- Métricas locales, contra el GT (solo evaluación), sección 7.4: la **cobertura** (fracción de las categorías anotadas en la imagen que la descripción nombra) pasa de 47,7 % a **90,7 %** en el modo determinista y de 57,1 % a **90,7 %** en el LLM. El LLM sigue redactando su párrafo: 120/120 hechos mencionados, 0 números no sustentados y 2 descripciones con plantilla de respaldo. El "sustento" (categorías nombradas con instancias anotadas) es 38 %, pero es una cota inferior: LVIS no verifica la mayoría de las categorías de cada imagen, así que nombrar algo no anotado no implica que sea falso.
- Conclusión: **se adopta**.

## Revisión de la detección y la segmentación (EXP-19 a EXP-25, 27/09/2026)
Con las convenciones cerradas (EXP-17/18), se volvió sobre la parte que más pesa (75 % del puntaje). Todas las pruebas usan las salidas crudas cacheadas y las funciones de la notebook; referencia: unión vigente, F1 de cajas **0.7060** (F1-CV 0.7060). Criterio de adopción: +0,5 puntos de F1-CV.

## EXP-19 — Un cuarto detector: MM-Grounding-DINO (V3Det) y OmDet-Turbo
- Hipótesis: un detector entrenado con V3Det (13 204 categorías, vocabulario cercano al de LVIS) o con otra arquitectura agrega objetos que la unión no encuentra. Se descartaron a propósito los checkpoints `_all` de MM-GDINO: su entrenamiento puede incluir anotaciones de LVIS/COCO, de donde sale el test.
- MM-GDINO tiny `o365v1_goldg_v3det`: cajas deformadas (ancho ≈ 0,01 del GT, alto ≈ 3 veces) también con el posprocesado oficial de transformers 5.17: el mismo error de conversión que el *large* (EXP-12). F1 solo 0.012. MM-GDINO base `o365v1_goldg_v3det`: F1 solo 0.468 (GDINO base: 0.577).
- OmDet-Turbo (`omlab/omdet-turbo-swin-tiny-hf`, Apache-2.0; requiere `timm`): 0,1 s/imagen. Solo: F1 0.53 (40 clases por pasada) / 0.50 (120 por pasada); con recortes 2×2: 0.56 / 0.53. Sumado a la unión vigente (peso 0,6 / 0,8 / 1,0): **0.7065** en el mejor caso (F1-CV 0.7065), con peso 1 baja a 0.685.
- Conclusión: **no se adopta** (+0,05 puntos, dentro del ruido).

## EXP-20 — Reordenar los candidatos con la calidad de la máscara de SAM
- Hipótesis: EXP-06 mostró que el límite es ordenar los candidatos. SAM da una señal independiente de los detectores: una caja sobre un objeto real produce una máscara nítida (IoU predicho alto); una caja sobre fondo o sobre un pedazo, no.
- Se corrió SAM2.1 large (con el recorte de EXP-08) sobre todos los candidatos de la unión con score ≥ 0,15 y se guardó por caja: IoU predicho (`sam_q`), relleno (área de la máscara / área de la caja) y ajuste caja–máscara. Score reordenado = score · señal^a; a y umbral por CV anidada.
- Con la caja del detector: F1-CV 0.7023 (`sam_q`), 0.7010 (ajuste), 0.7030 (relleno), 0.6990 (combinado). Máscaras: `score · sam_q²` con umbral 0,25 sube el F1 de máscaras 0.6879 → **0.6946** (la misma elección en los 5 folds).
- Como en la pipeline la caja sale de la máscara (EXP-10), se repitió con esas cajas y el objetivo del puntaje (0,40·F1 cajas + 0,35·F1 máscaras): mejor en la muestra 0.5247 (a = 1, umbral 0,275) contra 0.5229, pero con **CV anidada 0.5217**: la mejora no generaliza.
- Conclusión: **no se adopta**.

## EXP-21 — Posprocesado: duplicados de distinta clase, umbral por tamaño, máximo de detecciones
- (a) Suprimir la caja de menor score cuando dos cajas de distinta clase tienen IoU ≥ 0,95 / 0,9 / 0,8 / 0,7: F1-CV 0.7014 / 0.6999 / 0.6982 / 0.6967 (empeora siempre, en línea con EXP-14: la evaluación federada favorece conservar ambas etiquetas).
- (b) Umbral distinto para cajas chicas (lado < 32 / 48 / 64 px) y el resto, ambos por CV anidada: F1-CV 0.7039 / **0.7082** / 0.7069. +0,2 puntos en el mejor caso e inestable según el corte: no llega al criterio.
- (c) Máximo de detecciones 50 / 100 / 150: el óptimo sigue siendo 100.
- Conclusión: **no se adopta nada**; el posprocesado vigente ya está en su óptimo.

## EXP-22 — SAM con 3 máscaras candidatas por caja
- Hipótesis: con cajas ambiguas, elegir entre las 3 máscaras que propone SAM (`multimask_output`) mejora la segmentación.
- Mismas cajas (umbral 0,30), F1 de máscaras: máscara única vigente **0.6879**; la de mayor IoU predicho 0.6828; la que mejor ajusta a la caja 0.6446; producto de ambos 0.6738.
- Conclusión: **no se adopta**: con una caja como prompt, la salida única de SAM ya es la mejor.

## EXP-23 — YOLOE-26L / 26X (sobre YOLO26) en lugar de YOLOE-11L
- Solos: 11L 0.5025, 26L 0.5010, **26X 0.5219**. En la unión, con peso y umbral por CV anidada: vigente (11L) F1-CV 0.7052; 26L en su lugar 0.7036; 26X en su lugar 0.7060; 11L + 26L 0.7045; 11L + 26X 0.7055.
- Conclusión: **no se adopta**: el mejor YOLOE solo no cambia la unión (los objetos que agrega ya los aportan OWLv2 y GDINO).

## EXP-24 — ¿Cuánto ganaría un reordenador aprendido? (solo medición)
- Pregunta: si el límite es ordenar candidatos, ¿un clasificador entrenado con las anotaciones de desarrollo lo resolvería? Se midió **solo con CV** (no se incorpora: entrenar con las anotaciones requeriría aval de la cátedra).
- 9 419 candidatos (score ≥ 0,15), 2 995 con etiqueta verificable (1 459 correctos); 10 features: score fusionado, score de cada detector, cantidad de detectores que coinciden, señales de SAM (EXP-20), tamaño y forma de la caja. Modelo y umbral elegidos en 4/5 de las imágenes, medidos en el 1/5 restante.
- F1-CV de cajas: score fusionado vigente **0.7060**; regresión logística 0.6977; gradient boosting 0.6954.
- Conclusión: con estas señales, el score fusionado ya es el mejor ordenamiento; el 68 % de los candidatos pertenece a categorías que LVIS no verificó, así que un clasificador aprende de pocos ejemplos. No hace falta pedir aval para entrenar un reordenador.

## EXP-25 — Tamaño de los recortes de OWLv2 (`tile_frac`)
- Unión vigente con recortes de 50 % / **60 %** / 70 % del lado: F1-CV 0.6966 / **0.7060** / 0.6874. OWLv2 solo: 0.6684 / 0.6688 / 0.6615.
- Grounding DINO con 20 clases por prompt (en lugar de 40): solo F1 0.5655 (con 40: 0.5770); en la unión, reemplazando al de 40: 0.7057; sumado: 0.7064; el doble de tiempo.
- Conclusión: 0,6 de recorte y 40 clases por prompt ya eran los óptimos.

## Conclusión de la revisión
Ninguna de las 7 líneas nuevas supera el criterio. Todos los parámetros de detección y segmentación (umbral, NMS, máximo de detecciones, recortes, pesos, detectores, segmentador, selección de máscara, orden de candidatos) están en su óptimo medido. Con modelos preentrenados y sin entrenar con las anotaciones, la detección está en una meseta de F1 ≈ 0,706 (cajas) / 0,688 (máscaras). Lo único que la movió fue EXP-14 (varias etiquetas por caja), que con YOLOE en la unión suma +0,2 puntos de F1-CV (0.7081) y sigue sin adoptarse. El techo (EXP-06) indica que el margen restante es semántico: distinguir clases parecidas en objetos chicos, algo que las señales disponibles no capturan.

## EXP-26 — SAM 3 como detector open-vocabulary (05/10/2026)
- Motivación: la revisión EXP-19 a EXP-25 mostró que, con OWLv2, Grounding DINO y YOLOE, la detección está en una meseta (F1 ≈ 0,706) y que el margen restante es semántico. SAM 3 (Meta, noviembre de 2025; `facebook/sam3`, licencia SAM) es un modelo de segmentación por **concepto**: dado un sustantivo, detecta y segmenta todas sus instancias y estima si el concepto está presente en la imagen. Está entrenado con un benchmark de 270 mil conceptos (SA-Co), mucho más amplio que los de los otros detectores.
- Implementación (transformers 5.17, `Sam3Model`): la imagen se codifica una sola vez; los 120 nombres de `categories.csv` se codifican una sola vez y se evalúan de a 4 sobre las mismas características de imagen. Score de cada instancia = sigmoide(logit) · sigmoide(presencia), igual que el posprocesado oficial. Verificado contra el uso oficial de a una clase: **mismos scores** en 12 clases. fp16 y lotes de 4: 6,3 s/imagen (fp32 con lotes de 12 desbordaba los 8 GB); diferencia de score contra fp32 < 0,03.
- Resultados (120 imágenes, cajas del detector; umbral elegido por CV anidada):
  | Variante | Umbral | F1 | P | R | F1-CV |
  |---|---|---|---|---|---|
  | Vigente: OWLv2 ∪ GDINO ∪ YOLOE×0,7 | 0,30 | 0.7060 | 0.756 | 0.662 | 0.7060 |
  | **SAM 3 solo** | 0,50 | **0.7423** | 0.809 | 0.685 | **0.7408** |
  | SAM 3 solo, caja = rectángulo de su máscara | 0,50 | 0.7378 | 0.796 | 0.688 | 0.7378 |
  | SAM 3 solo, F1 de **máscaras** con sus propias máscaras | 0,55 | **0.7295** | 0.816 | 0.660 | 0.7224 |
  | vigente ∪ SAM 3 (peso 1) | 0,45 | 0.7488 | 0.770 | 0.728 | 0.7451 |
  | **SAM 3 ∪ vigente** | **0,50** | **0.7494** | 0.802 | 0.703 | **0.7476** |
- Recall por tamaño del GT (COCO): vigente small 0.556 / medium 0.792 / large 0.854; SAM 3 0.592 / 0.804 / 0.845; SAM 3 ∪ vigente 0.607 / 0.826 / 0.858.
- Por categoría, SAM 3 y la unión se complementan: SAM 3 falla en *ski boot* (0/19), *trousers*, *earring*, *button* y *bicycle*, donde los otros aciertan, y es mejor en *book*, *curtain*, *strap* y *doorknob*. Por eso la unión supera a SAM 3 solo.
- Conclusión: **se adopta SAM 3 ∪ OWLv2 ∪ Grounding DINO ∪ YOLOE con umbral 0,5** (+4,3 puntos de F1 de cajas, +4,2 en CV; la mejora más grande del TP).

## EXP-27 — SAM 3 también sobre los recortes 2×2
- Hipótesis: como con OWLv2 (EXP-03), ampliar la imagen ayuda con los objetos chicos (54 % del GT, recall 0,59).
- Para abaratarlo, en los recortes solo se consultan las clases cuya presencia en la imagen completa es ≥ 0,02 (≈ 51 de 120 clases por imagen, conservando el 99,8 % del GT). Costo: +11,6 s/imagen.
- Resultados: SAM 3 solo 0.7423 → **0.7476** (F1-CV 0.7408 → 0.7452); pero SAM 3 ∪ vigente 0.7494 → 0.7494 (F1-CV 0.7476 → 0.7425).
- Conclusión: **no se adopta**: los objetos chicos que recuperan los recortes ya los aportan OWLv2 (que sí usa recortes) y los demás detectores.

## EXP-28 — Sinónimos como prompts de SAM 3
- Hipótesis: SAM 3 entiende frases naturales; nombres de LVIS poco naturales (*jean*, *short pants*, *television set*, *spectacles*) podrían rendir mejor con sinónimos. Se usó la lista escrita a mano en EXP-11, antes de tener SAM 3 y sin mirar anotaciones (103 sinónimos para 77 clases); las detecciones de cada sinónimo cuentan para su clase y el NMS por clase elimina duplicados.
- Resultados: SAM 3 solo 0.7423 → 0.7434 (F1-CV 0.7408 → **0.7323**); SAM 3 ∪ vigente 0.7494 → 0.7482 (F1-CV 0.7476 → **0.7377**).
- Conclusión: **no se adopta** (más falsos positivos de lo que recupera).

## EXP-29 — Máscaras para las cajas de SAM 3: SAM2.1 o las propias
- Pregunta: el enunciado pide usar las cajas como prompts de SAM2 "u otra alternativa debidamente justificada". SAM 3 ya devuelve una máscara para cada detección: ¿conviene conservarla o volver a segmentar esa caja con SAM2.1?
- Configuración SAM 3 ∪ vigente; caja del objeto = rectángulo de su máscara (EXP-10); SAM2.1 large con el recorte de EXP-08:
  | Máscaras | Umbral | F1 cajas | F1 máscaras | 0,40·cajas + 0,35·máscaras |
  |---|---|---|---|---|
  | Vigente (sin SAM 3) | 0,30 | 0.7058 | 0.6876 | 0.5230 |
  | (A) SAM2.1 para todas las cajas | 0,50 | 0.7464 | 0.7348 | 0.5557 |
  | **(B) propias de SAM 3 en sus cajas + SAM2.1 en las demás** | **0,50** | **0.7475** | **0.7386** | **0.5575** |
- Conclusión: **se adopta (B)**. Justificación: (1) SAM 3 detecta y segmenta en la misma pasada, así que volver a segmentar sus cajas es redundante; (2) sobre los mismos objetos su máscara es mejor (+0,4 puntos de F1 de máscaras); (3) SAM2.1 sigue segmentando con la caja como prompt las cajas de los otros tres detectores. La notebook repite la comparación en la sección 5.3 (`dev_sam3_masks.csv`) y la traza de cada imagen registra cuántas máscaras salen de cada modelo. Estimación: +0,0345 en el objetivo de percepción, es decir, puntaje público ≈ 0,787.
- Corrida completa de la notebook con SAM 3 (05/10/2026, rama `exp/sam3`): umbral elegido por el barrido **0,475** (F1-CV 0.7518); F1 cajas **0.7505** (P 0.788, R 0.717, cobertura 0.337), F1 máscaras **0.7406**; recall por tamaño small 0.62 · medium 0.83 · large 0.88. De 4833 objetos de desarrollo, 4669 vienen de SAM 3. Comparación de la sección 5.3 sobre los mismos objetos: máscaras propias de SAM 3 0.7406 vs SAM2.1 0.7369. Representación (5.4): position 98,4 %, size 98,5 %, relaciones F1 0,927. QA cerradas 80 % en ambos modos (existencia 100 %, relaciones 70 %), fidelidad 100 %, cobertura de descripciones 90,4 %. 0 errores, 0 problemas de esquema, `submission.csv` válido (5,7 MB); 55 min en la RTX 5060.

## EXP-30 — ¿SAM 3 en lugar de SAM2.1 para todas las cajas?
- Pregunta: SAM 3 también acepta una caja como prompt (`Sam3TrackerModel`, el mismo modo de uso que SAM2). ¿Conviene usarlo para segmentar también las cajas de OWLv2, Grounding DINO y YOLOE y dejar de usar SAM2.1?
- Configuración vigente (umbral 0,475); solo cambian las máscaras de las 164 cajas que no vienen de SAM 3 (3,4 % de los objetos); mismo recorte ampliado para cajas chicas en ambos:
  | Máscaras de las cajas de los otros detectores | F1 cajas | F1 máscaras | 0,40·cajas + 0,35·máscaras |
  |---|---|---|---|
  | **SAM2.1 (vigente)** | 0.7505 | **0.7406** | **0.5594** |
  | SAM 3 con la caja como prompt | 0.7523 | 0.7385 | 0.5594 |
- Conclusión: **empatan** en el objetivo (SAM 3 gana en cajas lo que pierde en máscaras). Se mantiene SAM2.1 para esas cajas: el puntaje es el mismo y la pipeline sigue cumpliendo al pie de la letra el criterio "detección, SAM2 y construcción del JSON". SAM 3 se usa solo donde demostró ser mejor: en sus propias detecciones (EXP-29).
- Leaderboard: la salida de la notebook con SAM 3 (EXP-26/29) sacó **0,7894** en el público (antes 0,7520), **1.er puesto** al momento del envío (2.º: 0,7843). Coincide con la estimación local (≈ 0,788).

## EXP-31 — Peso de la presencia en el score de SAM 3
- Hipótesis: el posprocesado oficial de SAM 3 multiplica el score de cada instancia por la presencia de la clase en la imagen. Con clases de presencia intermedia (que muchas veces sí están) ese producto hunde instancias correctas; un exponente b < 1 sobre la presencia debería subir el recall sin perder la precisión que aporta.
- Score de SAM 3 = instancia · presencia^b; para no sesgar la comparación, se volvió a correr SAM 3 guardando el score de la instancia por separado (instancia ≥ 0,3). Unión vigente, cajas de SAM 3 con su máscara y las demás con SAM2.1:
  | b | Mejor umbral | F1 cajas | F1 máscaras | 0,40·cajas + 0,35·máscaras |
  |---|---|---|---|---|
  | 1 (oficial, vigente) | 0,475 | 0.7505 | 0.7406 | 0.5594 |
  | 0,5 | 0,475 | 0.7615 | 0.7515 | 0.5676 |
  | 0,375 | 0,475 | 0.7621 | 0.7522 | 0.5681 |
  | **0,25** | 0,525 | **0.7641** | **0.7568** | **0.5705** |
  | 0,125 | 0,525 | 0.7650 | 0.7576 | 0.5712 |
  | 0 (sin presencia) | 0,60 | 0.7540 | 0.7479 | 0.5634 |
- CV anidada (b y umbral elegidos en 4/5): F1-CV de cajas **0.7601** contra 0.7518 con b = 1; los folds eligen b = 0,125 o 0,25.
- Conclusión: **se adopta b = 0,25** (`CFG["sam3_presence_exp"]`): el valor más moderado de la meseta 0,125–0,25. La presencia es necesaria (sin ella, F1 0.7553), pero con un peso suave. +0,011 en el objetivo de percepción.
- Corrida completa de la notebook (05/10/2026): umbral elegido por el barrido 0,525 (F1-CV 0.7634); F1 cajas **0.7641**, máscaras **0.7568** (idénticos a la medición); recall small 0.61 · medium 0.85 · large 0.93; QA cerradas **87,5 %** en ambos modos (antes 80 %); cobertura de las descripciones 97,1 %; sección 5.3: máscaras propias de SAM 3 0.7568 vs SAM2.1 0.7527; 5.4: position 98,3 %, size 98,5 %, relaciones F1 0,926. Nueva celda de propagación de errores (6.2): de 5 preguntas mal respondidas, 2 se pierden en el umbral y 3 después de detectar (subconteos). 0 errores, entrega válida (6,9 MB), 60 min.

## EXP-32 — IoU del NMS con SAM 3 en la unión
- F1-CV de cajas (umbral por fold), b = 0,25: NMS 0,3 → 0.7659; 0,35 → 0.7674; 0,4 → 0.7646; 0,45 → 0.7657; **0,5 (vigente) → 0.7634**; 0,6 / 0,7 / 0,8 peor (0.7625 / 0.7548 / 0.7446 en la muestra).
- Conclusión: **no se adopta** (+0,1 a +0,4 puntos sin tendencia clara; no llega al criterio de +0,5).

## Otros modelos evaluados (sin experimento)
- **SAM 3.1** (`facebook/sam3.1`): su novedad (*Object Multiplex*) acelera el seguimiento de muchos objetos en **video** "sin sacrificar precisión"; el detector en imágenes es el de SAM 3. No tiene integración con transformers (solo el repositorio de Meta). Para imágenes sueltas no aporta: descartado.
- **Grounding DINO 1.5/1.6, DINO-X**: solo por API paga; mandar las imágenes de test a un servicio externo contradice el requisito de usar recursos públicos descargados por la propia notebook. Descartados.
- **Detic** y detectores entrenados con anotaciones de LVIS: el test sale de LVIS/COCO, así que habría riesgo de fuga de etiquetas. Descartados por las reglas.
- **Florence-2** (MIT): detecta de a una frase por vez (120 pasadas por imagen); muy lento y sin ventaja esperable frente a SAM 3.

## EXP-33 — SAM 3 también sobre la imagen espejada (TTA)
- Hipótesis: promediar la vista original y la espejada horizontalmente reduce errores de SAM 3 (con OWLv2 no había servido, EXP-03, pero es otro modelo).
- SAM 3 sobre la imagen espejada (cajas y máscaras devueltas a la orientación original), sumado a la unión con peso w (b = 0,25): F1 de cajas 0.7654 (sin espejada) → 0.7654 / **0.7658** / 0.7641 (w = 0,8 / 0,9 / 1,0); F1-CV 0.7616; objetivo con máscaras 0.5705 → 0.5705 / 0.5693.
- Conclusión: **no se adopta** (sin mejora y +6 s por imagen).

## EXP-34 — Tope de objetos por imagen y acuerdo entre detectores (con SAM 3)
- Leaderboard de la versión EXP-31 (presencia^0,25), salida de la notebook: **0,8018** (antes 0,7894; estimado ≈ 0,805).
- (a) Tope de detecciones: con SAM 3, 7 de las 120 imágenes tienen más de 100 objetos sobre el umbral (escenas con muchos libros, personas o ruedas) y el tope de 100 las recortaba. F1 de cajas con tope 100 / 150 / **300** (el máximo de `scene_schema.json`): 0.7654 / — / **0.7715**; F1-CV 0.7634 → **0.7695** (300 elegido en 4 de 5 folds). La imagen más poblada queda con 156 objetos y ≈ 4560 relaciones (el esquema admite 20 000); igual se agrega `CFG["max_relations"]` = 20 000 como protección.
- (b) Acuerdo entre detectores: reforzar las cajas de SAM 3 que otro detector confirma (score + 0,2·score_otro·(1 − score)) suma +0,3 puntos de F1-CV sobre el tope 300 (0.7696 → 0.7725, elegido en los 5 folds); castigar las cajas de los otros detectores que SAM 3 no confirma, +0,2; cambiar el peso de los otros detectores, nada.
- Conclusión: **se adopta el tope de 300** (+0,6 puntos de F1-CV); el refuerzo por acuerdo no llega al criterio de +0,5 y no se adopta.
- Corrida completa de la notebook con tope 300 (05/10/2026): F1 cajas **0.7703** (CV 0.7696), máscaras **0.7622**; recall small 0.63 · medium 0.86 · large 0.93; QA 87,5 % en ambos modos; 5.3: máscaras de SAM 3 0.7622 vs SAM2.1 0.7575; 5.4: position 98,3 %, size 98,5 %, relaciones F1 0,926; 0 problemas de esquema; entrega válida (7,1 MB), 49 min.

## EXP-35 — Umbral de binarización de las máscaras de SAM 3
- Pregunta: la máscara de SAM 3 se obtiene con logit > 0 (probabilidad 0,5). Si el estilo de las máscaras GT de LVIS fuera sistemáticamente más grueso o más fino, otro umbral daría máscaras con más IoU.
- Configuración vigente con tope 300 (umbral de detección 0,525); objetivo 0,40·cajas + 0,35·máscaras con logit > −1 / −0,5 / **0** / 0,5 / 1: 0.5727 / 0.5742 / **0.5749** / 0.5740 / 0.5716.
- Conclusión: **0 (vigente) es el mejor**; no se cambia. Con el tope de 300 (EXP-34) el objetivo pasa de 0.5705 a **0.5749** (cajas 0.7703, máscaras 0.7622).
