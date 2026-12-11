# BonVino - backend (Spring Boot 3.3 / Java 17 / SQLite). Imagen independiente.

# ---- Etapa 1: compilar con Maven ----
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
# Imagen glibc (no Alpine): sqlite-jdbc no carga su libreria nativa en musl.
# fontconfig + fuentes: Apache POI (Excel) las necesita para medir columnas.
RUN apt-get update && apt-get install -y --no-install-recommends fontconfig fonts-dejavu-core     && rm -rf /var/lib/apt/lists/*     && groupadd -r app && useradd -r -g app -u 10001 app     && mkdir -p /app /data /seed && chown app:app /data
# El backend lee la base (vinos.db) y escribe los reportes generados en el
# directorio de trabajo (user.dir) => /data, que es un volumen.
WORKDIR /data
COPY --from=build /src/target/*.jar /app/app.jar
COPY --from=local backend-entrypoint.sh /app/entrypoint.sh
RUN chmod 0555 /app/entrypoint.sh
USER app
ENV JAVA_TOOL_OPTIONS="-Dfile.encoding=UTF-8 -Dsun.jnu.encoding=UTF-8 -Djava.awt.headless=true -XX:MaxRAMPercentage=75"
EXPOSE 8084
ENTRYPOINT ["/app/entrypoint.sh"]
