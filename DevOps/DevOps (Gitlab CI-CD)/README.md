<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Pipeline CI/CD" width="100%"/>

# 🛡️ Pipeline CI/CD con Seguridad Automatizada

**Integración y despliegue continuo en GitLab con controles de seguridad en cada etapa**

Trabajo práctico de **Desarrollo y Operaciones (DevOps)** · UTN FRC

<img src="../../assets/badges/gitlab-ci-fc6d26-da0714.svg" alt="GitLab CI"/>
<img src="../../assets/badges/docker-2496ed-f4ed56.svg" alt="Docker"/>
<img src="../../assets/badges/docker-compose-2496ed-c30922.svg" alt="Docker Compose"/>
<img src="../../assets/badges/nginx-009639-83ad8a.svg" alt="Nginx"/>
<img src="../../assets/badges/detect-secrets-4b4b4b-6ea864.svg" alt="detect-secrets"/>
<img src="../../assets/badges/eslint-4b32c3-c2449c.svg" alt="ESLint"/>
<img src="../../assets/badges/hadolint-2496ed-886ef3.svg" alt="hadolint"/>
<img src="../../assets/badges/checkov-6c2bd9-b1acaf.svg" alt="Checkov"/>
<img src="../../assets/badges/trivy-1904da-2b1d95.svg" alt="Trivy"/>
<img src="../../assets/badges/react-20232a-a1a64a.svg" alt="React"/>
<img src="../../assets/badges/flask-000000-3763f2.svg" alt="Flask"/>
<img src="../../assets/badges/fastapi-009688-50a159.svg" alt="FastAPI"/>
<img src="../../assets/badges/mysql-4479a1-9d1b44.svg" alt="MySQL"/>

</div>

## 📖 De qué trata

Evolución de la [aplicación de microservicios dockerizada](../DevOps%20%28Docker%29): la misma aplicación de tareas ahora se construye, analiza y despliega con un **pipeline de 8 etapas en GitLab CI/CD**. Cada cambio pasa por escaneo de secretos, linting, análisis de infraestructura y escaneo de vulnerabilidades antes de llegar a producción.

## ✨ Qué hace

- **Escaneo de secretos** en el código con detect-secrets.
- **Linting** de Python (flake8, pylint) y JavaScript (ESLint), y de los Dockerfiles con hadolint.
- **Análisis de infraestructura como código** con Checkov.
- **Build y escaneo de imágenes** con Trivy, con reportes como artefactos del pipeline.
- **Despliegue automático por SSH** y **tests de producción** (endpoints y health checks).
- **HTTPS** con Nginx como proxy reverso y headers de seguridad.

## 🔄 Pipeline

```mermaid
flowchart LR
    A[1. Secrets scan] --> B[2. Code lint] --> C[3. Docker lint] --> D[4. IaC scan]
    D --> E[5. Build] --> F[6. Image scan] --> G[7. Deploy] --> H[8. Production tests]
```

![Pipeline completo](./CD/READMES/TP2/imgs/pipeline-complete.png)

## 🏗️ Arquitectura

![Arquitectura Docker](./CD/READMES/TP1/media/ARQUITECTURA%20DOCKER.png)

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **CI/CD** | GitLab CI/CD (8 stages, templates y reglas reutilizables) |
| **Seguridad** | detect-secrets, Checkov, Trivy, variables protegidas y enmascaradas, HTTPS |
| **Calidad** | flake8, pylint, ESLint, hadolint |
| **Aplicación** | React, Flask, FastAPI, MySQL |
| **Infraestructura** | Docker, Docker Compose, Nginx |

## 📁 Estructura

```text
CD/
├── .gitlab-ci.yml        Definición del pipeline
├── .gitlab/ci/           Un archivo por etapa (secrets, lint, iac, build, scan, deploy, tests)
├── .gitlab/template/     Reglas y plantillas reutilizables
├── web/ api/ notifications/ db/ nginx/
├── docker-compose.yml
└── READMES/              Documentación de cada trabajo práctico
```

## 📚 Documentación

- [Pipeline](CD/READMES/TP2/pipeline.md) — detalle de cada etapa
- [HTTPS](CD/READMES/TP2/HTTPS.md) — configuración de certificados
- [Health checks](CD/READMES/TP2/health-checks.md) — verificaciones de producción
- [Conclusiones](CD/READMES/TP2/conclusiones.md) — aprendizajes del trabajo

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
