<div align="center">

# 👁️ Detección y Comprensión de Objetos en Imágenes

**Pipeline de visión por computadora que convierte una imagen en una escena estructurada y responde preguntas sobre ella**

Trabajo práctico integrador de **Inteligencia Artificial** · UTN FRC · competencia en Kaggle

<img src="https://img.shields.io/badge/Python-3776AB.svg?style=flat-square&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/PyTorch-EE4C2C.svg?style=flat-square&logo=pytorch&logoColor=white" alt="PyTorch"/>
<img src="https://img.shields.io/badge/Hugging_Face-FFD21E.svg?style=flat-square&logo=huggingface&logoColor=black" alt="Hugging Face"/>
<img src="https://img.shields.io/badge/Ultralytics-111F68.svg?style=flat-square&logo=ultralytics&logoColor=white" alt="Ultralytics"/>
<img src="https://img.shields.io/badge/SAM-0467DF.svg?style=flat-square&logo=meta&logoColor=white" alt="SAM"/>
<img src="https://img.shields.io/badge/OWLv2-4285F4.svg?style=flat-square&logo=google&logoColor=white" alt="OWLv2"/>
<img src="https://img.shields.io/badge/Qwen3-615CED.svg?style=flat-square&logo=alibabacloud&logoColor=white" alt="Qwen3"/>
<img src="https://img.shields.io/badge/JSON_Schema-000000.svg?style=flat-square&logo=json&logoColor=white" alt="JSON Schema"/>
<img src="https://img.shields.io/badge/Jupyter-F37626.svg?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter"/>
<img src="https://img.shields.io/badge/Kaggle-20BEFF.svg?style=flat-square&logo=kaggle&logoColor=white" alt="Kaggle"/>

</div>

## 📖 De qué trata

Sistema que **mira una imagen y la entiende**: detecta cada objeto, lo segmenta, calcula sus propiedades y arma una descripción estructurada de la escena (**SceneJSON**). Sobre esa descripción se pueden hacer preguntas como "¿cuántas tazas hay?" o "¿qué está a la izquierda del perro?".

Las preguntas se responden de dos formas: con un motor determinista que consulta el SceneJSON, o con un **LLM local** que interpreta la consigna en lenguaje natural.

## ✨ Qué hace

- **Detección open-vocabulary** combinando cuatro modelos: SAM 3, OWLv2, Grounding DINO y YOLOE.
- **Segmentación** con SAM 2.1 (y las máscaras propias de SAM 3), con recortes ampliados para objetos chicos.
- **Propiedades de cada objeto**: área, centroide, posición en una grilla 3×3, tamaño, color dominante y relaciones espaciales.
- **SceneJSON validado** contra un JSON Schema, con trazabilidad de cada etapa y del detector que encontró cada objeto.
- **Preguntas sobre la escena** con un motor determinista o con Qwen3 como LLM local.
- **Más de 35 experimentos** documentados y validación cruzada para cada decisión.

## 🏗️ Pipeline

```mermaid
flowchart LR
    I[Imagen] --> D[Detectores<br/>SAM 3 · OWLv2 · Grounding DINO · YOLOE]
    D --> N[Umbral + NMS]
    N --> S[Segmentación<br/>SAM 2.1]
    S --> P[Propiedades<br/>color · tamaño · posición · relaciones]
    P --> J[SceneJSON<br/>validado]
    J --> Q[Preguntas<br/>motor determinista o LLM Qwen3]
```

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Detección** | SAM 3, OWLv2, Grounding DINO, YOLOE |
| **Segmentación** | SAM 2.1 (Ultralytics) |
| **Lenguaje** | Qwen3 (Hugging Face Transformers) |
| **Datos** | Python, PyTorch, NumPy, pandas, pycocotools, JSON Schema |
| **Entorno** | Jupyter, Kaggle (GPU T4) |

## 📁 Estructura

```text
IA - Modelo para detectar objetos en imagenes/
├── TPI_IA_2026P_XX.ipynb   Notebook con el pipeline completo
├── REPORTE.md              Reporte técnico: dataset, metodología, resultados y análisis de errores
├── EXPERIMENTOS.md         Registro de todos los experimentos
├── tools/                  Validador de la entrega
└── docs/                   Enunciado y reglas de la competencia
```

## 📚 Documentación

- [Reporte técnico](REPORTE.md) — decisiones de diseño y resultados
- [Experimentos](EXPERIMENTOS.md) — cada experimento, incluidos los que no mejoraron

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
