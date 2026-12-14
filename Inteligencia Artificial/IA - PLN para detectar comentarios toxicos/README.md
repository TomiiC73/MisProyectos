<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Detección de toxicidad" width="100%"/>

# 💬 Detección de Toxicidad en Redes Sociales

**PLN clásico frente a Transformers: TF-IDF y embeddings SBERT para clasificar comentarios ofensivos en español**

Trabajo Práctico Integrador de **Visión Artificial y Lenguaje Natural** · Licenciatura en Inteligencia Artificial · UTN FRC

<img src="../../assets/badges/orange-f7931e.svg" alt="Orange"/>
<img src="../../assets/badges/sbert-ff6f00.svg" alt="SBERT"/>
<img src="../../assets/badges/voyant-tools-5b8c3e.svg" alt="Voyant Tools"/>
<img src="../../assets/badges/antconc-7a3e9d.svg" alt="AntConc"/>

</div>

## 📖 De qué trata

Clasificación de **1.000 comentarios en español** en tres clases: `No_Toxico`, `Agresivo` y `Discurso_Odio`. Se compararon dos formas de representar el texto, **TF-IDF** (bolsa de palabras) y **embeddings de un Transformer** (Multilingual SBERT), con Naive Bayes y Regresión Logística. Todo el flujo se armó en **Orange Data Mining**, sin código, y se complementó con **Voyant Tools** y **AntConc** para el análisis lingüístico.

Más allá de las métricas, el trabajo se centra en **evaluar bien con clases desbalanceadas** y en **detectar cuándo un resultado perfecto no es confiable**.

## 🔎 Diagnóstico del corpus

| Clase | Documentos | % |
|---|---|---|
| No_Toxico | 700 | 70 |
| Agresivo | 200 | 20 |
| Discurso_Odio | 100 | 10 |

- **Desbalance marcado**: un modelo que responda siempre "No_Toxico" acierta el 70 % sin detectar nada tóxico.
- **Ley de Zipf**: en escala log-log la pendiente es −0,87, cerca del −1 ideal.
- **Duplicados**: solo 188 de los 1.000 textos son distintos; una misma frase se repite hasta 38 veces.

<div align="center">
<img src="evidencias/01_desbalance_clases.png" alt="Distribución de clases" width="380"/>
<img src="evidencias/zipf_toxicidad.png" alt="Ley de Zipf" width="420"/>
</div>

## ⚙️ Pipeline en Orange

```mermaid
flowchart LR
    F[File + Corpus<br/>español] --> P[Preprocess Text<br/>lematización UDPipe]
    P --> B[Bag of Words<br/>TF-IDF · 243 términos]
    F --> E[Document Embedding<br/>SBERT · 384 dim<br/>texto sin preprocesar]
    B --> M[Naive Bayes · Regresión Logística<br/>Constant como línea base]
    E --> M
    M --> T[Test and Score<br/>10-fold estratificado]
    T --> C[Confusion Matrix]
```

- **Preprocesamiento (rama TF-IDF)**: minúsculas, tokenización por regex, stopwords en español y filtro por frecuencia documental. Se compararon **stemming (Snowball)** y **lematización (UDPipe)**: vocabularios similares (238 y 243 términos), pero la lematización da palabras reales y más interpretables.
- **Rama Transformer**: recibe el **texto original**, porque la autoatención aprovecha el orden, las palabras funcionales y la negación.

| | TF-IDF | SBERT |
|---|---|---|
| Matriz | 1.000 × 243, dispersa (95,4 % ceros) | 1.000 × 384, densa |
| Representa | Qué palabras aparecen y cuán distintivas son | El significado de la oración en contexto |
| Limitación | Ignora el orden: «no te odio» ≈ «te odio» | Menos interpretable y más costoso |

<div align="center">
<img src="evidencias/05_nube_stemming.png" alt="Nube de palabras con stemming" width="400"/>
<img src="evidencias/06_nube_lematizacion.png" alt="Nube de palabras con lematización" width="400"/>
</div>

## 📊 Resultados

| Representación | Modelo | Exactitud | Macro F1 |
|---|---|---|---|
| TF-IDF | Naive Bayes | 1,000 | 1,000 |
| TF-IDF | Regresión Logística | 1,000 | 1,000 |
| SBERT | Naive Bayes | 1,000 | 1,000 |
| SBERT | Regresión Logística | 1,000 | 1,000 |
| — | Constant (línea base) | **0,700** | **0,275** |

<div align="center">
<img src="evidencias/12_matriz_confusion_tfidf_logreg.png" alt="Matriz de confusión TF-IDF" width="300"/>
<img src="evidencias/13_matriz_confusion_sbert_logreg.png" alt="Matriz de confusión SBERT" width="300"/>
<img src="evidencias/14_matriz_confusion_constant.png" alt="Matriz de confusión del modelo Constant" width="300"/>
</div>

### Lo que muestran los resultados

- **Exactitud vs. Macro F1**: el modelo trivial tiene 70 % de exactitud pero Macro F1 de 0,275, porque no detecta ninguna clase tóxica. Con clases desbalanceadas, la métrica correcta es el **Macro F1** junto con la matriz de confusión.
- **¿Por qué 100 %?** No es capacidad de generalización: hay **fuga de datos por duplicados** (casi todos los textos de prueba también están en entrenamiento) y cada clase usa **frases plantilla** con vocabulario exclusivo. Con este corpus no se puede distinguir TF-IDF de SBERT.
- **Recomendación**: eliminar duplicados (nodo Unique) y evaluar con textos nuevos para comparar de verdad ambos paradigmas.

## 🧐 Auditoría lingüística con AntConc

Se analizaron casos difíciles con concordancias KWIC por clase:

| Caso | Dificultad | Hallazgo |
|---|---|---|
| «…son una plaga infecta…» | Error por desbalance | *plaga* aparece 16 veces, todas en Discurso_Odio |
| «No estoy de acuerdo… pero respeto tu opinión» | Negación | *no* aparece en las tres clases y no discrimina; *respeto* es exclusiva de No_Toxico |
| «Hay que hacer limpieza social…» | Eufemismo sin insultos | Se acierta porque la frase se repite, no por comprender el sentido |
| «…son una enfermedad que contamina la cultura» | Metáfora deshumanizante | El acierto se debe a la plantilla; entender la metáfora requiere contexto |

<div align="center">
<img src="evidencias/16_antconc_kwic_limpieza.png" alt="Concordancia KWIC de limpieza en AntConc" width="700"/>
</div>

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Modelado y evaluación** | Orange Data Mining + Orange3-Text: Naive Bayes, Regresión Logística, validación cruzada estratificada |
| **Representación de texto** | TF-IDF (Bag of Words), Multilingual SBERT (Document Embedding) |
| **Preprocesamiento** | Stemming Snowball, lematización UDPipe, stopwords NLTK |
| **Análisis de corpus** | Voyant Tools (frecuencias, Zipf, nube Cirrus), AntConc (KWIC, Concordance Plot) |

## ▶️ Cómo reproducirlo

1. Instalar [Orange Data Mining](https://orangedatamining.com/) y el complemento **Text** (Options → Add-ons).
2. Abrir `workflow/TPI2_PLN_Grupo_1.ows`.
3. En el nodo **File**, volver a seleccionar `data/corpus_3_redes_toxicidad.csv` (el workflow guarda la ruta de la máquina original).
4. Los textos de `data/textos_por_clase/` se cargan en Voyant Tools y AntConc.

## 📁 Estructura

```text
IA - PLN para detectar comentarios toxicos/
├── informe/TPI2_PLN_Grupo_1.pdf     Informe completo con análisis y conclusiones
├── workflow/TPI2_PLN_Grupo_1.ows    Workflow de Orange (ingesta, dos ramas, modelos y evaluación)
├── data/                            Corpus de toxicidad y textos separados por clase
└── evidencias/                      Capturas de Orange, Voyant y AntConc, y gráfico de Zipf
```

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
