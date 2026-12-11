# API Gateway (Spring Cloud Gateway sobre Spring Boot 3.1 / Java 17).
# Imagen independiente: el contexto de build es solo esta carpeta.

# ---- Etapa 1: compilar con Maven (el JDK no viaja a la imagen final) ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
# Los .properties del repo pueden venir en Latin-1/cp1252 (se editaron en
# Windows) y Maven en Linux los lee como UTF-8: se normalizan SOLO dentro de la
# imagen (el archivo fuente no se modifica).
RUN for f in $(find src -name '*.properties'); do       iconv -f UTF-8 -t UTF-8 "$f" >/dev/null 2>&1 || { iconv -f ISO-8859-1 -t UTF-8 "$f" > "$f.utf8" && mv "$f.utf8" "$f"; };     done
RUN mvn -B -q -DskipTests package

# ---- Etapa 2: runtime liviano, usuario no root ----
FROM eclipse-temurin:17-jre-jammy
# curl: lo usa el healthcheck del compose.
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* \
    && groupadd -r app && useradd -r -g app -u 10001 app \
    && mkdir -p /app
WORKDIR /app
COPY --from=build /src/target/*.jar /app/app.jar
USER app
ENV JAVA_TOOL_OPTIONS="-Dfile.encoding=UTF-8 -XX:MaxRAMPercentage=75"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
