<div align="center">

# 🏦 HackerBank

**Banco ficticio con autenticación multifactor real usando passkeys FIDO2/WebAuthn**

Laboratorio de seguridad desarrollado para el evento **Hackertech · UTN FRC**

<img src="https://img.shields.io/badge/Python-3776AB.svg?style=flat-square&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/Flask-000000.svg?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
<img src="https://img.shields.io/badge/WebAuthn_FIDO2-3B5998.svg?style=flat-square&logo=fidoalliance&logoColor=white" alt="WebAuthn / FIDO2"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57.svg?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
<img src="https://img.shields.io/badge/Docker-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
<img src="https://img.shields.io/badge/Azure-0078D4.svg?style=flat-square&logo=microsoftazure&logoColor=white" alt="Azure"/>
<img src="https://img.shields.io/badge/Vercel-000000.svg?style=flat-square&logo=vercel&logoColor=white" alt="Vercel"/>

</div>

> [!NOTE]
> Proyecto exclusivamente educativo: no procesa dinero real, no está conectado a ningún sistema bancario y las credenciales de laboratorio están puestas a propósito.

## 📖 De qué trata

HackerBank simula un home banking para mostrar **cómo se implementa bien un segundo factor de autenticación**. El usuario entra con su contraseña y, si registró una passkey, confirma su identidad con el autenticador de su propio dispositivo (Windows Hello, Touch ID, huella, PIN o una llave física).

La biometría nunca sale del dispositivo: solo desbloquea una clave privada que firma un desafío del servidor. El servidor guarda únicamente la clave pública.

Es la evolución del [Escape Room HackerTech](../EscapeRoomHackerTech%20-%20UTNFRC), donde el segundo factor era un reconocimiento facial sin detección de vida que se podía engañar con una foto. Ese código se conserva en [`banco_app/_legacy_face_auth/`](banco_app/_legacy_face_auth) para comparar el "antes" y el "después".

## ✨ Qué hace

- **Registro e inicio de sesión** con contraseña como primer factor.
- **Registro de passkeys** desde el panel del usuario, con el autenticador del sistema operativo o una llave de seguridad.
- **Confirmación con passkey** como segundo factor en cada inicio de sesión posterior.
- **Verificación criptográfica** completa: desafío de un solo uso, validación de origen, firma con clave pública y contador de uso.
- **Límite de intentos** en el login y consultas SQL parametrizadas.
- **Guía para instructores** con la demo paso a paso para dar el taller.

## 🔐 Cómo funciona el segundo factor

```mermaid
sequenceDiagram
    actor U as Usuario
    participant N as Navegador
    participant S as Servidor Flask
    participant A as Autenticador del dispositivo

    U->>N: Email y contraseña
    N->>S: POST /api/login
    S-->>N: Primer factor OK, tiene passkey → /webauthn
    N->>S: POST /api/webauthn/authenticate/begin
    S-->>N: Desafío aleatorio de un solo uso
    N->>A: navigator.credentials.get()
    U->>A: Huella / PIN / Windows Hello
    A-->>N: Desafío firmado con la clave privada
    N->>S: POST /api/webauthn/authenticate/complete
    S->>S: Verifica la firma con la clave pública guardada
    S-->>N: Sesión iniciada → /dashboard
```

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[Usuario] -->|HTTPS| V[Proxy en Vercel]
    V -->|reescribe todas las rutas| D
    subgraph AZ [VM Linux en Azure]
        D[Contenedor Docker<br/>Flask + WebAuthn] --> DB[(SQLite)]
    end
```

- **`banco_app/`**: aplicación Flask (páginas, API de login y API de WebAuthn).
- **`vercel-proxy/`**: proxy en Vercel que publica la aplicación con HTTPS, requisito de WebAuthn fuera de `localhost`.
- **`docker-compose.yml`**: levanta el contenedor de la aplicación.

## 🚀 Cómo ejecutarlo

**Con Python**

```bash
cd banco_app
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python seed.py
python app.py
```

**Con Docker**

```bash
docker compose up hackerbank
```

La aplicación queda en **http://localhost:5000**. Credenciales de laboratorio: `hackertech@gmail.com` / `1234`.

WebAuthn necesita un contexto seguro: funciona en `localhost` o detrás de HTTPS.

## 📁 Estructura

```text
HackerTech - UTNFRC/
├── banco_app/
│   ├── app.py                 Rutas Flask (páginas y APIs)
│   ├── webauthn_auth.py       Lógica del segundo factor FIDO2/WebAuthn
│   ├── db.py                  Acceso a SQLite con consultas parametrizadas
│   ├── rate_limit.py          Límite de intentos de login
│   ├── seed.py                Usuario de laboratorio
│   ├── static/js/             Ceremonias WebAuthn en el navegador
│   ├── templates/             Vistas Jinja2
│   ├── _legacy_face_auth/     Versión anterior con reconocimiento facial
│   ├── INSTRUCTOR_GUIDE.md    Guía para dar el taller
│   └── README.md              Documentación técnica detallada
├── vercel-proxy/              Proxy HTTPS en Vercel
└── docker-compose.yml
```

📄 Documentación técnica completa en [`banco_app/README.md`](banco_app/README.md) y guía del taller en [`banco_app/INSTRUCTOR_GUIDE.md`](banco_app/INSTRUCTOR_GUIDE.md).

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
