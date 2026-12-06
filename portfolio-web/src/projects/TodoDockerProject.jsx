import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Fuente: docker-compose.yml, nginx.conf y README de 'DevOps (Docker)'.
const layers = [
  {
    "id": "cli",
    "label": "Cliente",
    "nodes": [
      {
        "id": "browser",
        "title": "Navegador",
        "sub": "",
        "kind": "client"
      }
    ]
  },
  {
    "id": "proxy",
    "label": "Entrada",
    "nodes": [
      {
        "id": "nginx",
        "title": "Nginx",
        "sub": "Proxy reverso, único puerto publicado",
        "kind": "infra"
      }
    ]
  },
  {
    "id": "app",
    "label": "Servicios",
    "nodes": [
      {
        "id": "web",
        "title": "web",
        "sub": "React",
        "kind": "service"
      },
      {
        "id": "api",
        "title": "api",
        "sub": "API REST en Flask",
        "kind": "service"
      },
      {
        "id": "notif",
        "title": "notifications",
        "sub": "FastAPI: correos",
        "kind": "service"
      }
    ]
  },
  {
    "id": "data",
    "label": "Datos",
    "nodes": [
      {
        "id": "db",
        "title": "MySQL",
        "sub": "Volumen persistente",
        "kind": "data"
      }
    ]
  }
];

const edges = [
  {
    "from": "browser",
    "to": "nginx",
    "label": "HTTP :80"
  },
  {
    "from": "nginx",
    "to": "web",
    "label": "/"
  },
  {
    "from": "nginx",
    "to": "api",
    "label": "/api"
  },
  {
    "from": "nginx",
    "to": "notif",
    "label": "/notifications"
  },
  {
    "from": "api",
    "to": "db",
    "label": "Consultas"
  }
];

export default function TodoDockerProject({ links }) {
  return (
    <ProjectShell
      id="todo-docker"
      number="12"
      kicker={"Desarrollo y Operaciones · UTN FRC"}
      name={"Aplicación de tareas dockerizada"}
      problem={"Una aplicación de tareas construida como cinco microservicios en contenedores, con imágenes mínimas, contenedores sin privilegios, secretos fuera del código y un proxy reverso como única puerta de entrada."}
      stack={["Docker", "Docker Compose", "Docker Secrets", "React", "Flask", "FastAPI", "MySQL", "Nginx", "Bash"]}
      notes={["Sin demo local en esta web"]}
      role={"Trabajo práctico de Desarrollo y Operaciones (DevOps)."}
      did={["Cinco servicios orquestados con Docker Compose: frontend, API, notificaciones, base de datos y proxy.", "Docker Secrets para las contraseñas de la base, la clave de Flask y las credenciales SMTP.", "Hardening: cap_drop, sistemas de archivos de solo lectura, healthchecks y red propia.", "Notificaciones por correo desde un servicio FastAPI independiente."]}
      links={links}
    >
      <LayeredDiagram layers={layers} edges={edges} caption={"Basado en docker-compose.yml y nginx.conf del proyecto."} />
    </ProjectShell>
  );
}
