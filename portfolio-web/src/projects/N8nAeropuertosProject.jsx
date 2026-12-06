import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";
import wf from "../diagrams/generated/aeropuertos.json";

// Diagrama generado por scripts/gen-diagrams.mjs a partir del export real
// cierre_rampa_workflow.json (nodos y conexiones). Ver "Estructura del proyecto".
export default function N8nAeropuertosProject({ links }) {
  return (
    <ProjectShell
      id="n8n-aeropuertos"
      number="09"
      kicker="Automatización · n8n"
      name="Cierre de rampa en aeropuertos (n8n)"
      problem="Cuando se acerca una tormenta, un aeropuerto tiene que decidir rápido si suspende las operaciones en la plataforma y avisar a cada área. El workflow evalúa condiciones meteorológicas y avisos aeronáuticos (NOTAMs), decide si hay que cerrar la rampa y notifica en paralelo."
      stack={["n8n", "Ollama (LLM local)", "JavaScript", "Docker", "Gotenberg", "OpenWeatherMap", "AviationStack", "Telegram", "Trello", "Linux (VM en Azure)", "Nginx"]}
      role="Despliegue de n8n autohospedado, lógica de los flujos en JavaScript e integración del LLM local."
      did={[
        "Desplegué n8n autohospedado en una VM Linux en Azure e integré un LLM local con Ollama para extraer datos estructurados de los NOTAMs, ajustando el procesamiento y la cuantización del modelo.",
        "Programé en JavaScript la evaluación de riesgo en 4 niveles, el triage de vuelos, el cálculo de nuevos horarios y el reporte de incidente.",
        "Notificaciones en paralelo por Telegram, correo y Trello, y reporte en PDF generado con Gotenberg.",
        "Automaticé la migración del workflow entre entornos con scripts sobre la API REST de n8n.",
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
