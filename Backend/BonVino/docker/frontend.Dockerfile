# BonVino - frontend (React / Create React App). Imagen independiente.
# Nota: por defecto el frontend llama a http://localhost:8084 (backend) y el
# backend solo acepta CORS desde http://localhost:3000, asi que en local el
# frontend tiene que publicarse en el puerto 3000 y el backend en el 8084.

# ---- Etapa 1: build estatico ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY public ./public
COPY src ./src
ARG REACT_APP_API_URL=http://localhost:8084
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# ---- Etapa 2: Nginx sin privilegios sirviendo el build ----
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 8080
