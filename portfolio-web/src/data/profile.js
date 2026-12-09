// Fuente: CV-Tomas_Carrio-ES.pdf. NO se incluyen DNI, CUIL, telefono, direccion
// ni foto: la pagina es publica. Contacto = email, GitHub y LinkedIn.
export const profile = {
  name: "Tomás Ezequiel Carrió",
  shortName: "Tomás Carrió",
  headline: "Backend · DevSecOps · Ciberseguridad · IA aplicada",
  city: "Córdoba, Argentina",
  summary:
    "Estudiante avanzado de Ingeniería en Sistemas de Información (UTN FRC) y de la Licenciatura en Inteligencia Artificial; integrante del grupo de investigación GISSIC, orientado a backend, DevSecOps e IA aplicada.",
  highlights: [
    "Desarrollo APIs y microservicios con Java/Spring Boot y Python/FastAPI.",
    "Automatizo despliegues con pipelines CI/CD con escaneo de seguridad.",
    "Aplico autenticación y autorización con OAuth 2.0, JWT y MFA con FIDO2.",
    "Integro modelos de visión por computadora y LLMs en sistemas funcionales.",
  ],
  closing: "Me apasionan la ciberseguridad y la IA, y tengo muy buena actitud para seguir aprendiendo.",
  education: [
    {
      place: "Universidad Tecnológica Nacional · Facultad Regional Córdoba",
      items: [
        { title: "Ingeniería en Sistemas de Información", period: "2022 – actualidad", note: "Solo resta cursar la tesis" },
        { title: "Licenciatura en Inteligencia Artificial", period: "2026 – actualidad" },
      ],
    },
    {
      place: "Liceo Militar General Paz · Córdoba",
      items: [{ title: "Bachiller en Ciencias Naturales", period: "2016 – 2021" }],
    },
  ],
  research: {
    group: "GISSIC · Grupo de Investigación en Seguridad de Sistemas de Información y Ciberseguridad (UTN FRC)",
    role: "Investigador",
    period: "dic. 2025 – actualidad",
    items: [
      "Charla sobre Prompt Injection en sistemas de selección con IA: simulador de ATS con un LLM para mostrar en vivo cómo instrucciones ocultas en un CV o un correo manipulan la decisión del modelo.",
      "Escape Room de ciberseguridad para HackerTech UTN-FRC: diseño de desafíos técnicos de seguridad para los participantes del evento.",
    ],
  },
  stack: [
    { area: "Lenguajes", items: ["Java", "Python", "JavaScript", "SQL", "Bash"] },
    { area: "Backend", items: ["Spring Boot", "Spring Data", "Spring Security", "Spring Cloud Gateway", "JPA/Hibernate", "FastAPI", "Flask", "Express", "APIs REST", "OpenAPI", "WebSocket", "Microservicios"] },
    { area: "Frontend", items: ["HTML", "CSS", "TypeScript", "React", "Next.js", "Vue.js", "Angular"] },
    { area: "Bases de datos", items: ["MySQL", "MariaDB", "SQL Server", "SQLite", "MongoDB"] },
    { area: "Integración y mensajería", items: ["RabbitMQ", "Webhooks", "n8n"] },
    { area: "IA y datos", items: ["PyTorch", "Hugging Face Transformers", "Ultralytics (YOLO)", "SAM", "OWLv2", "Grounding DINO", "Qwen", "Groq", "Ollama", "MCP", "Aprendizaje por refuerzo", "PySpark", "NumPy", "pandas", "Jupyter"] },
    { area: "Control de versiones", items: ["Git", "GitHub"] },
    { area: "DevOps y cloud", items: ["Linux", "Docker", "Docker Compose", "Kubernetes", "GitLab CI/CD", "GitHub Actions", "Nginx", "AWS", "Azure (VM)"] },
    { area: "Observabilidad y pruebas", items: ["Prometheus", "Grafana", "Jaeger", "JMeter", "Postman/Newman", "pytest", "JUnit"] },
    { area: "Seguridad", items: ["OAuth 2.0 / OIDC", "SAML", "JWT", "Auth0", "MFA/2FA", "WebAuthn/FIDO2 (passkeys)", "SIEM y operaciones SOC", "detect-secrets", "Checkov", "Trivy", "Nmap", "Wireshark", "Burp Suite"] },
    { area: "Entornos de desarrollo", items: ["VS Code", "JetBrains", "Antigravity"] },
    { area: "Research & Planning", items: ["ChatGPT", "Gemini"] },
    { area: "Code Assistants", items: ["Claude Code", "Codex (ChatGPT)", "Antigravity"] },
  ],
  languages: [
    { name: "Español", level: "Nativo" },
    { name: "Inglés", level: "Intermedio (B1)" },
  ],
  contact: {
    email: "tomicarrio73@gmail.com",
    github: "https://github.com/TomiiC73",
    githubLabel: "github.com/TomiiC73",
    linkedin: "https://www.linkedin.com/in/tomi-carrio73/",
    linkedinLabel: "in/tomi-carrio73",
  },
};
