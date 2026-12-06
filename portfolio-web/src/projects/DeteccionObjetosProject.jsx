import ProjectShell from "../components/ProjectShell";
import StageFlow from "../components/diagram/StageFlow";

// Fuente: README de 'IA - Modelo para detectar objetos en imagenes'.
const stages = [
  {
    "id": "s0",
    "title": "Detección",
    "sub": "Open-vocabulary",
    "kind": "ai",
    "items": [
      {
        "name": "SAM 3"
      },
      {
        "name": "OWLv2"
      },
      {
        "name": "Grounding DINO"
      },
      {
        "name": "YOLOE"
      }
    ]
  },
  {
    "id": "s1",
    "title": "Filtrado",
    "sub": "Limpieza de cajas",
    "kind": "service",
    "items": [
      {
        "name": "Umbral"
      },
      {
        "name": "NMS"
      }
    ]
  },
  {
    "id": "s2",
    "title": "Segmentación",
    "sub": "Máscaras por objeto",
    "kind": "ai",
    "items": [
      {
        "name": "SAM 2.1"
      },
      {
        "name": "Máscaras de SAM 3"
      }
    ]
  },
  {
    "id": "s3",
    "title": "Propiedades",
    "sub": "Por objeto",
    "kind": "service",
    "items": [
      {
        "name": "Color y tamaño"
      },
      {
        "name": "Posición 3×3"
      },
      {
        "name": "Relaciones espaciales"
      }
    ]
  },
  {
    "id": "s4",
    "title": "SceneJSON",
    "sub": "Escena estructurada",
    "kind": "data",
    "items": [
      {
        "name": "JSON Schema"
      },
      {
        "name": "Trazabilidad"
      }
    ]
  },
  {
    "id": "s5",
    "title": "Preguntas",
    "sub": "Sobre la escena",
    "kind": "ai",
    "items": [
      {
        "name": "Motor determinista"
      },
      {
        "name": "LLM Qwen3"
      }
    ]
  }
];

export default function DeteccionObjetosProject({ links }) {
  return (
    <ProjectShell
      id="deteccion-objetos"
      number="01"
      kicker={"Inteligencia Artificial · UTN FRC"}
      name={"Detección y comprensión de objetos"}
      problem={"Un sistema que mira una imagen y la entiende: detecta y segmenta cada objeto, describe la escena en un formato estructurado y responde preguntas sobre ella en lenguaje natural."}
      stack={["Python", "PyTorch", "SAM 3", "SAM 2.1", "OWLv2", "Grounding DINO", "YOLOE", "Qwen3", "JSON Schema", "Kaggle"]}
      role={"Trabajo práctico integrador de Inteligencia Artificial, con competencia en Kaggle."}
      did={["Detección open-vocabulary combinando SAM 3, OWLv2, Grounding DINO y YOLOE, con segmentación SAM 2.1.", "Cálculo de color, tamaño, posición y relaciones espaciales de cada objeto en un SceneJSON validado contra un esquema.", "Preguntas sobre la escena con un motor determinista o con Qwen3 como LLM local.", "Más de 35 experimentos documentados y validación cruzada para las decisiones."]}
      links={links}
    >
      <StageFlow stages={stages} caption={"Basado en el pipeline descrito en el README del proyecto."} />
    </ProjectShell>
  );
}
