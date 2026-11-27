# Dinosaurio de Chrome con aprendizaje por refuerzo

Trabajo práctico de Aprendizaje Automático (Licenciatura en Inteligencia Artificial, UTN FRC). Un agente aprende solo a jugar al juego del dinosaurio de Chrome, esquivando cactus y pájaros a partir de recompensas.

## Qué hace

- **Entorno (`DinoEnv`)**: modela el juego como un problema de aprendizaje por refuerzo con interfaz estilo Gymnasium (`reset()` y `step(accion)`). El estado combina la fase del salto, la distancia y el tipo de obstáculo; hay dos acciones (saltar o no hacer nada) y una recompensa que premia sobrevivir y esquivar, y castiga fuerte el choque.
- **Agente (`AgenteQ`)**: Q-Learning tabular con exploración ε-greedy. La versión mejorada (`AgenteQMejorado`) suma inicio variado de episodios y bonus de exploración para aprender toda la tabla Q.
- **Evaluación**: compara lo aprendido contra la tabla Q óptima (Q*), calculada a partir de las transiciones del entorno, y contra una política al azar y una regla escrita a mano.
- **Visualización en vivo (`dino_en_vivo.py`)**: graba el entrenamiento y lo reproduce en un juego HTML/JavaScript que muestra, paso a paso, la acción elegida y su motivo, la corrección de la tabla Q, ε y α.

## Archivos

| Archivo | Contenido |
|---|---|
| `Aprendizaje_Automatico_Dinosaurio_E2_E3.ipynb` | Notebook con el entorno, el entrenamiento, los experimentos y los gráficos. |
| `dino.py` | Entorno, agentes, tabla Q óptima y funciones de gráficos. |
| `dino_en_vivo.py` | Pantalla en vivo del entrenamiento. |
| `sprites/` | Imágenes del dinosaurio y los obstáculos. |

## Cómo ejecutarlo

```bash
pip install numpy matplotlib pillow jupyter
```

Abrir `Aprendizaje_Automatico_Dinosaurio_E2_E3.ipynb` en Jupyter, VS Code o Colab y ejecutar todas las celdas.

**Tecnologías:** Python, NumPy, Matplotlib, Q-Learning, Jupyter, HTML/JavaScript.
