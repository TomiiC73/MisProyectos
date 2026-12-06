import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Diagrama armado a partir de "HackerTech - UTNFRC/": rutas de banco_app/app.py,
// webauthn_auth.py, rate_limit.py, db.py (tablas) y vercel-proxy/vercel.json.
const layers = [
  {
    id: "cliente",
    label: "Dispositivo",
    nodes: [
      {
        id: "browser",
        title: "Navegador y autenticador",
        sub: "navigator.credentials con Windows Hello, Touch ID o llave física",
        kind: "client",
      },
    ],
  },
  {
    id: "proxy",
    label: "Despliegue público",
    nodes: [{ id: "vercel", title: "Proxy en Vercel", sub: "vercel-proxy: reescribe todas las rutas hacia el origen", kind: "infra" }],
  },
  {
    id: "app",
    label: "Aplicación",
    nodes: [
      {
        id: "flask",
        title: "HackerBank (app.py)",
        sub: "Flask: /login, /signup, /dashboard, /webauthn y /api/login, /api/signup, /api/webauthn/*",
        kind: "service",
        port: 5000,
      },
    ],
  },
  {
    id: "modulos",
    label: "Módulos",
    nodes: [
      {
        id: "webauthn",
        title: "webauthn_auth.py",
        sub: "Registro y autenticación FIDO2: challenge de un solo uso, validación de origen y contador de uso",
        kind: "security",
      },
      { id: "rate", title: "rate_limit.py", sub: "Bloqueo del login tras 5 fallos en 5 minutos", kind: "security" },
      { id: "db", title: "SQLite", sub: "hackerbank.db: users, cards, movements y webauthn_credentials (clave pública)", kind: "data" },
    ],
  },
];

const edges = [
  { from: "browser", to: "vercel", label: "HTTPS (despliegue público)", dashed: true },
  { from: "browser", to: "flask", label: "Login con contraseña y segunda verificación con la passkey (localhost:5000 en la demo local)" },
  { from: "vercel", to: "flask", label: "rewrites de / y /:path* hacia el origen", dashed: true },
  { from: "flask", to: "webauthn", label: "register/begin y complete, authenticate/begin y complete" },
  { from: "flask", to: "rate", label: "Cuenta los intentos fallidos de login" },
  { from: "flask", to: "db", label: "Consultas parametrizadas; guarda la clave pública y el sign_count" },
];

export default function HackerBankFido2Project({ links }) {
  return (
    <ProjectShell
      id="hackerbank-fido2"
      number="06"
      kicker="HackerTech UTN-FRC"
      name="HackerBank con autenticación FIDO2"
      problem="Un banco ficticio usado como laboratorio de seguridad en el evento HackerTech de la UTN FRC. Reemplaza el segundo factor basado en reconocimiento facial por passkeys WebAuthn/FIDO2, sin procesar datos biométricos en la aplicación."
      stack={["Python", "Flask", "WebAuthn / FIDO2", "JavaScript", "SQLite", "Docker", "Azure", "Vercel"]}
      role="Reemplazo del segundo factor de autenticación (MFA/2FA) por passkeys y empaquetado del entorno en Docker."
      did={[
        "Segundo factor con WebAuthn/FIDO2: challenge-response, validación de origen y clave pública en el servidor.",
        "La biometría se usa solo en el dispositivo del usuario para desbloquear la clave privada: la aplicación nunca la recibe.",
        "Flujo completo de registro y verificación de la passkey, con contador de uso y límite de intentos de login.",
        "Guía para el equipo instructor y despliegue reproducible con Docker.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={layers}
        edges={edges}
        caption="Generado a partir de las rutas de app.py, webauthn_auth.py, rate_limit.py, el esquema de db.py y vercel-proxy/vercel.json."
      />
    </ProjectShell>
  );
}
