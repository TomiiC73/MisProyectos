<div align="center">

# 🗂️ Portafolio de Proyectos

**Tomás Ezequiel Carrió** · Ingeniería en Sistemas de Información y Licenciatura en Inteligencia Artificial · UTN FRC

Backend · Ciberseguridad · DevOps · Inteligencia Artificial

<a href="https://github.com/TomiiC73"><img src="assets/badges/perfil-181717-acc82a.svg" alt="Perfil de GitHub"/></a>
<a href="https://www.linkedin.com/in/tomi-carrio73/"><img src="assets/badges/linkedin-0a66c2-e0fc37.svg" alt="LinkedIn"/></a>
<a href="mailto:tomicarrio73@gmail.com"><img src="assets/badges/e-mail-d14836-d667c5.svg" alt="E-mail"/></a>

<img src="assets/badges/proyectos-15-1f5c99.svg" alt="15 proyectos"/>

</div>

---

## 📑 Índice

- [🤖 Inteligencia Artificial](#ia) · 7 proyectos
- [🔐 Ciberseguridad](#ciberseguridad) · 3 proyectos
- [⚙️ DevOps](#devops) · 2 proyectos
- [🧩 Backend y Full-Stack](#backend) · 3 proyectos
- [🎓 Contexto académico](#contexto-academico)
- [🛠️ Tecnologías](#tecnologias)

---

<h2 id="ia">🤖 Inteligencia Artificial</h2>

### [👁️ Detección y Comprensión de Objetos en Imágenes](./Inteligencia%20Artificial/IA%20-%20Modelo%20para%20detectar%20objetos%20en%20imagenes)

<p>Sistema que <b>mira una imagen y la entiende</b>: detecta y segmenta cada objeto, describe la escena en un formato estructurado y responde preguntas sobre ella en lenguaje natural.</p>

<ul>
  <li>Combina <b>cuatro detectores open-vocabulary</b> (SAM 3, OWLv2, Grounding DINO y YOLOE) con segmentación <b>SAM 2.1</b>.</li>
  <li>Calcula color, tamaño, posición y relaciones espaciales de cada objeto en un <b>SceneJSON</b> validado contra un esquema.</li>
  <li>Responde preguntas con un motor determinista o con un <b>LLM local (Qwen3)</b>, con inferencia optimizada en GPU.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/pytorch-ee4c2c-5a32af.svg" alt="PyTorch"/>
  <img src="assets/badges/hugging-face-ffd21e-3efd8f.svg" alt="Hugging Face"/>
  <img src="assets/badges/ultralytics-111f68-8dfc96.svg" alt="Ultralytics"/>
  <img src="assets/badges/sam-0467df-525284.svg" alt="SAM"/>
  <img src="assets/badges/owlv2-4285f4-73f2f0.svg" alt="OWLv2"/>
  <img src="assets/badges/qwen3-615ced-b5bd31.svg" alt="Qwen3"/>
  <img src="assets/badges/json-schema-000000-92b70c.svg" alt="JSON Schema"/>
  <img src="assets/badges/jupyter-f37626-26cb7c.svg" alt="Jupyter"/>
</p>


### [🦖 Agente de Aprendizaje por Refuerzo – Dinosaurio de Chrome](./Inteligencia%20Artificial/IA%20-%20Dinosaurio%20con%20aprendizaje%20por%20refuerzo)

<p>Un agente que <b>aprende solo a jugar</b> al juego del dinosaurio de Chrome, esquivando cactus y pájaros a partir de recompensas.</p>

<ul>
  <li>Modelado del entorno (estados, acciones y recompensas) con una interfaz estilo <b>Gymnasium</b>.</li>
  <li>Entrenamiento con <b>Q-Learning</b> y exploración ε-greedy, comparando lo aprendido contra la tabla Q óptima.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/numpy-013243-c2eaea.svg" alt="NumPy"/>
  <img src="assets/badges/matplotlib-11557c-692df8.svg" alt="Matplotlib"/>
  <img src="assets/badges/jupyter-f37626-26cb7c.svg" alt="Jupyter"/>
  <img src="assets/badges/html-js-e34f26-0d929e.svg" alt="HTML/JS"/>
</p>


### [💬 Detección de Toxicidad en Redes Sociales](./Inteligencia%20Artificial/IA%20-%20PLN%20para%20detectar%20comentarios%20toxicos)

<p>Clasificación de comentarios en español como <b>no tóxicos, agresivos o discurso de odio</b>, comparando PLN clásico contra embeddings de un <b>Transformer</b>.</p>

<ul>
  <li>Dos ramas comparadas: <b>TF-IDF</b> con lematización y <b>embeddings SBERT</b> sobre el texto completo, con Naive Bayes y Regresión Logística.</li>
  <li>Evaluación con clases desbalanceadas (<b>Macro F1</b> frente a exactitud), detección de <b>fuga de datos</b> por duplicados y auditoría lingüística con AntConc.</li>
</ul>

<p>
  <img src="assets/badges/orange-f7931e.svg" alt="Orange"/>
  <img src="assets/badges/sbert-ff6f00.svg" alt="SBERT"/>
  <img src="assets/badges/voyant-tools-5b8c3e.svg" alt="Voyant Tools"/>
  <img src="assets/badges/antconc-7a3e9d.svg" alt="AntConc"/>
</p>


### [🪙 Inspección Metrológica de Monedas con Visión Artificial](./Inteligencia%20Artificial/IA%20-%20Vision%20artificial%20para%20medir%20monedas)

<p>Pipeline clásico de procesamiento de imágenes que <b>cuenta y mide monedas</b> en una foto con iluminación despareja y monedas que se tocan: <b>12 de 12</b> detectadas.</p>

<ul>
  <li>Diagnóstico del histograma y del ruido, filtro Gaussiano, <b>CLAHE</b>, umbral de <b>Otsu</b>, morfología y <b>Watershed</b>.</li>
  <li>Cada parámetro justificado contra alternativas medidas (mediana, ecualización global, umbrales manuales).</li>
</ul>

<p>
  <img src="assets/badges/fiji-2b6cb0.svg" alt="Fiji"/>
  <img src="assets/badges/imagej-00508f.svg" alt="ImageJ"/>
</p>


### [🎤 Laboratorio de Prompt Injection](./Inteligencia%20Artificial/Charla%20IA)

<p>Simulador de un <b>filtro de candidatos (ATS) con IA</b> que evalúa CVs en PDF con un LLM. Lo usé en una charla para mostrar en vivo cómo instrucciones ocultas en un documento o un correo <b>manipulan la decisión del modelo</b>.</p>

<ul>
  <li>Análisis de CVs con un LLM vía API, lectura de PDFs y laboratorio de correo con IMAP/SMTP.</li>
</ul>

<p>
  <img src="assets/badges/node-js-339933-83689d.svg" alt="Node.js"/>
  <img src="assets/badges/express-000000-5c9c03.svg" alt="Express"/>
  <img src="assets/badges/groq-f55036-d70b45.svg" alt="Groq"/>
  <img src="assets/badges/javascript-f7df1e-b2cb50.svg" alt="JavaScript"/>
</p>


### [🛫 Cierre de Rampa en Aeropuertos (n8n)](./Inteligencia%20Artificial/Proyectos%20n8n/aeropuertos-cierre-rampa-n8n)

<p>Automatización que evalúa <b>condiciones meteorológicas y avisos aeronáuticos (NOTAMs)</b>, decide si hay que cerrar la rampa y avisa en paralelo a cada área del aeropuerto.</p>

<ul>
  <li>Workflow de n8n autohospedado en una <b>VM Linux en Azure</b>, con un <b>LLM local (Ollama)</b> que extrae datos de los NOTAMs.</li>
  <li>Integración con APIs de clima y vuelos, reportes en PDF y notificaciones por Telegram, correo y Trello.</li>
</ul>

<p>
  <img src="assets/badges/n8n-ea4b71-e79392.svg" alt="n8n"/>
  <img src="assets/badges/ollama-000000-e79cad.svg" alt="Ollama"/>
  <img src="assets/badges/javascript-f7df1e-b2cb50.svg" alt="JavaScript"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
  <img src="assets/badges/azure-0078d4-1d8c45.svg" alt="Azure"/>
  <img src="assets/badges/linux-fcc624-f9875a.svg" alt="Linux"/>
  <img src="assets/badges/telegram-26a5e4-27d2df.svg" alt="Telegram"/>
</p>


### [🎮 Trivia en Vivo por Telegram (n8n)](./Inteligencia%20Artificial/Proyectos%20n8n/trivia-telegram-n8n)

<p>Bot de <b>trivia en vivo</b> para charlas: los participantes juegan desde Telegram y un bot de administrador controla la partida y ve las respuestas en tiempo real.</p>

<ul>
  <li>Máquina de estados (lobby, juego, ranking final) en n8n, con dos bots separados y tabla de clasificación automática.</li>
  <li>Scripts para importar y activar el workflow por la API REST de n8n, con tests de la lógica.</li>
</ul>

<p>
  <img src="assets/badges/n8n-ea4b71-e79392.svg" alt="n8n"/>
  <img src="assets/badges/telegram-26a5e4-27d2df.svg" alt="Telegram"/>
  <img src="assets/badges/javascript-f7df1e-b2cb50.svg" alt="JavaScript"/>
  <img src="assets/badges/node-js-339933-83689d.svg" alt="Node.js"/>
</p>

---

<h2 id="ciberseguridad">🔐 Ciberseguridad</h2>

### [🏦 HackerBank – Autenticación FIDO2 (Hackertech UTN-FRC)](./Ciberseguridad/HackerTech%20-%20UTNFRC)

<p>Banco ficticio usado como <b>laboratorio de seguridad</b> en el evento Hackertech de la UTN FRC, con un segundo factor de autenticación moderno basado en <b>passkeys</b>.</p>

<ul>
  <li>Segundo factor con <b>WebAuthn/FIDO2</b> (huella, PIN, Windows Hello, Touch ID o llaves físicas) sin procesar datos biométricos en la app.</li>
  <li>Flujo completo de registro y verificación: challenge-response, validación de origen, clave pública y contador de uso.</li>
  <li>Guía para el equipo instructor y despliegue reproducible con Docker.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/flask-000000-5e6e84.svg" alt="Flask"/>
  <img src="assets/badges/webauthn-fido2-3b5998-33ae47.svg" alt="WebAuthn / FIDO2"/>
  <img src="assets/badges/javascript-f7df1e-b2cb50.svg" alt="JavaScript"/>
  <img src="assets/badges/sqlite-003b57-3f1f88.svg" alt="SQLite"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
  <img src="assets/badges/azure-0078d4-1d8c45.svg" alt="Azure"/>
  <img src="assets/badges/vercel-000000-a7960c.svg" alt="Vercel"/>
</p>


### [💣 Escape Room HackerTech](./Ciberseguridad/EscapeRoomHackerTech%20-%20UTNFRC)

<p>Primera versión del banco: un <b>escape room de ciberseguridad</b> donde los participantes tenían que vulnerar un reconocimiento facial sin detección de vida usando una foto.</p>

<ul>
  <li>Login con reconocimiento facial, límite de intentos y una "bomba" que se desactiva al romper el segundo factor.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/flask-000000-5e6e84.svg" alt="Flask"/>
  <img src="assets/badges/sqlite-003b57-3f1f88.svg" alt="SQLite"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
</p>


### [🕵️ Banco Vulnerable para Práctica de Pentesting](./Ciberseguridad/Banco%20%28Seguridad%29)

<p>Sistema bancario web con <b>vulnerabilidades intencionales</b> para practicar hacking ético: un CTF con desafíos y pistas escondidas en un sistema de archivos simulado.</p>

<ul>
  <li>Vulnerabilidades de <b>RCE</b>, fallas de lógica en <b>OAuth2</b> (CSRF, client secret expuesto) y evasión de controles en <b>JWT</b>.</li>
  <li>Aplicación aparte con los enunciados de los desafíos, todo contenerizado.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/flask-000000-5e6e84.svg" alt="Flask"/>
  <img src="assets/badges/oauth2-eb5424-393ef1.svg" alt="OAuth2"/>
  <img src="assets/badges/jwt-000000-dc6a5b.svg" alt="JWT"/>
  <img src="assets/badges/sqlite-003b57-3f1f88.svg" alt="SQLite"/>
  <img src="assets/badges/bootstrap-7952b3-8eeeef.svg" alt="Bootstrap"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
</p>


---

<h2 id="devops">⚙️ DevOps</h2>

### [🛡️ Pipeline CI/CD con Seguridad Automatizada](./DevOps/DevOps%20%28Gitlab%20CI-CD%29)

<p>Aplicación de microservicios desplegada con un <b>pipeline de 8 etapas en GitLab</b> que incluye controles de seguridad en cada paso.</p>

<ul>
  <li>Escaneo de secretos, linting, análisis de Dockerfiles e infraestructura (<b>Checkov</b>), build, escaneo de imágenes (<b>Trivy</b>), deploy y tests de producción.</li>
  <li>HTTPS con Nginx como proxy reverso.</li>
</ul>

<p>
  <img src="assets/badges/gitlab-ci-cd-fc6d26-adcac4.svg" alt="GitLab CI/CD"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
  <img src="assets/badges/docker-compose-2496ed-ff5796.svg" alt="Docker Compose"/>
  <img src="assets/badges/nginx-009639-f30dc4.svg" alt="Nginx"/>
  <img src="assets/badges/trivy-1904da-c25ab6.svg" alt="Trivy"/>
  <img src="assets/badges/checkov-6c2bd9-ae0aca.svg" alt="Checkov"/>
  <img src="assets/badges/react-20232a-b5a018.svg" alt="React"/>
  <img src="assets/badges/flask-000000-5e6e84.svg" alt="Flask"/>
  <img src="assets/badges/fastapi-009688-9f52d9.svg" alt="FastAPI"/>
</p>


### [🐳 Aplicación de Microservicios Dockerizada](./DevOps/DevOps%20%28Docker%29)

<p>Aplicación de tareas con <b>arquitectura de microservicios</b> totalmente contenerizada.</p>

<ul>
  <li>Frontend React, API Flask, servicio de notificaciones FastAPI y Nginx como proxy reverso, orquestados con Docker Compose y Docker Secrets.</li>
</ul>

<p>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
  <img src="assets/badges/docker-compose-2496ed-ff5796.svg" alt="Docker Compose"/>
  <img src="assets/badges/react-20232a-b5a018.svg" alt="React"/>
  <img src="assets/badges/flask-000000-5e6e84.svg" alt="Flask"/>
  <img src="assets/badges/fastapi-009688-9f52d9.svg" alt="FastAPI"/>
  <img src="assets/badges/mysql-4479a1-bd4013.svg" alt="MySQL"/>
  <img src="assets/badges/nginx-009639-f30dc4.svg" alt="Nginx"/>
</p>


---

<h2 id="backend">🧩 Backend y Full-Stack</h2>

### [🚙 Agencias – Pruebas de Manejo con Microservicios](./Backend/Agencias)

<p>Backend para que las agencias de autos <b>gestionen pruebas de manejo</b> de sus vehículos y notifiquen a los interesados.</p>

<ul>
  <li>Microservicios con <b>API Gateway</b>, servicio de notificaciones desacoplado y autorización con <b>OAuth2</b>.</li>
</ul>

<p>
  <img src="assets/badges/java-007396-ee935b.svg" alt="Java"/>
  <img src="assets/badges/spring-boot-6db33f-4ad68c.svg" alt="Spring Boot"/>
  <img src="assets/badges/spring-cloud-gateway-6db33f-852ce5.svg" alt="Spring Cloud Gateway"/>
  <img src="assets/badges/hibernate-59666c-3b1134.svg" alt="Hibernate"/>
  <img src="assets/badges/mysql-4479a1-bd4013.svg" alt="MySQL"/>
  <img src="assets/badges/oauth2-eb5424-393ef1.svg" alt="OAuth2"/>
  <img src="assets/badges/postman-ff6c37-974243.svg" alt="Postman"/>
</p>


### [🚗 doctaCar – Alquiler de Vehículos Urbanos](./Backend/DoctaCar)

<p>Sistema de <b>alquiler de autos en varias sucursales</b> que evita reservar el mismo vehículo dos veces para fechas superpuestas, con panel web para clientes y operadores.</p>

<ul>
  <li>API en <b>FastAPI</b> con confirmación de reservas en varios pasos, <b>OAuth 2.0 con Auth0</b> (JWT y scopes) y eventos asíncronos con <b>RabbitMQ</b>.</li>
  <li>Disponibilidad en vivo por <b>WebSocket</b> y observabilidad con <b>Prometheus, Grafana y Jaeger</b>; probado con Postman y JMeter.</li>
</ul>

<p>
  <img src="assets/badges/python-3776ab-4d3b31.svg" alt="Python"/>
  <img src="assets/badges/fastapi-009688-50a159.svg" alt="FastAPI"/>
  <img src="assets/badges/react-20232a-b5a018.svg" alt="React"/>
  <img src="assets/badges/typescript-3178c6-1e35bc.svg" alt="TypeScript"/>
  <img src="assets/badges/rabbitmq-ff6600-aedb75.svg" alt="RabbitMQ"/>
  <img src="assets/badges/auth0-eb5424-7bbb59.svg" alt="Auth0"/>
  <img src="assets/badges/grafana-f46800-d9c0e5.svg" alt="Grafana"/>
  <img src="assets/badges/jaeger-1e7f96-c769d3.svg" alt="Jaeger"/>
  <img src="assets/badges/docker-2496ed-fb548f.svg" alt="Docker"/>
</p>


### [🍷 BonVino – Ranking de Vinos](./Backend/BonVino)

<p>Aplicación web que <b>arma rankings de vinos</b> de bodegas a partir de las reseñas de sommeliers y los exporta a reportes.</p>

<ul>
  <li>Backend en capas con el patrón de diseño <b>Iterator</b> y frontend en React conectado por API REST.</li>
</ul>

<p>
  <img src="assets/badges/java-007396-ee935b.svg" alt="Java"/>
  <img src="assets/badges/spring-boot-6db33f-4ad68c.svg" alt="Spring Boot"/>
  <img src="assets/badges/react-20232a-b5a018.svg" alt="React"/>
  <img src="assets/badges/hibernate-59666c-3b1134.svg" alt="Hibernate"/>
  <img src="assets/badges/mysql-4479a1-bd4013.svg" alt="MySQL"/>
</p>


---

<h2 id="contexto-academico">🎓 Contexto académico</h2>

| Origen | Proyectos |
|---|---|
| **Inteligencia Artificial** | Detección y Comprensión de Objetos en Imágenes |
| **Aprendizaje Automático** | Agente de Aprendizaje por Refuerzo – Dinosaurio de Chrome |
| **Visión Artificial y Lenguaje Natural** | Detección de Toxicidad en Redes Sociales · Inspección Metrológica de Monedas |
| **Seguridad en el Desarrollo de Software** | Banco Vulnerable para Práctica de Pentesting |
| **Desarrollo y Operaciones (DevOps)** | Aplicación de Microservicios Dockerizada · Pipeline CI/CD con Seguridad Automatizada |
| **Backend de Aplicaciones** | Agencias |
| **Diseño de Sistemas de Información** | BonVino |
| **Integración de Aplicaciones en Entornos Web** | doctaCar |
| **Hackertech UTN-FRC** | HackerBank · Escape Room HackerTech |
| **Proyectos propios y charlas** | Laboratorio de Prompt Injection · Cierre de Rampa en Aeropuertos · Trivia en Vivo por Telegram |

<h2 id="tecnologias">🛠️ Tecnologías</h2>

| Área | Tecnologías |
|---|---|
| **Lenguajes** | Java, Python, JavaScript, TypeScript, SQL, Bash |
| **Backend** | Spring Boot, Spring Cloud Gateway, JPA/Hibernate, Flask, FastAPI, Node.js, Express |
| **Frontend** | React, TypeScript, Vite, Bootstrap |
| **Bases de datos** | MySQL, SQLite |
| **IA y datos** | PyTorch, Hugging Face Transformers, Ultralytics, SAM, OWLv2, Grounding DINO, YOLOE, Qwen3, Groq, Ollama, NumPy, Matplotlib, Jupyter, SBERT, Orange, Fiji/ImageJ, Voyant Tools, AntConc |
| **DevOps y cloud** | Docker, Docker Compose, GitLab CI/CD, Nginx, Azure, Vercel |
| **Mensajería y observabilidad** | RabbitMQ, OpenTelemetry, Prometheus, Grafana, Jaeger |
| **Seguridad** | OAuth2, Auth0, JWT, WebAuthn/FIDO2, Docker Secrets, detect-secrets, Checkov, Trivy |
| **Automatización** | n8n, Telegram Bot API |
| **Pruebas** | JUnit, pytest, Postman/Newman, JMeter |

<div align="center">

📬 ¿Te interesa algún proyecto? Escribime por [LinkedIn](https://www.linkedin.com/in/tomi-carrio73/) o a [tomicarrio73@gmail.com](mailto:tomicarrio73@gmail.com).

</div>

