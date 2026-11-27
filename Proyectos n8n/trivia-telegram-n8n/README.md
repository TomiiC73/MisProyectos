<div align="center">

# 🎮 Trivia en Vivo por Telegram

**Juego de preguntas para charlas, orquestado con n8n y dos bots de Telegram**

Demo en vivo de automatización · n8n Cloud

<img src="https://img.shields.io/badge/n8n-EA4B71.svg?style=flat-square&logo=n8n&logoColor=white" alt="n8n"/>
<img src="https://img.shields.io/badge/Telegram-26A5E4.svg?style=flat-square&logo=telegram&logoColor=white" alt="Telegram"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Node.js-339933.svg?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"/>

</div>

## 📖 De qué trata

Bot de trivia para jugar en vivo durante una charla. Los participantes se unen desde Telegram y responden preguntas de opción múltiple sobre tecnología y automatización. El organizador controla la partida desde **otro bot** y ve en tiempo real quién respondió qué.

Cuando todos terminan, el sistema envía automáticamente la **tabla de clasificación** a cada jugador y al organizador.

## ✨ Qué hace

- **Dos bots separados**: uno para jugadores (`/unirme` y respuestas A/B/C/D) y otro para el organizador (`/iniciar`, `/comenzar`, `/detener`, `/reiniciar`, `/resetear`).
- **Máquina de estados** con tres fases: inactivo, lobby y jugando.
- **Avisos en vivo** al organizador con cada respuesta y si fue correcta.
- **Ranking final automático** cuando todos los jugadores terminan.
- **Scripts** para importar, configurar credenciales y activar el workflow por la API REST de n8n.
- **Tests** de la lógica del juego con el runner nativo de Node.js.

## 🏗️ Fases del juego

```mermaid
stateDiagram-v2
    [*] --> Inactivo
    Inactivo --> Lobby: /iniciar
    Lobby --> Jugando: /comenzar
    Jugando --> Inactivo: /detener
    Jugando --> Jugando: /reiniciar
    Lobby --> Inactivo: /resetear
    Jugando --> Inactivo: /resetear
```

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Automatización** | n8n Cloud |
| **Mensajería** | Telegram Bot API |
| **Lógica y scripts** | JavaScript, Node.js |
| **Pruebas** | node:test |

## 📁 Estructura

```text
trivia-telegram-n8n/
├── trivia_telegram.json   Workflow de n8n
├── logica/trivia.js       Lógica del juego, testeable sin n8n
├── tests/                 Tests de la lógica
└── scripts/               Importar, activar y desactivar el workflow por la API de n8n
```

<div align="center">

[⬅️ Volver al portafolio](../../README.md)

</div>
