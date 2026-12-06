import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Diagrama armado a partir de DoctaCar/docker-compose.yml (servicios, puertos y variables),
// api/src (routes, managers, services, consumers) y documentacion/4-arquitectura.md.
const layers = [
  {
    id: "clientes",
    label: "Clientes",
    nodes: [
      { id: "panel", title: "Panel web", sub: "React + TypeScript servido por nginx. Pasa /api y /ws a la API", kind: "client", port: 3001 },
      { id: "integ", title: "Sistemas integradores", sub: "Token JWT de Auth0 (client_credentials) o x-api-key", kind: "client" },
    ],
  },
  {
    id: "api",
    label: "Backend",
    nodes: [
      { id: "api", title: "API REST + WebSocket", sub: "FastAPI. Capas routes, managers y services; migraciones Alembic", kind: "service", port: 8000 },
      { id: "worker", title: "Worker", sub: "Consume reserva.confirmada y notifica al cliente (mismo código que la API)", kind: "service" },
    ],
  },
  {
    id: "datos",
    label: "Datos y mensajería",
    nodes: [
      { id: "db", title: "SQLite", sub: "alquiler.db en un volumen compartido por API y worker", kind: "data" },
      { id: "broker", title: "RabbitMQ", sub: "Cola notificaciones", kind: "data" },
      { id: "auth0", title: "Auth0", sub: "Emite y valida los tokens de los sistemas integradores", kind: "security" },
    ],
  },
  {
    id: "obs",
    label: "Observabilidad",
    nodes: [
      { id: "prom", title: "Prometheus + Grafana", sub: "Latencia p95, throughput y errores", kind: "external", port: 3000 },
      { id: "jaeger", title: "Jaeger", sub: "Trazas OpenTelemetry entre API, broker y worker", kind: "external", port: 16686 },
    ],
  },
];

const edges = [
  { from: "panel", to: "api", label: "REST y WebSocket (disponibilidad en vivo)" },
  { from: "integ", to: "api", label: "REST con JWT de Auth0 o x-api-key" },
  { from: "api", to: "db", label: "SQLAlchemy" },
  { from: "api", to: "broker", label: "Publica reserva.confirmada" },
  { from: "broker", to: "worker", label: "Entrega el evento" },
  { from: "worker", to: "db", label: "Registra la notificación" },
  { from: "api", to: "auth0", label: "Valida la firma del JWT (JWKS)", dashed: true },
  { from: "api", to: "prom", label: "Métricas", dashed: true },
  { from: "api", to: "jaeger", label: "Trazas OTLP gRPC", dashed: true },
];

export default function DoctaCarProject({ links }) {
  return (
    <ProjectShell
      id="doctacar"
      number="15"
      kicker="TPI de Integración de Aplicaciones en Entornos Web · UTN FRC · 2026"
      name="doctaCar"
      problem="Una empresa alquila autos en varias sucursales y necesita evitar que el mismo auto quede reservado dos veces para fechas que se superponen. Cualquier persona ve los autos disponibles, se registra y reserva; un operador administra la flota y las reservas. Al confirmar, el sistema valida la disponibilidad, bloquea el auto, verifica al cliente y genera el contrato."
      stack={["Python", "FastAPI", "SQLAlchemy", "Alembic", "SQLite", "React", "TypeScript", "Vite", "RabbitMQ", "Auth0", "JWT", "OpenTelemetry", "Prometheus", "Grafana", "Jaeger", "Docker", "Nginx", "Postman"]}
      role="Integrante del equipo de cinco personas que desarrolló el TPI (dominio 7 de la cátedra)."
      did={[
        "API REST con contrato OpenAPI y Swagger UI: CRUD de vehículos y reservas.",
        "Confirmación de reserva en varios pasos, que valida disponibilidad, bloquea el vehículo, verifica la licencia y genera el contrato.",
        "Seguridad con OAuth 2.0: JWT de Auth0 con scopes, cuentas propias con cookies HttpOnly y un endpoint con x-api-key.",
        "Evento reserva.confirmada en RabbitMQ y un worker que notifica al cliente sin demorar la API.",
        "Disponibilidad en vivo por WebSocket y observabilidad con logs JSON, Prometheus, Grafana y Jaeger.",
        "Pruebas con pytest, colección de Postman con Newman y prueba de carga con JMeter.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={layers}
        edges={edges}
        caption="Generado a partir del docker-compose.yml, los módulos de api/src y el documento de arquitectura del proyecto."
      />
    </ProjectShell>
  );
}
