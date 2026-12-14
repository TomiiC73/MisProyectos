<div align="center">

<img src="portada.jpg" alt="Ilustración del proyecto: Agencia de autos" width="100%"/>

# 🚙 Agencias

**Gestión de pruebas de manejo con microservicios**

Trabajo práctico de **Backend de Aplicaciones** · UTN FRC

<img src="../../assets/badges/java-007396-d18759.svg" alt="Java"/>
<img src="../../assets/badges/spring-boot-6db33f-f0a2d3.svg" alt="Spring Boot"/>
<img src="../../assets/badges/spring-cloud-gateway-6db33f-c99a45.svg" alt="Spring Cloud Gateway"/>
<img src="../../assets/badges/spring-security-6db33f-048bb4.svg" alt="Spring Security"/>
<img src="../../assets/badges/hibernate-59666c-b7001d.svg" alt="Hibernate"/>
<img src="../../assets/badges/sqlite-003b57-6ca4bf.svg" alt="SQLite"/>
<img src="../../assets/badges/keycloak-4d4d4d-1f15f1.svg" alt="Keycloak"/>
<img src="../../assets/badges/oauth2-eb5424-61db45.svg" alt="OAuth2"/>
<img src="../../assets/badges/maven-c71a36-d81453.svg" alt="Maven"/>
<img src="../../assets/badges/postman-ff6c37-c8f069.svg" alt="Postman"/>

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

[⬅️ Volver al portafolio](../../README.md)

</div>
