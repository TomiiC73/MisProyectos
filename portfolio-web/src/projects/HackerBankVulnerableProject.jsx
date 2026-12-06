import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Diagrama armado a partir de "Banco (Seguridad)/": rutas de app_banco.py y de
// app_enunciados.py, las URLs de FakeGoogle, el sistema de archivos simulado
// (home/, etc/, opt/, srv/) y los docs de vulnerabilidades.
// Esta sección muestra SOLO descripción y diagrama: el laboratorio es
// vulnerable a propósito y no se publica ni su demo ni sus exploits.
const layers = [
  {
    id: "part",
    label: "Participante",
    nodes: [{ id: "part", title: "Navegador del participante", sub: "Corre solo en local", kind: "client" }],
  },
  {
    id: "apps",
    label: "Aplicaciones Flask",
    nodes: [
      {
        id: "banco",
        title: "Banco Nacional",
        sub: "app_banco.py: login, dashboard, transferencias, préstamos, tarjetas y pago de facturas",
        kind: "risk",
      },
      {
        id: "enun",
        title: "Enunciados",
        sub: "app_enunciados.py: guía y verificación de cada desafío",
        kind: "service",
      },
    ],
  },
  {
    id: "lab",
    label: "Piezas del laboratorio",
    nodes: [
      { id: "fake", title: "FakeGoogle", sub: "Proveedor OAuth2 falso: authorize, consent, callback y token JWT", kind: "risk" },
      { id: "fs", title: "Sistema de archivos simulado", sub: "home/, etc/, opt/ y srv/ con pistas ocultas", kind: "data" },
      { id: "db", title: "SQLite", sub: "banco.db con cuentas y datos del banco simulado", kind: "data" },
    ],
  },
];

const edges = [
  { from: "part", to: "banco", label: "HTTP (solo loopback, red aislada)" },
  { from: "part", to: "enun", label: "Lee los enunciados y verifica sus hallazgos" },
  { from: "banco", to: "fake", label: "Flujo OAuth2 sin validar state (CSRF), con client secret expuesto y JWT de secreto débil" },
  { from: "banco", to: "fs", label: "RCE en /transferencias: la inyección de comandos permite recorrer el sistema de archivos" },
  { from: "banco", to: "db", label: "Cuentas, transferencias y tarjetas" },
];

export default function HackerBankVulnerableProject({ links }) {
  return (
    <ProjectShell
      id="hackerbank-vulnerable"
      number="08"
      kicker="Seguridad en el Desarrollo de Software · UTN FRC"
      name="HackerBank vulnerable: entorno de pentesting"
      problem="Un home banking ficticio con vulnerabilidades implementadas a propósito, pensado como un desafío tipo CTF: el participante tiene que encontrar y explotar fallas reales y seguir pistas escondidas en un sistema de archivos simulado."
      stack={["Python", "Flask", "OAuth2", "JWT", "SQLite", "Bootstrap", "JavaScript", "Docker"]}
      notes={["Sin demo pública: vulnerable a propósito"]}
      role="Implementación de las vulnerabilidades controladas y empaquetado del entorno en Docker para desplegarlo de forma reproducible."
      did={[
        "Vulnerabilidades controladas: ejecución remota de comandos (RCE), fallas de lógica en OAuth2 (CSRF por falta de validación de state, client secret expuesto) y evasión de controles en JWT.",
        "Proveedor de identidad falso (FakeGoogle) para mostrar cómo una implementación incorrecta de OAuth2 permite secuestrar cuentas.",
        "Sistema de archivos simulado con credenciales, llaves y exploits ocultos como pistas.",
        "Aplicación aparte con los enunciados de los desafíos, y todo el entorno contenerizado.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={layers}
        edges={edges}
        caption="Generado a partir de las rutas de app_banco.py y app_enunciados.py y de la estructura del proyecto. Solo describe la arquitectura: no incluye pasos de explotación."
      />
    </ProjectShell>
  );
}
