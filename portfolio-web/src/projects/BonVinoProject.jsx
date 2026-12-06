import ProjectShell from "../components/ProjectShell";
import LayeredDiagram from "../components/diagram/LayeredDiagram";

// Diagrama armado a partir de BonVino/: ReporteForm.js (POST con axios),
// ReporteController, ReporteService, GestorRankingVinos, el paquete patron/
// (IAgregado, IIterador, IteradorVinos, IteradorReseñas), InterfazExcel,
// InterfazPDF y application.properties (puerto y SQLite).
const layers = [
  {
    id: "front",
    label: "Navegador",
    nodes: [{ id: "front", title: "Frontend React", sub: "ReporteForm: fechas, tipo de reseña y formato", kind: "client", port: 3000 }],
  },
  {
    id: "api",
    label: "API REST",
    nodes: [{ id: "api", title: "ReporteController y ReporteService", sub: "POST /vinos/reporte-ranking-vinos", kind: "service", port: 8084 }],
  },
  {
    id: "dominio",
    label: "Dominio",
    nodes: [{ id: "gestor", title: "GestorRankingVinos", sub: "Conduce el caso de uso: período, tipo de reseña, filtrado y ranking", kind: "service" }],
  },
  {
    id: "patron",
    label: "Iterator y salida",
    nodes: [
      { id: "iter", title: "Iteradores", sub: "IAgregado, IIterador, IteradorVinos e IteradorReseñas", kind: "service" },
      { id: "export", title: "InterfazExcel e InterfazPDF", sub: "Apache POI e iText", kind: "action" },
    ],
  },
  {
    id: "datos",
    label: "Datos",
    nodes: [
      { id: "db", title: "SQLite", sub: "vinos.db: bodegas, vinos, reseñas, varietales y regiones", kind: "data" },
      { id: "files", title: "Reporte generado", sub: "ReporteRankingVinos.xlsx o .pdf", kind: "data" },
    ],
  },
];

const edges = [
  { from: "front", to: "api", label: "POST con el rango de fechas, tipo de reseña y formato (axios)" },
  { from: "api", to: "gestor", label: "Recorre los pasos del caso de uso" },
  { from: "api", to: "db", label: "VinoRepository.findAll() con Spring Data JPA" },
  { from: "gestor", to: "iter", label: "crearIterador: filtra vinos y reseñas por fecha y tipo de reseñante" },
  { from: "gestor", to: "export", label: "exportarExcel o exportarPDF con el top 10" },
  { from: "export", to: "files", label: "Escribe el archivo del reporte" },
];

export default function BonVinoProject({ links }) {
  return (
    <ProjectShell
      id="bonvino"
      number="14"
      kicker="TP integrador de Diseño de Sistemas de Información · UTN FRC"
      name="Plataforma Web de Gestión y Ranking de Vinos"
      problem="Una red de bodegas necesita el ranking de los 10 mejores vinos según las reseñas de sommeliers dentro de un período. El usuario elige el rango de fechas, el tipo de reseña y el formato, y el sistema arma el reporte con puntaje promedio, bodega, región y varietales."
      stack={["Java 17", "Spring Boot", "Spring Data JPA", "Hibernate", "SQLite", "React", "Axios", "Apache POI", "iText", "Maven", "UML", "Patrón Iterator", "Docker"]}
      role="Desarrollo del trabajo práctico: modelado orientado a objetos del caso de uso, backend y frontend."
      did={[
        "Modelado del caso de uso con diagramas UML y backend en capas.",
        "Búsqueda de vinos y reseñas resuelta con el patrón de diseño Iterator.",
        "Exportación del ranking a Excel (Apache POI) y a PDF (iText).",
        "Frontend en React con el formulario para pedir el reporte, conectado por API REST.",
      ]}
      links={links}
    >
      <LayeredDiagram
        layers={layers}
        edges={edges}
        caption="Generado a partir de ReporteForm.js, el controller, el servicio, el gestor, el paquete patron/ y las interfaces de exportación."
      />
    </ProjectShell>
  );
}
