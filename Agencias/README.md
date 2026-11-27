<div align="center">

# 🚙 Agencias

**Gestión de pruebas de manejo con microservicios**

Trabajo práctico de **Backend de Aplicaciones** · UTN FRC

<img src="https://img.shields.io/badge/Java-007396.svg?style=flat-square&logo=openjdk&logoColor=white" alt="Java"/>
<img src="https://img.shields.io/badge/Spring_Boot-6DB33F.svg?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot"/>
<img src="https://img.shields.io/badge/Spring_Cloud_Gateway-6DB33F.svg?style=flat-square&logo=spring&logoColor=white" alt="Spring Cloud Gateway"/>
<img src="https://img.shields.io/badge/Spring_Security-6DB33F.svg?style=flat-square&logo=springsecurity&logoColor=white" alt="Spring Security"/>
<img src="https://img.shields.io/badge/Hibernate-59666C.svg?style=flat-square&logo=hibernate&logoColor=white" alt="Hibernate"/>
<img src="https://img.shields.io/badge/SQLite-003B57.svg?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite"/>
<img src="https://img.shields.io/badge/Keycloak-4D4D4D.svg?style=flat-square&logo=keycloak&logoColor=white" alt="Keycloak"/>
<img src="https://img.shields.io/badge/OAuth2-EB5424.svg?style=flat-square&logo=auth0&logoColor=white" alt="OAuth2"/>
<img src="https://img.shields.io/badge/Maven-C71A36.svg?style=flat-square&logo=apachemaven&logoColor=white" alt="Maven"/>
<img src="https://img.shields.io/badge/Postman-FF6C37.svg?style=flat-square&logo=postman&logoColor=white" alt="Postman"/>

</div>

## 📖 De qué trata

Backend para una agencia de autos que presta vehículos a interesados para **pruebas de manejo**. El sistema registra cada prueba, recibe la posición de los vehículos mientras circulan, detecta cuando un auto se sale del radio permitido o entra a una zona restringida y notifica al empleado a cargo. Además genera reportes de incidentes, kilómetros recorridos y detalle de pruebas por vehículo.

## ✨ Qué hace

- **Pruebas de manejo**: alta de pruebas validando al interesado y al vehículo, listado de pruebas en curso y finalización con comentarios.
- **Seguimiento de posiciones**: recibe la ubicación del vehículo y la compara contra el radio de la agencia y las zonas restringidas, obtenidas de una API externa de configuración.
- **Notificaciones**: avisos a empleados ante incidentes y envío de promociones a interesados, desde un microservicio dedicado.
- **Reportes**: incidentes, incidentes por empleado, kilómetros recorridos por vehículo y detalle de pruebas.
- **Seguridad**: todos los endpoints protegidos con OAuth2 (tokens JWT emitidos por Keycloak) y permisos por rol.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    C[Cliente / Postman] -->|JWT| G[API Gateway<br/>Spring Cloud Gateway]
    K[Keycloak] -. emite tokens .-> C
    G --> P[Microservicio Pruebas]
    G --> N[Microservicio Notificaciones]
    P --> DB[(SQLite)]
    P -->|configuración de zonas| E[API externa]
    P -->|incidentes| N
```

### Modelo de datos

![Diagrama entidad-relación](DER.png)

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Java, Spring Boot, Spring Data JPA, Hibernate, Lombok |
| **Gateway** | Spring Cloud Gateway |
| **Seguridad** | Spring Security, OAuth2 Resource Server, JWT, Keycloak |
| **Base de datos** | SQLite |
| **Herramientas** | Maven, Postman |

## 📁 Estructura

```text
Agencias/
├── Api-Gateway/                       Punto de entrada y ruteo hacia los microservicios
├── Pruebas/                           Pruebas, posiciones, reportes y configuración externa
├── Notificaciones/                    Envío de notificaciones y promociones
├── DER.png                            Diagrama entidad-relación
├── TP BACK.postman_collection.json    Colección con todos los endpoints
└── TPI Backend 2024 (Enunciado).pdf   Enunciado del trabajo
```

## 📚 Documentación

- [Enunciado](TPI%20Backend%202024%20%28Enunciado%29.pdf) — consigna completa del trabajo práctico
- [Colección de Postman](TP%20BACK.postman_collection.json) — todos los endpoints con su autenticación

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
