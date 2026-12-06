import ProjectShell from "../components/ProjectShell";
import StageFlow from "../components/diagram/StageFlow";

// Fuente: README de 'IA - PLN para detectar comentarios toxicos'.
const stages = [
  {
    "id": "s0",
    "title": "Corpus",
    "sub": "1.000 comentarios",
    "kind": "data",
    "items": [
      {
        "name": "No tóxico"
      },
      {
        "name": "Agresivo"
      },
      {
        "name": "Discurso de odio"
      }
    ]
  },
  {
    "id": "s1",
    "title": "Representación",
    "sub": "Dos ramas",
    "kind": "ai",
    "items": [
      {
        "name": "TF-IDF (lematización UDPipe)"
      },
      {
        "name": "Embeddings SBERT"
      }
    ]
  },
  {
    "id": "s2",
    "title": "Modelos",
    "sub": "En Orange",
    "kind": "service",
    "items": [
      {
        "name": "Naive Bayes"
      },
      {
        "name": "Regresión Logística"
      },
      {
        "name": "Constant (base)"
      }
    ]
  },
  {
    "id": "s3",
    "title": "Evaluación",
    "sub": "10-fold estratificado",
    "kind": "action",
    "items": [
      {
        "name": "Test and Score"
      },
      {
        "name": "Matriz de confusión"
      },
      {
        "name": "Auditoría con AntConc"
      }
    ]
  }
];

export default function ToxicidadProject({ links }) {
  return (
    <ProjectShell
      id="pln-toxicidad"
      number="03"
      kicker={"Visión Artificial y Lenguaje Natural · UTN FRC"}
      name={"Detección de toxicidad en redes"}
      problem={"Clasificación de comentarios en español como no tóxicos, agresivos o discurso de odio, comparando PLN clásico contra embeddings de un Transformer."}
      stack={["Orange Data Mining", "TF-IDF", "SBERT", "Naive Bayes", "Regresión Logística", "Voyant Tools", "AntConc"]}
      role={"Trabajo práctico integrador realizado en grupo."}
      did={["Dos ramas comparadas sobre 1.000 comentarios: TF-IDF con lematización y embeddings SBERT sobre el texto original.", "Evaluación con clases desbalanceadas: Macro F1 frente a exactitud, con una línea base constante.", "Detección de fuga de datos por duplicados como explicación del 100 % obtenido.", "Auditoría lingüística de casos difíciles con AntConc."]}
      links={links}
    >
      <StageFlow stages={stages} caption={"Basado en el workflow de Orange descrito en el README."} />
    </ProjectShell>
  );
}
