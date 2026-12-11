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

const foto = (nombre) => `${import.meta.env.BASE_URL}escape-room/${nombre}.jpg`;
const fotos = [
  { src: foto("equipo"), alt: "El equipo frente al cartel del escape room" },
  { src: foto("bomba-desactivada"), alt: "Notebook con la pantalla final: bomba desactivada" },
  { src: foto("ganadores"), alt: "Los ganadores del escape room" },
  { src: foto("caja-fuerte"), alt: "Participantes abriendo una caja fuerte", entera: true },
  { src: foto("sala"), alt: "La sala del escape room durante una partida" },
  { src: foto("remeras"), alt: "Remeras de HackerTech Escape Room" },
  { src: foto("grupo"), alt: "Foto grupal después de una partida" },
  { src: foto("presentacion"), alt: "Presentación del evento" },
  { src: foto("hackertech"), alt: "Cartel de HackerTech" },
  { src: foto("cartel"), alt: "Dos integrantes del equipo frente al cartel" },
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
      did={["Login en dos pasos: contraseña y verificación facial con la cámara del navegador.", "Reconocimiento facial 1:1 con features ORB de OpenCV, vulnerable a propósito a fotos.", "Aviso de «bomba desactivada» a un servicio externo del evento, sin bloquear el login.", "Límite de intentos en el inicio de sesión."]}
      links={links}
      fotos={fotos}
    >
      <StageFlow stages={stages} />
    </ProjectShell>
  );
}
