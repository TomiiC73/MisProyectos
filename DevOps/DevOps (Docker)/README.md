<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Aplicación dockerizada" width="100%"/>

# 🐳 Aplicación de Microservicios Dockerizada

**Aplicación de tareas con cinco servicios contenerizados y gestión segura de secretos**

Trabajo práctico de **Desarrollo y Operaciones (DevOps)** · UTN FRC

<img src="../../assets/badges/docker-2496ed-f4ed56.svg" alt="Docker"/>
<img src="../../assets/badges/docker-compose-2496ed-c30922.svg" alt="Docker Compose"/>
<img src="../../assets/badges/react-20232a-a1a64a.svg" alt="React"/>
<img src="../../assets/badges/flask-000000-3763f2.svg" alt="Flask"/>
<img src="../../assets/badges/fastapi-009688-50a159.svg" alt="FastAPI"/>
<img src="../../assets/badges/mysql-4479a1-9d1b44.svg" alt="MySQL"/>
<img src="../../assets/badges/nginx-009639-83ad8a.svg" alt="Nginx"/>
<img src="../../assets/badges/python-3776ab-12b5da.svg" alt="Python"/>
<img src="../../assets/badges/bash-4eaa25-63614d.svg" alt="Bash"/>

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

[⬅️ Volver al portafolio](../../README.md)

</div>
