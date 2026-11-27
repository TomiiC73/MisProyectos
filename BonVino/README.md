<div align="center">

# 🍷 BonVino

**Ranking de vinos a partir de reseñas de sommeliers**

Trabajo práctico integrador de **Diseño de Sistemas de Información** · UTN FRC

<img src="https://img.shields.io/badge/Java-007396.svg?style=flat-square&logo=openjdk&logoColor=white" alt="Java"/>
<img src="https://img.shields.io/badge/Spring_Boot-6DB33F.svg?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot"/>
<img src="https://img.shields.io/badge/Hibernate-59666C.svg?style=flat-square&logo=hibernate&logoColor=white" alt="Hibernate"/>
<img src="https://img.shields.io/badge/SQLite-003B57.svg?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
<img src="https://img.shields.io/badge/React-20232A.svg?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Apache_POI-D22128.svg?style=flat-square&logo=apache&logoColor=white" alt="Apache POI"/>
<img src="https://img.shields.io/badge/iText-1E90FF.svg?style=flat-square" alt="iText"/>
<img src="https://img.shields.io/badge/Maven-C71A36.svg?style=flat-square&logo=apachemaven&logoColor=white" alt="Maven"/>

</div>

## 📖 De qué trata

Aplicación web para que una red de bodegas genere el **ranking de los 10 mejores vinos** según las reseñas de sommeliers dentro de un período de fechas. El usuario elige el rango, el tipo de reseña y el formato de salida, y el sistema arma el reporte con el puntaje promedio, la bodega, la región y los varietales de cada vino.

El foco del trabajo fue el **diseño orientado a objetos**: el caso de uso se modeló con diagramas UML y la búsqueda de vinos y reseñas se resolvió con el **patrón de diseño Iterator**.

## ✨ Qué hace

- **Generación del ranking** de los 10 vinos mejor calificados por sommeliers en un período.
- **Patrón Iterator** (`IIterador`, `IAgregado`, `IteradorVinos`, `IteradorReseñas`) para recorrer vinos y reseñas filtrando por fecha y tipo de reseñante.
- **Exportación del reporte** a Excel (Apache POI) y PDF (iText).
- **Frontend en React** con el formulario para pedir el reporte, conectado al backend por API REST.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    F[Frontend React<br/>ReporteForm] -->|API REST| C[ReporteController]
    C --> G[GestorRankingVinos]
    G --> I[Iteradores<br/>Vinos y Reseñas]
    I --> R[(SQLite)]
    G --> X[InterfazExcel]
    G --> P[InterfazPDF]
```

**Dominio:** Bodega, Vino, Reseña, Varietal, Región Vitivinícola, Provincia y País.

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Java, Spring Boot, Spring Data JPA, Hibernate, Lombok, Maven |
| **Frontend** | React, JavaScript |
| **Base de datos** | SQLite |
| **Reportes** | Apache POI (Excel), iText (PDF) |
| **Diseño** | UML, patrón Iterator |

## 📁 Estructura

```text
BonVino/
├── Backend/                     API REST en Spring Boot (entidades, gestor, iteradores, interfaces de exportación)
├── Frontend/                    Aplicación React
├── Diagramas.pdf                Diagramas UML del caso de uso
├── ReporteRankingVinos.pdf      Ejemplo de reporte generado en PDF
└── ReporteRankingVinos.xlsx     Ejemplo de reporte generado en Excel
```

## 📚 Documentación

- [Diagramas UML](Diagramas.pdf) — diseño del caso de uso
- [Reporte de ejemplo (PDF)](ReporteRankingVinos.pdf) — salida generada por el sistema

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
