<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: n8n aeropuertos" width="100%"/>

# 🛫 Protocolo de Cierre de Rampa en Aeropuertos

**Automatización con n8n que decide cerrar la rampa ante tormentas y avisa a cada área**

Demo técnica de automatización · n8n autohospedado en Azure

<img src="../../../assets/badges/n8n-ea4b71-70cf23.svg" alt="n8n"/>
<img src="../../../assets/badges/javascript-f7df1e-bd9098.svg" alt="JavaScript"/>
<img src="../../../assets/badges/ollama-000000-db025e.svg" alt="Ollama"/>
<img src="../../../assets/badges/docker-2496ed-f4ed56.svg" alt="Docker"/>
<img src="../../../assets/badges/azure-0078d4-297c25.svg" alt="Azure"/>
<img src="../../../assets/badges/linux-fcc624-769939.svg" alt="Linux"/>
<img src="../../../assets/badges/telegram-26a5e4-07e700.svg" alt="Telegram"/>
<img src="../../../assets/badges/trello-0052cc-17bf01.svg" alt="Trello"/>
<img src="../../../assets/badges/gotenberg-3a3a3a-84141e.svg" alt="Gotenberg"/>
<img src="../../../assets/badges/openweathermap-eb6e4b-bf3b9a.svg" alt="OpenWeatherMap"/>
<img src="../../../assets/badges/aviationstack-1f5c99-365be7.svg" alt="AviationStack"/>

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

[⬅️ Volver al portafolio](../../../README.md)

</div>
