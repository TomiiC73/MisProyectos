<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: HackerBank vulnerable" width="100%"/>

# 🕵️ Banco Vulnerable para Práctica de Pentesting

**Home banking con vulnerabilidades intencionales para practicar hacking ético**

Trabajo práctico de **Seguridad en el Desarrollo de Software** · UTN FRC

<img src="../../assets/badges/python-3776ab-12b5da.svg" alt="Python"/>
<img src="../../assets/badges/flask-000000-3763f2.svg" alt="Flask"/>
<img src="../../assets/badges/oauth2-eb5424-61db45.svg" alt="OAuth2"/>
<img src="../../assets/badges/jwt-000000-3615fe.svg" alt="JWT"/>
<img src="../../assets/badges/sqlite-003b57-6ca4bf.svg" alt="SQLite"/>
<img src="../../assets/badges/bootstrap-7952b3-5a6b19.svg" alt="Bootstrap"/>
<img src="../../assets/badges/javascript-f7df1e-bd9098.svg" alt="JavaScript"/>
<img src="../../assets/badges/docker-2496ed-f4ed56.svg" alt="Docker"/>
<img src="../../assets/badges/linux-fcc624-769939.svg" alt="Linux"/>

</div>

> [!NOTE]
> Proyecto educativo: las vulnerabilidades y credenciales son intencionales y solo deben usarse en un entorno de práctica.

## 📖 De qué trata

Simulación de un banco online con **vulnerabilidades implementadas a propósito**, pensada como un desafío tipo CTF. El participante tiene que encontrar y explotar fallas reales (ejecución remota de comandos, fallas en OAuth2, tokens mal firmados) y seguir las pistas escondidas en un sistema de archivos simulado.

Incluye un proveedor de identidad falso (**FakeGoogle**) para mostrar cómo una implementación incorrecta de OAuth2 permite secuestrar cuentas, y una aplicación aparte con los enunciados de los desafíos.

## ✨ Qué hace

- **Remote Code Execution** en el módulo de transferencias por inyección de comandos.
- **OAuth2 vulnerable**: falta de validación del parámetro `state` (CSRF), client secret expuesto y JWT firmado con un secreto débil.
- **Sistema de archivos simulado** (`home/`, `etc/`, `opt/`, `srv/`) con credenciales, llaves y exploits ocultos como pistas.
- **Funcionalidades bancarias** completas: cuentas, transferencias, tarjetas, pago de servicios, préstamos y cotizaciones.
- **Aplicación de enunciados** con la guía de cada desafío y un script de solución de referencia.

## 🎯 Desafíos

| Desafío | Objetivo |
|---|---|
| **Remote Code Execution** | Ejecutar comandos desde `/transferencias`, recorrer el sistema de archivos y encontrar el exploit escondido. |
| **OAuth CSRF** | Aprovechar la falta de validación de `state` en el flujo con FakeGoogle para tomar el control de una cuenta. |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[Participante] --> B[app_banco.py<br/>Banco vulnerable]
    U --> E[app_enunciados.py<br/>Enunciados]
    B --> O[FakeGoogle<br/>OAuth2 + JWT]
    B --> DB[(SQLite)]
    B --> FS[Sistema de archivos<br/>simulado]
```

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Python, Flask |
| **Autenticación** | OAuth2 (proveedor propio), PyJWT |
| **Frontend** | HTML, CSS, Bootstrap 5, JavaScript |
| **Base de datos** | SQLite |
| **Infraestructura** | Docker, Docker Compose |

## 📁 Estructura

```text
Banco (Seguridad)/
├── app_banco.py         Aplicación del banco (vulnerable a propósito)
├── app_enunciados.py    Aplicación con los enunciados de los desafíos
├── templates/           Vistas del banco, FakeGoogle y desafíos
├── home/ etc/ opt/ srv/ Sistema de archivos simulado con pistas
├── docker/              Dockerfiles y docker-compose
├── tools/               Solución de referencia del desafío RCE
├── docs/                Documentación de las vulnerabilidades
└── Presentacion.pdf     Presentación del trabajo
```

## 📚 Documentación

- [Vulnerabilidades OAuth](docs/OAUTH_VULNERABILITIES.md) — análisis del flujo OAuth2 vulnerable
- [Desafío de exploración](docs/DESAFIO_EXPLORACION.md) — guía del desafío RCE
- [Presentación](Presentacion.pdf) — presentación del trabajo

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
