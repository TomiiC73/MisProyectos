import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";
import wf from "../diagrams/generated/trivia.json";

// Diagrama generado por scripts/gen-diagrams.mjs a partir del export real
// trivia_telegram.json (nodos y conexiones).
export default function N8nTriviaProject({ links }) {
  return (
    <ProjectShell
      id="n8n-trivia"
      number="10"
      kicker="Automatización · n8n"
      name="Trivia en vivo por Telegram (n8n)"
      problem="Un bot de trivia para jugar en vivo durante una charla: los participantes se unen y responden desde Telegram, y un segundo bot de administrador controla la partida y ve las respuestas en tiempo real."
      stack={["n8n", "Telegram Bot API", "JavaScript", "Node.js", "node:test", "API REST de n8n"]}
      role="Diseño del flujo, de la máquina de estados del juego y de los scripts de importación."
      did={[
        "Máquina de estados del juego (inactivo, lobby y jugando) programada en JavaScript dentro de n8n.",
        "Dos bots separados: uno para jugadores y otro para el organizador, con los comandos /iniciar, /comenzar, /detener, /reiniciar y /resetear.",
        "Avisos en vivo al organizador y tabla de clasificación automática cuando todos terminan.",
        "Lógica del juego testeable sin n8n, y scripts que importan, configuran y activan el workflow por la API REST.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={wf.layers}
        edges={wf.edges}
        caption={`Generado desde ${wf.source}: ${wf.nodeCount} nodos y ${wf.connectionCount} conexiones agrupados en etapas. Cada tarjeta lista los nodos reales del workflow.`}
      />
    </ProjectShell>
  );
}
