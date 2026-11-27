<div align="center">

# 🎤 Laboratorio de Prompt Injection

**Cómo un CV o un correo pueden manipular a una IA que toma decisiones**

Material de la charla **"Prompt Injection: cómo romper la IA"**

<img src="https://img.shields.io/badge/Node.js-339933.svg?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"/>
<img src="https://img.shields.io/badge/Express-000000.svg?style=flat-square&logo=express&logoColor=white" alt="Express"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Groq-F55036.svg?style=flat-square" alt="Groq"/>
<img src="https://img.shields.io/badge/HTML5-E34F26.svg?style=flat-square&logo=html5&logoColor=white" alt="HTML5"/>

</div>

## 📖 De qué trata

Simulador de un **sistema ATS** (Applicant Tracking System), el filtro automático que usan las empresas para evaluar candidatos. Una IA lee los CVs en PDF, los compara con la búsqueda y devuelve un puntaje con fortalezas y debilidades.

En la charla se usa para mostrar en vivo el **prompt injection**: CVs con instrucciones ocultas (texto invisible para una persona, pero legible para el modelo) que hacen que la IA recomiende a un candidato que no cumple el perfil. El mismo ataque se muestra sobre un asistente de correo.

## ✨ Qué hace

- **Análisis de CVs con IA**: sube hasta 10 PDFs, extrae el texto y obtiene del LLM un puntaje, fortalezas y debilidades de cada candidato.
- **CVs de ejemplo** con y sin prompts ocultos para comparar el resultado del modelo.
- **Prompt injection indirecto**: un asistente de email con correos precargados, uno de ellos malicioso pero visualmente idéntico, que manipula lo que hace el asistente.
- **Correo real en vivo**: un servidor SMTP local y una bandeja IMAP reciben emails enviados durante la charla para que la IA los analice.
- **Manejo de errores** centralizado y validación de archivos subidos.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[Navegador] -->|CVs en PDF| A[Express<br/>POST /api/analyze]
    A --> P[pdf-parse<br/>extracción de texto]
    P --> G[Groq API<br/>LLM]
    G -->|puntaje, fortalezas y debilidades| U
    M[Correo entrante<br/>IMAP / SMTP] --> I[Análisis de emails]
    I --> G
```

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Node.js, Express, Multer |
| **IA** | Groq SDK (LLM) |
| **Procesamiento** | pdf-parse, mailparser |
| **Correo** | imapflow, smtp-server |
| **Frontend** | HTML, CSS, JavaScript |

## 📁 Estructura

```text
Charla IA/
├── server.js                  Servidor Express
├── src/
│   ├── controllers/           Análisis de CVs, correo y bandeja de entrada
│   ├── services/              Cliente de Groq, lector de PDF, IMAP y SMTP
│   ├── middleware/            Subida de archivos y manejo de errores
│   └── config/                Variables de entorno
├── public/                    Interfaz web (ATS, laboratorio de correo y de prompts)
├── CV-*.pdf                   CVs de ejemplo con y sin inyección
└── api-documentation.md       Documentación técnica de la API
```

## 📚 Documentación

- [Documentación de la API](api-documentation.md) — flujo completo de una request y construcción del prompt
- [Presentación de la charla](PROMPT%20INJECTION%20C%C3%96MO%20R%C3%96MPER%20LA%20IA.pdf) — diapositivas

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
