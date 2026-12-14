<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Escape Room" width="100%"/>

# 💣 Escape Room HackerTech

**Desafío de ciberseguridad: romper un reconocimiento facial inseguro para desactivar la bomba**

Primera versión de HackerBank para el evento **Hackertech · UTN FRC**

<img src="../../assets/badges/python-3776ab-12b5da.svg" alt="Python"/>
<img src="../../assets/badges/flask-000000-3763f2.svg" alt="Flask"/>
<img src="../../assets/badges/opencv-5c3ee8-1b954e.svg" alt="OpenCV"/>
<img src="../../assets/badges/numpy-013243-820447.svg" alt="NumPy"/>
<img src="../../assets/badges/sqlite-003b57-6ca4bf.svg" alt="SQLite"/>
<img src="../../assets/badges/javascript-f7df1e-bd9098.svg" alt="JavaScript"/>
<img src="../../assets/badges/docker-2496ed-f4ed56.svg" alt="Docker"/>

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

[⬅️ Volver al portafolio](../../README.md)

</div>
