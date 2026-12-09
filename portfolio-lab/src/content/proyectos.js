// Fuente única de los 15 proyectos. Los textos base (problema, stack, qué hice) vienen de
// portfolio-web/src/projects/*.jsx (proyectos.base.json); acá se agregan el grupo, el resumen
// de una línea y, en los cuatro casos completos, las decisiones documentadas en cada repo.
// Regla: ningún dato sin fuente. Lo que no está documentado no se escribe.
import base from "./proyectos.base.json";
import tuPalabra from "./enTusPalabras.js";

export const grupos = [
  { id: "backend", nombre: "Backend y Full Stack", corto: "Backend" },
  { id: "devsecops", nombre: "DevSecOps", corto: "DevSecOps" },
  { id: "ciber", nombre: "Ciberseguridad", corto: "Seguridad" },
  { id: "ia", nombre: "IA aplicada", corto: "IA" },
  { id: "auto", nombre: "Automatización", corto: "Automatización" },
];

const GH = "https://github.com/TomiiC73/Proyectos/tree/main/";

const meta = {
  doctacar: {
    grupo: "backend", tambien: ["devsecops", "ciber"], corto: "doctaCar", destacado: true,
    resumen: "Alquiler de autos que nunca se reservan dos veces para las mismas fechas.",
    resultado: "77 pruebas automáticas",
    // Confirmado por Tomás el 2026-12-09. Ojo: el ADR 0002 del repo dice «Somos cinco personas».
    rol: "Desarrollo individual del TPI: API, panel web, pruebas y observabilidad.",
    docker: true,
  },
  agencias: {
    grupo: "backend", tambien: ["ciber"], corto: "Agencias",
    resumen: "Gateway y microservicios que detectan autos fuera del radio permitido.",
    resultado: "16 endpoints REST", docker: true,
  },
  bonvino: {
    grupo: "backend", tambien: [], corto: "BonVino",
    resumen: "Ranking de los 10 mejores vinos, resuelto con el patrón Iterator.", docker: true,
  },
  pipeline: {
    grupo: "devsecops", tambien: ["ciber"], corto: "Pipeline CI/CD", destacado: true,
    resumen: "Pipeline de GitLab con un control de seguridad en cada una de sus 8 etapas.",
    resultado: "8 etapas", docker: true,
  },
  "todo-docker": {
    grupo: "devsecops", tambien: [], corto: "Tareas dockerizadas",
    resumen: "Cinco microservicios en contenedores sin privilegios y con secretos fuera del código.", docker: true,
  },
  "hackerbank-fido2": {
    grupo: "ciber", tambien: ["devsecops"], corto: "HackerBank FIDO2", destacado: true,
    resumen: "Segundo factor con passkeys en lugar de una foto de la cara.", docker: true,
  },
  "escape-room": {
    grupo: "ciber", tambien: [], corto: "Escape Room",
    resumen: "Escape room donde una foto vulnera un reconocimiento facial sin detección de vida.", docker: true,
  },
  "hackerbank-vulnerable": {
    grupo: "ciber", tambien: [], corto: "Banco vulnerable",
    resumen: "Banco con vulnerabilidades intencionales para practicar hacking ético.", docker: true,
  },
  "deteccion-objetos": {
    grupo: "ia", tambien: [], corto: "Detección de objetos", destacado: true,
    resumen: "Mira una imagen, describe la escena y responde preguntas sobre ella.",
    resultado: "Más de 35 experimentos documentados",
  },
  "dino-rl": {
    grupo: "ia", tambien: [], corto: "Dinosaurio RL",
    resumen: "Agente que aprende solo a jugar al dinosaurio de Chrome.",
  },
  "pln-toxicidad": {
    grupo: "ia", tambien: [], corto: "Toxicidad (PLN)",
    resumen: "Clasifica comentarios tóxicos y detectó una fuga de datos que inflaba el resultado.",
    resultado: "1.000 comentarios, 3 clases",
  },
  "va-monedas": {
    grupo: "ia", tambien: [], corto: "Monedas",
    resumen: "Cuenta y mide monedas con luz despareja y monedas que se tocan.",
    resultado: "12 de 12 monedas",
  },
  "prompt-injection": {
    grupo: "ia", tambien: ["ciber"], corto: "Prompt injection",
    resumen: "Simulador de ATS con IA para mostrar cómo un texto oculto cambia su decisión.",
  },
  "n8n-aeropuertos": {
    grupo: "auto", tambien: ["ia"], corto: "n8n Aeropuertos",
    resumen: "Decide si se cierra la rampa con clima y avisos aeronáuticos, con un LLM local.", docker: true,
  },
  "n8n-trivia": {
    grupo: "auto", tambien: [], corto: "n8n Trivia",
    resumen: "Trivia en vivo por Telegram con dos bots y una máquina de estados.", docker: true,
  },
};

// Casos completos: todo sale de los ADR y reportes de cada repo.
const casos = {
  doctacar: {
    fuente: { texto: "8 decisiones de arquitectura (ADR)", url: GH + "DoctaCar/documentacion/5-decisiones" },
    decisiones: [
      { tema: "Base de datos", elegi: "SQLite", descarte: [
        { nombre: "PostgreSQL", motivo: "suma un servidor más y no hace falta lo que ofrece de más" },
        { nombre: "MongoDB", motivo: "los datos son relacionales y habría que cuidar la integridad a mano" },
      ] },
      { tema: "Eventos", elegi: "RabbitMQ", descarte: [
        { nombre: "Kafka", motivo: "está pensado para volúmenes mucho mayores y no trae consola web" },
        { nombre: "Amazon SQS", motivo: "necesita una cuenta de AWS" },
      ] },
      { tema: "Autorización", elegi: "Auth0", descarte: [
        { nombre: "Keycloak propio", motivo: "agrega un contenedor y obliga a mantener realm, clientes y scopes" },
        { nombre: "Tokens emitidos por la API", motivo: "la API debe validar tokens, no emitirlos" },
      ] },
      { tema: "Estilo de API", elegi: "REST con OpenAPI", descarte: [
        { nombre: "gRPC", motivo: "rinde más, pero a este volumen no se nota y exigía un proxy para el navegador" },
      ] },
      { tema: "Observabilidad", elegi: "Prometheus, Grafana y Jaeger", descarte: [
        { nombre: "Stack ELK", motivo: "pesado para una máquina de desarrollo" },
        { nombre: "Solo logs", motivo: "no da percentiles de latencia ni el recorrido entre servicios" },
      ] },
    ],
    obstaculo: "La prueba de carga mostró errores 500 («database is locked») al escribir. Se resolvió con BEGIN IMMEDIATE y el modo WAL de SQLite.",
    limites: [
      "SQLite acepta un solo escritor a la vez: sirve a esta escala, no para muchos servidores escribiendo.",
      "Si RabbitMQ está caído al publicar, el evento se pierde y queda en el log.",
    ],
  },
  "deteccion-objetos": {
    fuente: { texto: "Bitácora de experimentos", url: GH + "IA%20-%20Modelo%20para%20detectar%20objetos%20en%20imagenes/EXPERIMENTOS.md" },
    decisiones: [
      { tema: "LLM de interpretación", elegi: "Qwen3-1.7B", descarte: [
        { nombre: "Qwen2.5-1.5B-Instruct", motivo: "interpretó bien 46 de 60 consignas contra 55 de 60 de Qwen3" },
      ] },
      { tema: "Detector base", elegi: "OWLv2 base", descarte: [
        { nombre: "OWLv2 large", motivo: "F1 de cajas 0,6163 contra 0,6463 y unas 4 veces más lento" },
      ] },
    ],
    obstaculo: "Al describir la escena con el JSON completo, el modelo inventaba objetos. Pasó a describir hechos calculados por código.",
    limites: [
      "El umbral se eligió sobre el mismo conjunto en el que se reporta el F1: el resultado es optimista.",
    ],
  },
  "hackerbank-fido2": {
    fuente: { texto: "Versión anterior conservada", url: GH + "HackerTech%20-%20UTNFRC/banco_app/_legacy_face_auth" },
    decisiones: [
      { tema: "Segundo factor", elegi: "Passkeys WebAuthn/FIDO2", descarte: [
        { nombre: "Reconocimiento facial propio", motivo: "se podía engañar con una foto" },
      ] },
    ],
    obstaculo: null,
    limites: [],
  },
  pipeline: {
    fuente: { texto: "Conclusiones del trabajo", url: GH + "DevOps%20(Gitlab%20CI-CD)" },
    decisiones: [
      { tema: "Estructura del pipeline", elegi: "Un archivo por etapa, con plantillas reutilizables", descarte: [
        { nombre: "Un único archivo", motivo: "tenía más de 1.100 líneas; el principal quedó en 75" },
      ] },
    ],
    obstaculo: null,
    limites: ["Los trabajos corren en secuencia; paralelizarlos es una mejora propuesta."],
  },
};

export const etapasPipeline = [
  { id: "secrets", nombre: "Secretos", herramienta: "detect-secrets" },
  { id: "lint", nombre: "Código", herramienta: "flake8, pylint, ESLint" },
  { id: "docker", nombre: "Dockerfiles", herramienta: "hadolint" },
  { id: "iac", nombre: "Infraestructura", herramienta: "Checkov" },
  { id: "build", nombre: "Build", herramienta: "Docker" },
  { id: "scan", nombre: "Imágenes", herramienta: "Trivy" },
  { id: "deploy", nombre: "Deploy", herramienta: "SSH y Compose" },
  { id: "tests", nombre: "Pruebas de producción", herramienta: "health checks" },
];

const orden = ["doctacar", "agencias", "bonvino", "pipeline", "todo-docker", "hackerbank-fido2", "escape-room",
  "hackerbank-vulnerable", "deteccion-objetos", "dino-rl", "pln-toxicidad", "va-monedas", "prompt-injection",
  "n8n-aeropuertos", "n8n-trivia"];

export const proyectos = orden.map((id) => {
  const b = base[id];
  const m = meta[id];
  const c = casos[id] ?? null;
  const propias = c ? tuPalabra[id] ?? {} : {};
  return {
    id,
    nombre: b.name,
    corto: m.corto,
    contexto: b.kicker,
    grupo: m.grupo,
    tambien: m.tambien,
    destacado: !!m.destacado,
    resumen: m.resumen,
    resultado: m.resultado ?? null,
    problema: b.problem,
    rol: m.rol ?? b.role,
    hice: b.did,
    stack: b.stack,
    // Sin repo público no se muestra enlace (el banco vulnerable nunca se enlaza).
    repo: b.repo,
    docker: !!m.docker,
    sinDemoPublica: (b.notes ?? []).some((n) => /sin demo/i.test(n)),
    caso: c && {
      ...c,
      // Texto propio de Tomás (src/content/enTusPalabras.js): si está vacío, no se muestra.
      dificil: (propias.dificil ?? "").trim() || null,
    },
  };
});

export const porGrupo = (id) => proyectos.filter((p) => p.grupo === id);
export const buscar = (id) => proyectos.find((p) => p.id === id);
