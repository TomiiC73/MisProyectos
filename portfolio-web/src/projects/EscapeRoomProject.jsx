import ProjectShell from "../components/ProjectShell";
import StageFlow from "../components/diagram/StageFlow";

// Fuente: README de 'EscapeRoomHackerTech - UTNFRC'.
const stages = [
  {
    "id": "s0",
    "title": "Login",
    "sub": "Primer factor",
    "kind": "client",
    "items": [
      {
        "name": "Contraseña"
      },
      {
        "name": "Límite de intentos"
      }
    ]
  },
  {
    "id": "s1",
    "title": "Verificación facial",
    "sub": "Sin detección de vida",
    "kind": "security",
    "items": [
      {
        "name": "Cámara del navegador"
      },
      {
        "name": "OpenCV ORB"
      }
    ]
  },
  {
    "id": "s2",
    "title": "Muestras",
    "sub": "Datos del laboratorio",
    "kind": "data",
    "items": [
      {
        "name": "SQLite"
      }
    ]
  },
  {
    "id": "s3",
    "title": "Bomba desactivada",
    "sub": "Tras entrar",
    "kind": "action",
    "items": [
      {
        "name": "Aviso a la pantalla del evento"
      }
    ]
  }
];

export default function EscapeRoomProject({ links }) {
  return (
    <ProjectShell
      id="escape-room"
      number="07"
      kicker={"HackerTech UTN-FRC"}
      name={"Escape Room HackerTech"}
      problem={"Primera versión de HackerBank: los participantes conocen la contraseña de la víctima y deben vulnerar un reconocimiento facial sin detección de vida usando una foto para desactivar la bomba."}
      stack={["Python", "Flask", "OpenCV (ORB)", "NumPy", "Pillow", "JavaScript", "SQLite", "Docker"]}
      notes={["Inseguro a propósito · sin demo pública"]}
      role={"Desarrollo del laboratorio para el evento HackerTech de la UTN FRC."}
      did={["Login en dos pasos: contraseña y verificación facial con la cámara del navegador.", "Reconocimiento facial 1:1 con features ORB de OpenCV, vulnerable a propósito a fotos.", "Aviso de «bomba desactivada» a un servicio externo del evento, sin bloquear el login.", "Límite de intentos en el inicio de sesión."]}
      links={links}
    >
      <StageFlow stages={stages} caption={"Basado en la arquitectura del README (app.py, face_auth.py, bomb_notify.py)."} />
    </ProjectShell>
  );
}
