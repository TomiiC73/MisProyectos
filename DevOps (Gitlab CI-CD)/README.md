<div align="center">

# 🛡️ Pipeline CI/CD con Seguridad Automatizada

**Integración y despliegue continuo en GitLab con controles de seguridad en cada etapa**

Trabajo práctico de **Desarrollo y Operaciones (DevOps)** · UTN FRC

<img src="https://img.shields.io/badge/GitLab_CI-FC6D26.svg?style=flat-square&logo=gitlab&logoColor=white" alt="GitLab CI"/>
<img src="https://img.shields.io/badge/Docker-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
<img src="https://img.shields.io/badge/Docker_Compose-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose"/>
<img src="https://img.shields.io/badge/Nginx-009639.svg?style=flat-square&logo=nginx&logoColor=white" alt="Nginx"/>
<img src="https://img.shields.io/badge/detect--secrets-4B4B4B.svg?style=flat-square" alt="detect-secrets"/>
<img src="https://img.shields.io/badge/ESLint-4B32C3.svg?style=flat-square&logo=eslint&logoColor=white" alt="ESLint"/>
<img src="https://img.shields.io/badge/hadolint-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="hadolint"/>
<img src="https://img.shields.io/badge/Checkov-6C2BD9.svg?style=flat-square" alt="Checkov"/>
<img src="https://img.shields.io/badge/Trivy-1904DA.svg?style=flat-square&logo=aqua&logoColor=white" alt="Trivy"/>
<img src="https://img.shields.io/badge/React-20232A.svg?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
<img src="https://img.shields.io/badge/Flask-000000.svg?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
<img src="https://img.shields.io/badge/FastAPI-009688.svg?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"/>
<img src="https://img.shields.io/badge/MySQL-4479A1.svg?style=flat-square&logo=mysql&logoColor=white" alt="MySQL"/>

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

![Pipeline completo](./CD%29/READMES/TP2/imgs/pipeline-complete.png)

## 🏗️ Arquitectura

![Arquitectura Docker](./CD%29/READMES/TP1/media/ARQUITECTURA%20DOCKER.png)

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
CD%29/
├── .gitlab-ci.yml        Definición del pipeline
├── .gitlab/ci/           Un archivo por etapa (secrets, lint, iac, build, scan, deploy, tests)
├── .gitlab/template/     Reglas y plantillas reutilizables
├── web/ api/ notifications/ db/ nginx/
├── docker-compose.yml
└── READMES/              Documentación de cada trabajo práctico
```

## 📚 Documentación

- [Pipeline](CD%29/READMES/TP2/pipeline.md) — detalle de cada etapa
- [HTTPS](CD%29/READMES/TP2/HTTPS.md) — configuración de certificados
- [Health checks](CD%29/READMES/TP2/health-checks.md) — verificaciones de producción
- [Conclusiones](CD%29/READMES/TP2/conclusiones.md) — aprendizajes del trabajo

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
