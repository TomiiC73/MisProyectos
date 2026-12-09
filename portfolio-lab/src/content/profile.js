// Fuente: CV-Tomas_Carrio-ES.pdf (versión del 2026-12-08). Sin teléfono, DNI, CUIL, dirección ni foto:
// el sitio es público. Contacto = email, GitHub y LinkedIn.
import { proyectos } from "./proyectos.js";

export const perfil = {
  nombre: "Tomás Ezequiel Carrió",
  corto: "Tomás Carrió",
  titular: "Desarrollador Backend / Full Stack",
  areas: "IA aplicada · DevSecOps y Ciberseguridad",
  ubicacion: "Córdoba, Argentina",
  disponibilidad: "Córdoba o remoto · disponible full-time",
  resumen:
    "Construyo APIs y microservicios con Java/Spring Boot y Python/FastAPI, interfaces en React, aplicaciones con LLM y visión artificial, y despliegues con Docker y CI/CD.",
  formacion: [
    { titulo: "Ingeniería en Sistemas de Información", lugar: "UTN FRC", periodo: "2022 – actualidad", nota: "Solo resta la tesis · promedio 8,2/10" },
    { titulo: "Licenciatura en Inteligencia Artificial", lugar: "UTN FRC", periodo: "2026 – actualidad" },
  ],
  investigacion: {
    puesto: "Investigador en Ciberseguridad",
    lugar: "GISSIC, UTN FRC",
    periodo: "dic. 2025 – actualidad",
    items: [
      "Construí un simulador de ATS con un LLM y mostré en vivo, en una charla sobre Prompt Injection, cómo instrucciones ocultas en un CV o un correo manipulan la decisión del modelo.",
      "Diseñé desafíos técnicos para el Escape Room de ciberseguridad de HackerTech UTN-FRC.",
    ],
  },
  idiomas: "Español nativo · Inglés intermedio (B1)",
  contacto: {
    email: "tomicarrio73@gmail.com",
    github: "https://github.com/TomiiC73",
    githubTxt: "github.com/TomiiC73",
    linkedin: "https://www.linkedin.com/in/tomi-carrio73/",
    linkedinTxt: "in/tomi-carrio73",
  },
  cv: "./cv/CV-Tomas_Carrio-web-ES.pdf",
};

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// nombre, área, en (cadenas exactas del stack de los proyectos), p (ids por mención directa en el CV o el
// proyecto), alias (cómo puede aparecer en una búsqueda laboral). Sin proyecto = solo figura en el CV.
const t = (nombre, area, { en = [], p = [], alias = [] } = {}) => ({ nombre, area, en, p, alias: [nombre, ...alias] });

const definicion = [
  t("Java", "Lenguajes", { en: ["Java 17"] }),
  t("Python", "Lenguajes", { en: ["Python"] }),
  t("JavaScript", "Lenguajes", { en: ["JavaScript", "HTML y JavaScript"], alias: ["js", "node", "nodejs"] }),
  t("TypeScript", "Lenguajes", { en: ["TypeScript"],  }),
  t("SQL", "Lenguajes"),
  t("Bash", "Lenguajes", { en: ["Bash"], alias: ["shell"] }),

  t("Spring Boot", "Backend", { en: ["Spring Boot"], alias: ["spring"] }),
  t("Spring Security", "Backend", { en: ["Spring Security"] }),
  t("Spring Cloud Gateway", "Backend", { en: ["Spring Cloud Gateway"], alias: ["api gateway"] }),
  t("JPA / Hibernate", "Backend", { en: ["JPA / Hibernate", "Spring Data JPA", "Hibernate"], alias: ["hibernate", "jpa"] }),
  t("FastAPI", "Backend", { en: ["FastAPI"] }),
  t("Flask", "Backend", { en: ["Flask"] }),
  t("Express", "Backend", { en: ["Express"], alias: ["expressjs"] }),
  t("APIs REST", "Backend", { p: ["doctacar", "agencias", "bonvino"], alias: ["rest", "restful", "api rest", "apis"] }),
  t("OpenAPI", "Backend", { p: ["doctacar"], alias: ["swagger"] }),
  t("WebSocket", "Backend", { p: ["doctacar"], alias: ["websockets"] }),
  t("Microservicios", "Backend", { p: ["agencias", "todo-docker", "pipeline"], alias: ["microservices", "microservicio"] }),
  t("RabbitMQ", "Backend", { en: ["RabbitMQ"], alias: ["mensajeria", "message broker"] }),
  t("n8n", "Backend", { en: ["n8n"], alias: ["automatizacion", "workflows"] }),
  t("React", "Frontend", { en: ["React"], alias: ["reactjs"] }),

  t("SQLite", "Bases de datos", { en: ["SQLite"] }),
  t("MySQL", "Bases de datos", { en: ["MySQL"] }),
  t("MariaDB", "Bases de datos"),
  t("SQL Server", "Bases de datos", { alias: ["mssql"] }),
  t("MongoDB", "Bases de datos", { alias: ["mongo", "nosql"] }),

  t("LLM", "IA y datos", { p: ["deteccion-objetos", "n8n-aeropuertos", "prompt-injection"], alias: ["llms", "large language model", "modelos de lenguaje", "genai", "ia generativa"] }),
  t("RAG", "IA y datos", { alias: ["retrieval augmented generation"] }),
  t("LangChain", "IA y datos"),
  t("LangGraph", "IA y datos"),
  t("Agentes de IA", "IA y datos", { alias: ["agentes", "tool calling", "agents"] }),
  t("MCP", "IA y datos", { alias: ["model context protocol"] }),
  t("FAISS", "IA y datos", { alias: ["vector database", "base vectorial", "pinecone"] }),
  t("PyTorch", "IA y datos", { en: ["PyTorch"], alias: ["torch"] }),
  t("Hugging Face", "IA y datos", { p: ["deteccion-objetos"], alias: ["transformers"] }),
  t("Ultralytics (YOLO)", "IA y datos", { p: ["deteccion-objetos"], alias: ["yolo"] }),
  t("SAM", "IA y datos", { en: ["SAM 3", "SAM 2.1"] }),
  t("Visión artificial", "IA y datos", { p: ["deteccion-objetos", "va-monedas"], alias: ["computer vision", "vision por computadora"] }),
  t("PLN", "IA y datos", { p: ["pln-toxicidad"], alias: ["nlp", "procesamiento de lenguaje natural"] }),
  t("Embeddings", "IA y datos", { en: ["SBERT"], alias: ["sbert"] }),
  t("Aprendizaje por refuerzo", "IA y datos", { en: ["Q-Learning"], alias: ["reinforcement learning"] }),
  t("Ollama", "IA y datos", { en: ["Ollama (LLM local)"] }),
  t("Groq", "IA y datos", { en: ["Groq"] }),
  t("NumPy", "IA y datos", { en: ["NumPy"] }),
  t("pandas", "IA y datos"),
  t("Matplotlib", "IA y datos", { en: ["Matplotlib"] }),
  t("Jupyter", "IA y datos", { en: ["Jupyter"] }),
  t("PySpark", "IA y datos", { alias: ["spark", "apache spark"] }),

  t("Docker", "DevOps y cloud", { en: ["Docker", "Docker Compose", "Docker Secrets"], alias: ["contenedores", "docker compose", "containers"] }),
  t("GitLab CI/CD", "DevOps y cloud", { en: ["GitLab CI/CD"], alias: ["gitlab", "ci/cd", "cicd", "pipelines"] }),
  t("GitHub Actions", "DevOps y cloud", { p: ["doctacar"] }),
  t("Nginx", "DevOps y cloud", { en: ["Nginx"] }),
  t("Linux", "DevOps y cloud", { en: ["Linux (VM en Azure)"] }),
  t("Azure", "DevOps y cloud", { en: ["Azure", "Linux (VM en Azure)"] }),
  t("Kubernetes", "DevOps y cloud", { alias: ["k8s"] }),
  t("AWS", "DevOps y cloud", { alias: ["amazon web services"] }),

  t("OAuth 2.0 / OIDC", "Seguridad", { en: ["OAuth2 / JWT", "OAuth2"], p: ["doctacar"], alias: ["oauth", "oauth2", "oidc", "openid"] }),
  t("JWT", "Seguridad", { en: ["JWT", "OAuth2 / JWT"], alias: ["json web token"] }),
  t("Auth0", "Seguridad", { en: ["Auth0"] }),
  t("Keycloak", "Seguridad", { en: ["Keycloak"] }),
  t("WebAuthn / FIDO2", "Seguridad", { en: ["WebAuthn / FIDO2"], alias: ["fido2", "webauthn", "passkeys"] }),
  t("MFA", "Seguridad", { p: ["hackerbank-fido2"], alias: ["2fa", "multifactor", "autenticacion multifactor"] }),
  t("detect-secrets", "Seguridad", { en: ["detect-secrets"], alias: ["secret scanning"] }),
  t("Checkov", "Seguridad", { en: ["Checkov"], alias: ["iac"] }),
  t("Trivy", "Seguridad", { en: ["Trivy"], alias: ["vulnerability scanning"] }),
  t("SAML", "Seguridad"),
  t("SIEM / SOC", "Seguridad", { alias: ["siem", "soc"] }),
  t("Nmap, Wireshark y Burp Suite", "Seguridad", { alias: ["nmap", "wireshark", "burp", "pentesting"] }),

  t("pytest", "Pruebas y observabilidad", { p: ["doctacar"] }),
  t("JUnit", "Pruebas y observabilidad"),
  t("Postman / Newman", "Pruebas y observabilidad", { en: ["Postman"], p: ["doctacar"], alias: ["postman", "newman"] }),
  t("JMeter", "Pruebas y observabilidad", { p: ["doctacar"], alias: ["load testing", "pruebas de carga"] }),
  t("Prometheus", "Pruebas y observabilidad", { en: ["Prometheus"] }),
  t("Grafana", "Pruebas y observabilidad", { en: ["Grafana"] }),
  t("Jaeger", "Pruebas y observabilidad", { en: ["Jaeger"], alias: ["tracing", "opentelemetry"] }),
];

export const tecnologias = definicion.map((d) => {
  const enteras = new Set(d.en.map(norm));
  const ids = new Set(d.p);
  for (const pr of proyectos) if (pr.stack.some((s) => enteras.has(norm(s)))) ids.add(pr.id);
  return { nombre: d.nombre, area: d.area, alias: d.alias, proyectos: [...ids] };
});

export const areasTecnologia = [...new Set(definicion.map((d) => d.area))];
