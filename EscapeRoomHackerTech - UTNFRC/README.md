<div align="center">

# 💣 Escape Room HackerTech

**Desafío de ciberseguridad: romper un reconocimiento facial inseguro para desactivar la bomba**

Primera versión de HackerBank para el evento **Hackertech · UTN FRC**

<img src="https://img.shields.io/badge/Python-3776AB.svg?style=flat-square&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/Flask-000000.svg?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
<img src="https://img.shields.io/badge/OpenCV-5C3EE8.svg?style=flat-square&logo=opencv&logoColor=white" alt="OpenCV"/>
<img src="https://img.shields.io/badge/NumPy-013243.svg?style=flat-square&logo=numpy&logoColor=white" alt="NumPy"/>
<img src="https://img.shields.io/badge/SQLite-003B57.svg?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Docker-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>

</div>

> [!NOTE]
> Proyecto educativo: el segundo factor es inseguro a propósito para que pueda vulnerarse durante el evento.

## 📖 De qué trata

Escape room de ciberseguridad montado sobre un banco ficticio. Los participantes conocen la contraseña de la víctima, pero el banco pide un **segundo factor biométrico**: un reconocimiento facial **sin detección de vida** (liveness). El desafío es darse cuenta de que alcanza con mostrarle una foto de la persona a la cámara.

Cuando el equipo logra entrar, el sistema avisa a una pantalla externa del evento que **la bomba fue desactivada**.

La versión siguiente, [HackerBank](../HackerTech%20-%20UTNFRC), reemplaza este segundo factor por passkeys FIDO2/WebAuthn para mostrar cómo se hace correctamente.

## ✨ Qué hace

- **Login en dos pasos**: contraseña y luego verificación facial con la cámara del navegador.
- **Reconocimiento facial 1:1 con OpenCV** (features ORB) contra varias muestras guardadas del usuario, vulnerable a propósito a fotos impresas o en pantalla.
- **Notificación "bomba desactivada"** a un servicio externo del evento, en segundo plano y sin bloquear el login.
- **Límite de intentos** en el inicio de sesión.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P[Participante] --> L[Login con contraseña]
    L --> F[Verificación facial<br/>cámara del navegador]
    F -->|frame| S[Flask + OpenCV ORB]
    S --> DB[(SQLite<br/>muestras faciales)]
    S -->|login exitoso| B[Pantalla del evento<br/>bomba desactivada]
```

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Python, Flask |
| **Visión por computadora** | OpenCV (ORB), NumPy, Pillow |
| **Frontend** | HTML, CSS, JavaScript (captura de cámara) |
| **Base de datos** | SQLite |
| **Infraestructura** | Docker |

## 📁 Estructura

```text
EscapeRoomHackerTech - UTNFRC/
└── banco_app/
    ├── app.py            Rutas Flask (login, verificación facial, dashboard)
    ├── face_auth.py      Segundo factor facial (inseguro a propósito)
    ├── bomb_notify.py    Aviso de "bomba desactivada" al sistema del evento
    ├── rate_limit.py     Límite de intentos
    ├── db.py / seed.py   Datos del laboratorio
    ├── static/           JavaScript de la cámara e imágenes
    └── templates/        Vistas Jinja2
```

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
