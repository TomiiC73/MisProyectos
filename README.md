<div align="center">

# 🗂️ Portafolio de Proyectos

**Tomás Ezequiel Carrió** · Ingeniería en Sistemas de Información y Licenciatura en Inteligencia Artificial · UTN FRC

Backend · Ciberseguridad · DevOps · Inteligencia Artificial

<a href="https://github.com/TomiiC73"><img src="https://img.shields.io/badge/perfil-181717.svg?style=for-the-badge&logo=github&logoColor=white" alt="Perfil de GitHub"/></a>
<a href="https://www.linkedin.com/in/tomi-carrio73/"><img src="https://img.shields.io/badge/linkedin-0A66C2.svg?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/></a>
<a href="mailto:tomicarrio73@gmail.com"><img src="https://img.shields.io/badge/e--mail-D14836.svg?style=for-the-badge&logo=gmail&logoColor=white" alt="E-mail"/></a>

<img src="https://img.shields.io/badge/proyectos-12-1F5C99.svg?style=flat-square" alt="12 proyectos"/>

</div>

---

## 📑 Índice

- [🤖 Inteligencia Artificial](#ia) · 3 proyectos
- [🔐 Ciberseguridad](#ciberseguridad) · 3 proyectos
- [⚙️ DevOps](#devops) · 2 proyectos
- [🔁 Automatización](#automatizacion) · 2 proyectos
- [🧩 Backend y Full-Stack](#backend) · 2 proyectos
- [🎓 Contexto académico](#contexto-academico)
- [🛠️ Tecnologías](#tecnologias)

---

<h2 id="ia">🤖 Inteligencia Artificial</h2>

### [👁️ Detección y Comprensión de Objetos en Imágenes](./IA%20-%20Modelo%20para%20detectar%20objetos%20en%20imagenes)

<p>Sistema que <b>mira una imagen y la entiende</b>: detecta y segmenta cada objeto, describe la escena en un formato estructurado y responde preguntas sobre ella en lenguaje natural.</p>

<ul>
  <li>Combina <b>cuatro detectores open-vocabulary</b> (SAM 3, OWLv2, Grounding DINO y YOLOE) con segmentación <b>SAM 2.1</b>.</li>
  <li>Calcula color, tamaño, posición y relaciones espaciales de cada objeto en un <b>SceneJSON</b> validado contra un esquema.</li>
  <li>Responde preguntas con un motor determinista o con un <b>LLM local (Qwen3)</b>, con inferencia optimizada en GPU.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white" alt="PyTorch"/>
  <img src="https://img.shields.io/badge/Hugging%20Face-FFD21E?style=flat-square&logo=huggingface&logoColor=black" alt="Hugging Face"/>
  <img src="https://img.shields.io/badge/Ultralytics-111F68?style=flat-square&logo=ultralytics&logoColor=white" alt="Ultralytics"/>
  <img src="https://img.shields.io/badge/SAM-0467DF?style=flat-square&logo=meta&logoColor=white" alt="SAM"/>
  <img src="https://img.shields.io/badge/OWLv2-4285F4?style=flat-square&logo=google&logoColor=white" alt="OWLv2"/>
  <img src="https://img.shields.io/badge/Qwen3-615CED?style=flat-square&logo=alibabacloud&logoColor=white" alt="Qwen3"/>
  <img src="https://img.shields.io/badge/JSON%20Schema-000000?style=flat-square&logo=json&logoColor=white" alt="JSON Schema"/>
  <img src="https://img.shields.io/badge/Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter"/>
</p>

<p><a href="./IA%20-%20Modelo%20para%20detectar%20objetos%20en%20imagenes"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🦖 Agente de Aprendizaje por Refuerzo – Dinosaurio de Chrome](./IA%20-%20Dinosaurio%20con%20aprendizaje%20por%20refuerzo)

<p>Un agente que <b>aprende solo a jugar</b> al juego del dinosaurio de Chrome, esquivando cactus y pájaros a partir de recompensas.</p>

<ul>
  <li>Modelado del entorno (estados, acciones y recompensas) con una interfaz estilo <b>Gymnasium</b>.</li>
  <li>Entrenamiento con <b>Q-Learning</b> y exploración ε-greedy, comparando lo aprendido contra la tabla Q óptima.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/NumPy-013243?style=flat-square&logo=numpy&logoColor=white" alt="NumPy"/>
  <img src="https://img.shields.io/badge/Matplotlib-11557C?style=flat-square&logo=python&logoColor=white" alt="Matplotlib"/>
  <img src="https://img.shields.io/badge/Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter"/>
  <img src="https://img.shields.io/badge/HTML%2FJS-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML/JS"/>
</p>

<p><a href="./IA%20-%20Dinosaurio%20con%20aprendizaje%20por%20refuerzo"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🎤 Laboratorio de Prompt Injection](./Charla%20IA)

<p>Simulador de un <b>filtro de candidatos (ATS) con IA</b> que evalúa CVs en PDF con un LLM. Lo usé en una charla para mostrar en vivo cómo instrucciones ocultas en un documento o un correo <b>manipulan la decisión del modelo</b>.</p>

<ul>
  <li>Análisis de CVs con un LLM vía API, lectura de PDFs y laboratorio de correo con IMAP/SMTP.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/Groq-F55036?style=flat-square&logo=groq&logoColor=white" alt="Groq"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
</p>

<p><a href="./Charla%20IA"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

---

<h2 id="ciberseguridad">🔐 Ciberseguridad</h2>

### [🏦 HackerBank – Autenticación FIDO2 (Hackertech UTN-FRC)](./HackerTech%20-%20UTNFRC)

<p>Banco ficticio usado como <b>laboratorio de seguridad</b> en el evento Hackertech de la UTN FRC, con un segundo factor de autenticación moderno basado en <b>passkeys</b>.</p>

<ul>
  <li>Segundo factor con <b>WebAuthn/FIDO2</b> (huella, PIN, Windows Hello, Touch ID o llaves físicas) sin procesar datos biométricos en la app.</li>
  <li>Flujo completo de registro y verificación: challenge-response, validación de origen, clave pública y contador de uso.</li>
  <li>Guía para el equipo instructor y despliegue reproducible con Docker.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/WebAuthn%20%2F%20FIDO2-3B5998?style=flat-square&logo=fidoalliance&logoColor=white" alt="WebAuthn / FIDO2"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white" alt="Azure"/>
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel"/>
</p>

<p><a href="./HackerTech%20-%20UTNFRC"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [💣 Escape Room HackerTech](./EscapeRoomHackerTech%20-%20UTNFRC)

<p>Primera versión del banco: un <b>escape room de ciberseguridad</b> donde los participantes tenían que vulnerar un reconocimiento facial sin detección de vida usando una foto.</p>

<ul>
  <li>Login con reconocimiento facial, límite de intentos y una "bomba" que se desactiva al romper el segundo factor.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
</p>

<p><a href="./EscapeRoomHackerTech%20-%20UTNFRC"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🕵️ Banco Vulnerable para Práctica de Pentesting](./Banco%20%28Seguridad%29)

<p>Sistema bancario web con <b>vulnerabilidades intencionales</b> para practicar hacking ético: un CTF con desafíos y pistas escondidas en un sistema de archivos simulado.</p>

<ul>
  <li>Vulnerabilidades de <b>RCE</b>, fallas de lógica en <b>OAuth2</b> (CSRF, client secret expuesto) y evasión de controles en <b>JWT</b>.</li>
  <li>Aplicación aparte con los enunciados de los desafíos, todo contenerizado.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/OAuth2-EB5424?style=flat-square&logo=auth0&logoColor=white" alt="OAuth2"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
  <img src="https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white" alt="Bootstrap"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
</p>

<p><a href="./Banco%20%28Seguridad%29"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

---

<h2 id="devops">⚙️ DevOps</h2>

### [🛡️ Pipeline CI/CD con Seguridad Automatizada](./DevOps%20%28Gitlab%20CI-CD%29)

<p>Aplicación de microservicios desplegada con un <b>pipeline de 8 etapas en GitLab</b> que incluye controles de seguridad en cada paso.</p>

<ul>
  <li>Escaneo de secretos, linting, análisis de Dockerfiles e infraestructura (<b>Checkov</b>), build, escaneo de imágenes (<b>Trivy</b>), deploy y tests de producción.</li>
  <li>HTTPS con Nginx como proxy reverso.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/GitLab%20CI%2FCD-FC6D26?style=flat-square&logo=gitlab&logoColor=white" alt="GitLab CI/CD"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Docker%20Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose"/>
  <img src="https://img.shields.io/badge/Nginx-009639?style=flat-square&logo=nginx&logoColor=white" alt="Nginx"/>
  <img src="https://img.shields.io/badge/Trivy-1904DA?style=flat-square&logo=aqua&logoColor=white" alt="Trivy"/>
  <img src="https://img.shields.io/badge/Checkov-6C2BD9?style=flat-square" alt="Checkov"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"/>
</p>

<p><a href="./DevOps%20%28Gitlab%20CI-CD%29"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🐳 Aplicación de Microservicios Dockerizada](./DevOps%20%28Docker%29)

<p>Aplicación de tareas con <b>arquitectura de microservicios</b> totalmente contenerizada.</p>

<ul>
  <li>Frontend React, API Flask, servicio de notificaciones FastAPI y Nginx como proxy reverso, orquestados con Docker Compose y Docker Secrets.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Docker%20Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL"/>
  <img src="https://img.shields.io/badge/Nginx-009639?style=flat-square&logo=nginx&logoColor=white" alt="Nginx"/>
</p>

<p><a href="./DevOps%20%28Docker%29"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

---

<h2 id="automatizacion">🔁 Automatización</h2>

### [🛫 Cierre de Rampa en Aeropuertos (n8n)](./Proyectos%20n8n/aeropuertos-cierre-rampa-n8n)

<p>Automatización que evalúa <b>condiciones meteorológicas y avisos aeronáuticos (NOTAMs)</b>, decide si hay que cerrar la rampa y avisa en paralelo a cada área del aeropuerto.</p>

<ul>
  <li>Workflow de n8n autohospedado en una <b>VM Linux en Azure</b>, con un <b>LLM local (Ollama)</b> que extrae datos de los NOTAMs.</li>
  <li>Integración con APIs de clima y vuelos, reportes en PDF y notificaciones por Telegram, correo y Trello.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white" alt="n8n"/>
  <img src="https://img.shields.io/badge/Ollama-000000?style=flat-square&logo=ollama&logoColor=white" alt="Ollama"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white" alt="Azure"/>
  <img src="https://img.shields.io/badge/Linux-FCC624?style=flat-square&logo=linux&logoColor=black" alt="Linux"/>
  <img src="https://img.shields.io/badge/Telegram-26A5E4?style=flat-square&logo=telegram&logoColor=white" alt="Telegram"/>
</p>

<p><a href="./Proyectos%20n8n/aeropuertos-cierre-rampa-n8n"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🎮 Trivia en Vivo por Telegram (n8n)](./Proyectos%20n8n/trivia-telegram-n8n)

<p>Bot de <b>trivia en vivo</b> para charlas: los participantes juegan desde Telegram y un bot de administrador controla la partida y ve las respuestas en tiempo real.</p>

<ul>
  <li>Máquina de estados (lobby, juego, ranking final) en n8n, con dos bots separados y tabla de clasificación automática.</li>
  <li>Scripts para importar y activar el workflow por la API REST de n8n, con tests de la lógica.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white" alt="n8n"/>
  <img src="https://img.shields.io/badge/Telegram-26A5E4?style=flat-square&logo=telegram&logoColor=white" alt="Telegram"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"/>
</p>

<p><a href="./Proyectos%20n8n/trivia-telegram-n8n"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

---

<h2 id="backend">🧩 Backend y Full-Stack</h2>

### [🚙 Agencias – Pruebas de Manejo con Microservicios](./Agencias)

<p>Backend para que las agencias de autos <b>gestionen pruebas de manejo</b> de sus vehículos y notifiquen a los interesados.</p>

<ul>
  <li>Microservicios con <b>API Gateway</b>, servicio de notificaciones desacoplado y autorización con <b>OAuth2</b>.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Java-007396?style=flat-square&logo=openjdk&logoColor=white" alt="Java"/>
  <img src="https://img.shields.io/badge/Spring%20Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/Spring%20Cloud%20Gateway-6DB33F?style=flat-square&logo=spring&logoColor=white" alt="Spring Cloud Gateway"/>
  <img src="https://img.shields.io/badge/Hibernate-59666C?style=flat-square&logo=hibernate&logoColor=white" alt="Hibernate"/>
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL"/>
  <img src="https://img.shields.io/badge/OAuth2-EB5424?style=flat-square&logo=auth0&logoColor=white" alt="OAuth2"/>
  <img src="https://img.shields.io/badge/Postman-FF6C37?style=flat-square&logo=postman&logoColor=white" alt="Postman"/>
</p>

<p><a href="./Agencias"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

### [🍷 BonVino – Ranking de Vinos](./BonVino)

<p>Aplicación web que <b>arma rankings de vinos</b> de bodegas a partir de las reseñas de sommeliers y los exporta a reportes.</p>

<ul>
  <li>Backend en capas con el patrón de diseño <b>Iterator</b> y frontend en React conectado por API REST.</li>
</ul>

<p>
  <img src="https://img.shields.io/badge/Java-007396?style=flat-square&logo=openjdk&logoColor=white" alt="Java"/>
  <img src="https://img.shields.io/badge/Spring%20Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Hibernate-59666C?style=flat-square&logo=hibernate&logoColor=white" alt="Hibernate"/>
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL"/>
</p>

<p><a href="./BonVino"><img src="https://img.shields.io/badge/ver_codigo-1F5C99.svg?style=for-the-badge&logo=github&logoColor=white" alt="Ver código"/></a></p>

---

<h2 id="contexto-academico">🎓 Contexto académico</h2>

| Origen | Proyectos |
|---|---|
| **Inteligencia Artificial** | Detección y Comprensión de Objetos en Imágenes |
| **Aprendizaje Automático** | Agente de Aprendizaje por Refuerzo – Dinosaurio de Chrome |
| **Seguridad en el Desarrollo de Software** | Banco Vulnerable para Práctica de Pentesting |
| **Desarrollo y Operaciones (DevOps)** | Aplicación de Microservicios Dockerizada · Pipeline CI/CD con Seguridad Automatizada |
| **Backend de Aplicaciones** | Agencias |
| **Diseño de Sistemas de Información** | BonVino |
| **Hackertech UTN-FRC** | HackerBank · Escape Room HackerTech |
| **Proyectos propios y charlas** | Laboratorio de Prompt Injection · Cierre de Rampa en Aeropuertos · Trivia en Vivo por Telegram |

<h2 id="tecnologias">🛠️ Tecnologías</h2>

| Área | Tecnologías |
|---|---|
| **Lenguajes** | Java, Python, JavaScript, SQL, Bash |
| **Backend** | Spring Boot, Spring Cloud Gateway, JPA/Hibernate, Flask, FastAPI, Node.js, Express |
| **Frontend** | React, Bootstrap |
| **Bases de datos** | MySQL, SQLite |
| **IA y datos** | PyTorch, Hugging Face Transformers, Ultralytics, SAM, OWLv2, Grounding DINO, YOLOE, Qwen3, Groq, Ollama, NumPy, Matplotlib, Jupyter |
| **DevOps y cloud** | Docker, Docker Compose, GitLab CI/CD, Nginx, Azure, Vercel |
| **Seguridad** | OAuth2, JWT, WebAuthn/FIDO2, Docker Secrets, detect-secrets, Checkov, Trivy |
| **Automatización** | n8n, Telegram Bot API |
| **Pruebas** | JUnit, Postman |

<div align="center">

📬 ¿Te interesa algún proyecto? Escribime por [LinkedIn](https://www.linkedin.com/in/tomi-carrio73/) o a [tomicarrio73@gmail.com](mailto:tomicarrio73@gmail.com).

</div>

