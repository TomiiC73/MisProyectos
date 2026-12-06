import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Fuente: README y dino.py de 'IA - Dinosaurio con aprendizaje por refuerzo'.
const layers = [
  {
    "id": "env",
    "label": "Entorno",
    "nodes": [
      {
        "id": "env",
        "title": "DinoEnv",
        "sub": "Estados: fase del salto, distancia y obstáculo",
        "kind": "service"
      }
    ]
  },
  {
    "id": "agent",
    "label": "Agente",
    "nodes": [
      {
        "id": "agent",
        "title": "Tabla Q",
        "sub": "Q-Learning con exploración ε-greedy",
        "kind": "ai"
      }
    ]
  },
  {
    "id": "eval",
    "label": "Evaluación",
    "nodes": [
      {
        "id": "opt",
        "title": "Referencias",
        "sub": "Tabla Q óptima, política al azar y regla a mano",
        "kind": "data"
      }
    ]
  }
];

const edges = [
  {
    "from": "env",
    "to": "agent",
    "label": "Estado y recompensa: +1, +10 o −100"
  },
  {
    "from": "agent",
    "to": "env",
    "label": "Acción: saltar o nada"
  },
  {
    "from": "agent",
    "to": "opt",
    "label": "Se compara lo aprendido"
  }
];

export default function DinoProject({ links }) {
  return (
    <ProjectShell
      id="dino-rl"
      number="02"
      kicker={"Aprendizaje Automático · UTN FRC"}
      name={"Dinosaurio con aprendizaje por refuerzo"}
      problem={"Un agente que aprende solo a jugar al juego del dinosaurio de Chrome, esquivando cactus y pájaros a partir de recompensas."}
      stack={["Python", "Q-Learning", "NumPy", "Matplotlib", "Jupyter", "HTML y JavaScript"]}
      role={"Trabajo práctico de Aprendizaje Automático (Licenciatura en Inteligencia Artificial)."}
      did={["Entorno propio (DinoEnv) con interfaz estilo Gymnasium: estados según salto, distancia y tipo de obstáculo.", "Agente con Q-Learning tabular y exploración ε-greedy, más una versión con inicio variado y bonus de exploración.", "Comparación contra la tabla Q óptima, una política al azar y una regla a mano.", "Visualización en vivo del entrenamiento en un juego HTML/JavaScript."]}
      links={links}
    >
      <LayeredDiagram layers={layers} edges={edges} caption={"Basado en dino.py y el README del proyecto."} />
    </ProjectShell>
  );
}
