import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Fuente: README y server.js de 'Charla IA'. No incluye claves ni datos de correo.
const layers = [
  {
    "id": "cli",
    "label": "Entradas",
    "nodes": [
      {
        "id": "web",
        "title": "Navegador",
        "sub": "Subida de CVs en PDF",
        "kind": "client"
      },
      {
        "id": "mail",
        "title": "Correo entrante",
        "sub": "IMAP y servidor SMTP local",
        "kind": "external"
      }
    ]
  },
  {
    "id": "app",
    "label": "Aplicación",
    "nodes": [
      {
        "id": "api",
        "title": "Express",
        "sub": "POST /api/analyze",
        "kind": "service"
      },
      {
        "id": "inbox",
        "title": "Análisis de emails",
        "sub": "Bandeja e inbox",
        "kind": "service"
      }
    ]
  },
  {
    "id": "proc",
    "label": "Procesamiento",
    "nodes": [
      {
        "id": "pdf",
        "title": "pdf-parse",
        "sub": "Extrae el texto",
        "kind": "service"
      }
    ]
  },
  {
    "id": "llm",
    "label": "Modelo",
    "nodes": [
      {
        "id": "groq",
        "title": "Groq API",
        "sub": "LLM que puntúa y responde",
        "kind": "ai"
      }
    ]
  }
];

const edges = [
  {
    "from": "web",
    "to": "api",
    "label": "CVs en PDF"
  },
  {
    "from": "api",
    "to": "pdf",
    "label": "Extracción de texto"
  },
  {
    "from": "pdf",
    "to": "groq",
    "label": "Texto del CV"
  },
  {
    "from": "mail",
    "to": "inbox",
    "label": "Correos"
  },
  {
    "from": "inbox",
    "to": "groq",
    "label": "Contenido del correo"
  }
];

export default function PromptInjectionProject({ links }) {
  return (
    <ProjectShell
      id="prompt-injection"
      number="05"
      kicker={"Charla · Seguridad en IA"}
      name={"Laboratorio de prompt injection"}
      problem={"Simulador de un filtro de candidatos (ATS) con IA que evalúa CVs en PDF con un LLM, para mostrar en vivo cómo instrucciones ocultas en un documento o un correo manipulan la decisión del modelo."}
      stack={["Node.js", "Express", "Multer", "pdf-parse", "Groq", "IMAP", "SMTP", "HTML y JavaScript"]}
      notes={["Sin demo local en esta web"]}
      role={"Material de la charla «Prompt Injection: cómo romper la IA»."}
      did={["Análisis de hasta 10 CVs en PDF: puntaje, fortalezas y debilidades de cada candidato.", "CVs de ejemplo con y sin prompts ocultos para comparar el resultado del modelo.", "Prompt injection indirecto sobre un asistente de correo con un mensaje malicioso de apariencia idéntica.", "Servidor SMTP local y bandeja IMAP para analizar correos enviados durante la charla."]}
      links={links}
    >
      <LayeredDiagram layers={layers} edges={edges} caption={"Basado en server.js, src/ y el README del proyecto."} />
    </ProjectShell>
  );
}
