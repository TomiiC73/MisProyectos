<div align="center">

# 🦖 Dinosaurio de Chrome con Aprendizaje por Refuerzo

**Un agente que aprende solo a esquivar cactus y pájaros**

Trabajo práctico de **Aprendizaje Automático** · Licenciatura en Inteligencia Artificial · UTN FRC

<img src="https://img.shields.io/badge/Python-3776AB.svg?style=flat-square&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/NumPy-013243.svg?style=flat-square&logo=numpy&logoColor=white" alt="NumPy"/>
<img src="https://img.shields.io/badge/Matplotlib-11557C.svg?style=flat-square&logo=python&logoColor=white" alt="Matplotlib"/>
<img src="https://img.shields.io/badge/Jupyter-F37626.svg?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/HTML5-E34F26.svg?style=flat-square&logo=html5&logoColor=white" alt="HTML5"/>

</div>

## 📖 De qué trata

El juego del dinosaurio de Chrome modelado como un problema de **aprendizaje por refuerzo**. El agente no recibe ninguna regla: prueba acciones, recibe recompensas por sobrevivir y esquivar obstáculos y castigos por chocar, y con el tiempo aprende cuándo saltar.

## ✨ Qué hace

- **Entorno propio (`DinoEnv`)** con interfaz estilo Gymnasium: estados según la fase del salto, la distancia y el tipo de obstáculo; dos acciones (saltar o nada).
- **Agente con Q-Learning** tabular y exploración ε-greedy, más una versión mejorada con inicio variado y bonus de exploración.
- **Evaluación contra la tabla Q óptima (Q\*)**, calculada a partir de las transiciones del entorno, y contra una política al azar y una regla a mano.
- **Visualización en vivo** del entrenamiento en un juego HTML/JavaScript que muestra cada decisión, su motivo y cómo se actualiza la tabla Q.

## 🧠 Cómo aprende

```mermaid
flowchart LR
    E[Entorno<br/>DinoEnv] -->|estado| A[Agente<br/>tabla Q]
    A -->|acción: saltar / nada| E
    E -->|recompensa| A
    A -->|actualiza Q con Q-Learning| A
```

| Evento | Recompensa |
|---|---|
| Sobrevivir un paso | +1 |
| Esquivar un obstáculo | +10 |
| Chocar | −100 |

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Aprendizaje por refuerzo** | Q-Learning tabular, exploración ε-greedy |
| **Cálculo y gráficos** | Python, NumPy, Matplotlib |
| **Visualización** | HTML y JavaScript embebidos en Jupyter |
| **Entorno** | Jupyter, VS Code, Colab |

## 📁 Estructura

```text
IA - Dinosaurio con aprendizaje por refuerzo/
├── Aprendizaje_Automatico_Dinosaurio_E2_E3.ipynb   Entorno, entrenamiento, experimentos y gráficos
├── dino.py                                        Entorno, agentes, tabla Q óptima y gráficos
├── dino_en_vivo.py                                Visualización en vivo del entrenamiento
└── sprites/                                       Imágenes del dinosaurio y los obstáculos
```

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
