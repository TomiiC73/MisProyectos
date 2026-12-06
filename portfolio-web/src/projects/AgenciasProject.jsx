import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Diagrama armado a partir del código de Agencias/: GWConfig.java (rutas del
// gateway), ResourceServerConfig.java de cada servicio (roles), las URLs
// internas de PosicionService / NotificacionService / APIExternaService y
// application.properties (puertos, SQLite, issuer-uri).
const layers = [
  {
    id: "cliente",
    label: "Cliente",
    nodes: [{ id: "cliente", title: "Cliente / Postman", sub: "Colección con todos los endpoints", kind: "client" }],
  },
  {
    id: "entrada",
    label: "Entrada",
    nodes: [
      {
        id: "gateway",
        title: "API Gateway",
        sub: "Spring Cloud Gateway. Rutas: /api/pruebas, /api/posiciones, /api/reportes, /api/logout y /api/notificaciones",
        kind: "service",
        port: 8080,
      },
    ],
  },
  {
    id: "micro",
    label: "Microservicios",
    nodes: [
      {
        id: "pruebas",
        title: "Pruebas",
        sub: "Pruebas, posiciones y reportes. Roles EMPLEADO, VEHICULO y ADMIN",
        kind: "service",
        port: 8082,
      },
      {
        id: "notif",
        title: "Notificaciones",
        sub: "Avisos a empleados y promociones a interesados",
        kind: "service",
        port: 8083,
      },
    ],
  },
  {
    id: "datos",
    label: "Datos y externos",
    nodes: [
      { id: "db", title: "SQLite", sub: "agencia.db: empleados, interesados, vehículos, pruebas, posiciones y notificaciones", kind: "data" },
      { id: "kc", title: "Keycloak (UTN FRC)", sub: "Emite los tokens JWT del realm backend-tps", kind: "security" },
      { id: "cfg", title: "API externa de configuración", sub: "Radio de la agencia y zonas restringidas", kind: "external" },
    ],
  },
];

const edges = [
  { from: "cliente", to: "gateway", label: "Request HTTP con token JWT (Bearer)" },
  { from: "gateway", to: "pruebas", label: "/api/pruebas, /api/posiciones, /api/reportes y /api/logout" },
  { from: "gateway", to: "notif", label: "/api/notificaciones" },
  { from: "pruebas", to: "notif", label: "POST /api/notificaciones/crear cuando un vehículo sale del radio o entra a una zona restringida" },
  { from: "notif", to: "pruebas", label: "GET /api/pruebas/nro-telefono/{legajo} y /nros-telefono" },
  { from: "pruebas", to: "db", label: "Spring Data JPA / Hibernate" },
  { from: "notif", to: "db", label: "Guarda las notificaciones" },
  { from: "pruebas", to: "cfg", label: "GET de la configuración de radio y zonas restringidas" },
  { from: "pruebas", to: "kc", label: "Valida la firma del JWT (issuer-uri)", dashed: true },
  { from: "notif", to: "kc", label: "Valida la firma del JWT (issuer-uri)", dashed: true },
];

export default function AgenciasProject({ links }) {
  return (
    <ProjectShell
      id="agencias"
      number="13"
      kicker="TP de Backend de Aplicaciones · UTN FRC"
      name="Sistema de Gestión de Agencia de Autos"
      problem="Una agencia presta vehículos a interesados para pruebas de manejo. El sistema registra cada prueba, recibe la posición del vehículo mientras circula, detecta cuando sale del radio permitido o entra a una zona restringida y avisa al empleado a cargo. Además genera reportes de incidentes y kilómetros recorridos."
      stack={["Java 17", "Spring Boot", "Spring Cloud Gateway", "Spring Security", "OAuth2 / JWT", "Keycloak", "JPA / Hibernate", "SQLite", "Maven", "Postman", "Docker"]}
      role="Desarrollo del backend como trabajo práctico de la materia: gateway, microservicios, seguridad y persistencia."
      did={[
        "API Gateway que enruta las peticiones hacia los microservicios de Pruebas y Notificaciones.",
        "Microservicio de Pruebas: alta y finalización de pruebas, seguimiento de posiciones y reportes (incidentes, por empleado, kilómetros y detalle por vehículo).",
        "Microservicio de Notificaciones desacoplado, que también envía promociones a los interesados.",
        "Seguridad con OAuth2 Resource Server: tokens JWT de Keycloak y permisos por rol (EMPLEADO, VEHICULO y ADMIN).",
        "Colección de Postman con todos los endpoints.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={layers}
        edges={edges}
        caption="Generado a partir de GWConfig, los ResourceServerConfig, los servicios que llaman a otros servicios y los application.properties del proyecto."
      />
    </ProjectShell>
  );
}
