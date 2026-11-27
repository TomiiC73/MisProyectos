<div align="center">

# 🐳 Aplicación de Microservicios Dockerizada

**Aplicación de tareas con cinco servicios contenerizados y gestión segura de secretos**

Trabajo práctico de **Desarrollo y Operaciones (DevOps)** · UTN FRC

<img src="https://img.shields.io/badge/Docker-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
<img src="https://img.shields.io/badge/Docker_Compose-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose"/>
<img src="https://img.shields.io/badge/React-20232A.svg?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
<img src="https://img.shields.io/badge/Flask-000000.svg?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
<img src="https://img.shields.io/badge/FastAPI-009688.svg?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"/>
<img src="https://img.shields.io/badge/MySQL-4479A1.svg?style=flat-square&logo=mysql&logoColor=white" alt="MySQL"/>
<img src="https://img.shields.io/badge/Nginx-009639.svg?style=flat-square&logo=nginx&logoColor=white" alt="Nginx"/>
<img src="https://img.shields.io/badge/Python-3776AB.svg?style=flat-square&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/Bash-4EAA25.svg?style=flat-square&logo=gnubash&logoColor=white" alt="Bash"/>

</div>

## 📖 De qué trata

Aplicación de gestión de tareas (TODO) construida como **cinco microservicios en contenedores**. El trabajo se centra en contenerizar de forma segura: imágenes mínimas, contenedores sin privilegios, secretos fuera del código y un proxy reverso como única puerta de entrada.

## ✨ Qué hace

- **Cinco servicios** orquestados con Docker Compose: frontend, API, notificaciones, base de datos y proxy.
- **Docker Secrets** para contraseñas de la base, clave secreta de Flask y credenciales SMTP.
- **Hardening de contenedores**: `cap_drop`, sistemas de archivos de solo lectura, healthchecks y redes separadas.
- **Notificaciones por correo** desde un servicio FastAPI independiente.
- **Nginx** como proxy reverso que expone frontend, API y notificaciones bajo un mismo dominio.

## 🏗️ Arquitectura

| Servicio | Tecnología | Rol |
|---|---|---|
| **web** | React + Nginx | Frontend |
| **api** | Flask | API REST de tareas |
| **notifications** | FastAPI | Envío de notificaciones por email |
| **db** | MySQL | Base de datos |
| **nginx** | Nginx | Proxy reverso |

![Arquitectura simplificada](READMES/media/ARQ-SIMPLIFICADA.png)

![Arquitectura Docker](READMES/media/ARQUITECTURA%20DOCKER.png)

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Contenedores** | Docker, Docker Compose, Docker Secrets |
| **Frontend** | React |
| **Backend** | Python, Flask, FastAPI |
| **Base de datos** | MySQL |
| **Infraestructura** | Nginx, Bash |

## 📁 Estructura

```text
DevOps (Docker)/
├── web/                  Frontend React
├── api/                  API Flask
├── notifications/        Servicio de notificaciones FastAPI
├── db/                   Imagen y scripts de MySQL
├── nginx/                Proxy reverso
├── docker-compose.yml    Orquestación de los servicios
└── READMES/              Documentación detallada
```

## 📚 Documentación

- [Guía completa](READMES/README.md) — descripción detallada del trabajo
- [Seguridad](READMES/SEGURIDAD.md) — medidas de seguridad aplicadas
- [Secretos](READMES/SECRETS.md) — gestión con Docker Secrets
- [Errores](READMES/ERRORES.md) — problemas encontrados y cómo se resolvieron

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
