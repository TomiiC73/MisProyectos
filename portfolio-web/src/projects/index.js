// Orden en que aparecen los proyectos (el de mi perfil de GitHub). `id` es la
// clave que se busca en public/projects.config.json para los botones.
import DeteccionObjetosProject from "./DeteccionObjetosProject";
import DinoProject from "./DinoProject";
import ToxicidadProject from "./ToxicidadProject";
import MonedasProject from "./MonedasProject";
import PromptInjectionProject from "./PromptInjectionProject";
import HackerBankFido2Project from "./HackerBankFido2Project";
import EscapeRoomProject from "./EscapeRoomProject";
import HackerBankVulnerableProject from "./HackerBankVulnerableProject";
import N8nAeropuertosProject from "./N8nAeropuertosProject";
import N8nTriviaProject from "./N8nTriviaProject";
import PipelineProject from "./PipelineProject";
import TodoDockerProject from "./TodoDockerProject";
import AgenciasProject from "./AgenciasProject";
import BonVinoProject from "./BonVinoProject";
import DoctaCarProject from "./DoctaCarProject";

export const projects = [
  { id: "deteccion-objetos", short: "Detección de objetos", tag: "IA", Component: DeteccionObjetosProject },
  { id: "dino-rl", short: "Dinosaurio con refuerzo", tag: "IA", Component: DinoProject },
  { id: "pln-toxicidad", short: "Toxicidad en redes", tag: "IA · PLN", Component: ToxicidadProject },
  { id: "va-monedas", short: "Medición de monedas", tag: "IA · Visión", Component: MonedasProject },
  { id: "prompt-injection", short: "Prompt injection", tag: "IA · Charla", Component: PromptInjectionProject },
  { id: "hackerbank-fido2", short: "HackerBank FIDO2", tag: "Ciberseguridad", Component: HackerBankFido2Project },
  { id: "escape-room", short: "Escape Room HackerTech", tag: "Ciberseguridad", Component: EscapeRoomProject },
  { id: "hackerbank-vulnerable", short: "HackerBank vulnerable", tag: "Ciberseguridad", Component: HackerBankVulnerableProject },
  { id: "n8n-aeropuertos", short: "n8n: Aeropuertos", tag: "Automatización", Component: N8nAeropuertosProject },
  { id: "n8n-trivia", short: "n8n: Trivia Telegram", tag: "Automatización", Component: N8nTriviaProject },
  { id: "pipeline", short: "Pipeline CI/CD", tag: "DevSecOps", Component: PipelineProject },
  { id: "todo-docker", short: "Tareas dockerizadas", tag: "DevOps", Component: TodoDockerProject },
  { id: "agencias", short: "Agencia de autos", tag: "Backend", Component: AgenciasProject },
  { id: "bonvino", short: "Ranking de vinos", tag: "Full-stack", Component: BonVinoProject },
  { id: "doctacar", short: "doctaCar: alquiler de autos", tag: "Full-stack", Component: DoctaCarProject },
];
