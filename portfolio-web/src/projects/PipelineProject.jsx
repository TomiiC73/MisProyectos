import ProjectShell from "../components/ProjectShell";
import StageFlow from "../components/diagram/StageFlow";
import pipeline from "../diagrams/generated/pipeline.json";

// Las 8 etapas y sus jobs salen de .gitlab-ci.yml y .gitlab/ci/*.yml
// (scripts/gen-diagrams.mjs). No se muestran hosts, IPs ni variables del pipeline.
export default function PipelineProject({ links }) {
  return (
    <ProjectShell
      id="pipeline"
      number="11"
      kicker="DevOps · UTN FRC"
      name="Pipeline CI/CD y seguridad automatizada"
      problem="Una aplicación web con microservicios contenerizada (API, web, base de datos, notificaciones y Nginx) se despliega mediante un pipeline de integración y entrega continua en el que cada etapa agrega un control de seguridad."
      stack={["GitLab CI/CD", "Docker", "Docker Compose", "Docker Secrets", "Nginx", "detect-secrets", "Checkov", "Trivy", "Hadolint", "React", "Flask", "FastAPI"]}
      notes={["Docker: no aplica (es configuración de pipeline, no una app)"]}
      role="Diseño del pipeline de 8 etapas y configuración de Nginx como proxy reverso con HTTPS."
      did={[
        "Pipeline de 8 etapas: escaneo de secretos, linting, análisis de Dockerfiles e infraestructura, build, escaneo de imágenes, deploy y pruebas de producción.",
        "Escaneo de secretos con detect-secrets, análisis de Dockerfiles con Hadolint e infraestructura con Checkov, y escaneo de imágenes con Trivy.",
        "Build y publicación de las imágenes de cada servicio, y despliegue con Docker Compose y Docker Secrets.",
        "Nginx como proxy reverso con HTTPS delante de la aplicación.",
      ]}
      links={links}
    >
      <StageFlow
        stages={pipeline.stages}
        caption={`Generado desde ${pipeline.source}: ${pipeline.stageCount} etapas y ${pipeline.jobCount} jobs.`}
      />
    </ProjectShell>
  );
}
