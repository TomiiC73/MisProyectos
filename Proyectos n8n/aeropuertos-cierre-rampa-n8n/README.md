<div align="center">

# 🛫 Protocolo de Cierre de Rampa en Aeropuertos

**Automatización con n8n que decide cerrar la rampa ante tormentas y avisa a cada área**

Demo técnica de automatización · n8n autohospedado en Azure

<img src="https://img.shields.io/badge/n8n-EA4B71.svg?style=flat-square&logo=n8n&logoColor=white" alt="n8n"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Ollama-000000.svg?style=flat-square&logo=ollama&logoColor=white" alt="Ollama"/>
<img src="https://img.shields.io/badge/Docker-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker"/>
<img src="https://img.shields.io/badge/Azure-0078D4.svg?style=flat-square&logo=microsoftazure&logoColor=white" alt="Azure"/>
<img src="https://img.shields.io/badge/Linux-FCC624.svg?style=flat-square&logo=linux&logoColor=black" alt="Linux"/>
<img src="https://img.shields.io/badge/Telegram-26A5E4.svg?style=flat-square&logo=telegram&logoColor=white" alt="Telegram"/>
<img src="https://img.shields.io/badge/Trello-0052CC.svg?style=flat-square&logo=trello&logoColor=white" alt="Trello"/>
<img src="https://img.shields.io/badge/Gotenberg-3A3A3A.svg?style=flat-square" alt="Gotenberg"/>
<img src="https://img.shields.io/badge/OpenWeatherMap-EB6E4B.svg?style=flat-square" alt="OpenWeatherMap"/>
<img src="https://img.shields.io/badge/AviationStack-1F5C99.svg?style=flat-square" alt="AviationStack"/>

</div>

## 📖 De qué trata

Cuando se acerca una tormenta, un aeropuerto tiene que decidir rápido si suspende las operaciones en la plataforma y avisar a todas las áreas involucradas. Este workflow automatiza esa respuesta: **evalúa las condiciones meteorológicas, identifica los vuelos en riesgo y dispara las notificaciones en paralelo**.

Arrancó con datos simulados (un METAR crítico de Ezeiza) y evolucionó a **datos en tiempo real** de clima y vuelos, con un LLM local que interpreta los avisos aeronáuticos (NOTAMs).

## ✨ Qué hace

- **Evaluación de riesgo en 4 niveles** según tormenta eléctrica, ráfagas, windshear y visibilidad.
- **Vuelos en la ventana de riesgo**: filtra los despegues y aterrizajes de los próximos 45 minutos.
- **Notificaciones en paralelo**: alerta a operaciones de pista por Telegram, ticket de mantenimiento en Trello y correo a la terminal.
- **Reporte de incidente en PDF** generado con HTML y Gotenberg, enviado por correo y Telegram.
- **Datos en tiempo real** de OpenWeatherMap y AviationStack, con caché para respetar los límites de los planes gratuitos.
- **Interpretación de NOTAMs con un LLM local (Ollama)** para detectar cierres de pista y sugerir desvíos.
- **Scripts** para subir el workflow a n8n por su API REST.

## 🏗️ Flujo

```mermaid
flowchart LR
    T[Disparador programado] --> API[APIs de clima y vuelos<br/>con caché]
    API --> N[Normalización<br/>de datos]
    N --> R[Evaluar riesgo<br/>niveles 0 a 3]
    R -->|Nivel 3| A1[Telegram a operaciones de pista]
    R -->|Nivel 3| A2[Ticket en Trello]
    R -->|Nivel 2 y 3| PDF[Reporte PDF<br/>Gotenberg]
    PDF --> M[Correo a la terminal]
    PDF --> TG[PDF por Telegram]
    NT[NOTAMs] --> L[LLM local<br/>Ollama]
    L --> DV[Evaluar desvío de vuelos]
```

| Nivel | Condición | Acción |
|---|---|---|
| 3 | Tormenta eléctrica y (ráfaga ≥ 45 kt o windshear) | Cierre de rampa |
| 2 | Tormenta, ráfaga ≥ 45 kt o visibilidad ≤ 1500 m | Alerta, preparar cierre |
| 1 | Viento sostenido ≥ 30 kt | Monitoreo activo |
| 0 | Ninguna | Operación normal |

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Automatización** | n8n autohospedado |
| **Lógica** | JavaScript (nodos Code) |
| **IA** | Ollama (LLM local) |
| **Integraciones** | OpenWeatherMap, AviationStack, Telegram, Trello, SMTP, Gotenberg |
| **Infraestructura** | Docker, VM Linux en Azure |

## 📁 Estructura

```text
aeropuertos-cierre-rampa-n8n/
├── cierre_rampa_workflow.json   Workflow de n8n
├── evaluar_riesgo.js            Lógica de evaluación de riesgo
├── calcular_etd.js              Cálculo de nuevos horarios estimados
├── construir_html_reporte.js    Reporte de incidente en HTML
├── mock_data.json               Datos simulados de clima y vuelos
└── scripts/                     Subida del workflow por la API de n8n
```

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
