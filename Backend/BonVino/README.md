<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Ranking de vinos" width="100%"/>

# 🍷 BonVino

**Ranking de vinos a partir de reseñas de sommeliers**

Trabajo práctico integrador de **Diseño de Sistemas de Información** · UTN FRC

<img src="../../assets/badges/java-007396-d18759.svg" alt="Java"/>
<img src="../../assets/badges/spring-boot-6db33f-f0a2d3.svg" alt="Spring Boot"/>
<img src="../../assets/badges/hibernate-59666c-b7001d.svg" alt="Hibernate"/>
<img src="../../assets/badges/sqlite-003b57-6ca4bf.svg" alt="SQLite"/>
<img src="../../assets/badges/react-20232a-a1a64a.svg" alt="React"/>
<img src="../../assets/badges/javascript-f7df1e-bd9098.svg" alt="JavaScript"/>
<img src="../../assets/badges/apache-poi-d22128-d06883.svg" alt="Apache POI"/>
<img src="../../assets/badges/itext-1e90ff-41bde0.svg" alt="iText"/>
<img src="../../assets/badges/maven-c71a36-d81453.svg" alt="Maven"/>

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

[⬅️ Volver al portafolio](../../README.md)

</div>
