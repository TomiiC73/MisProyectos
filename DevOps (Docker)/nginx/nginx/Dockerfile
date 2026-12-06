# Imagen base liviana de nginx
FROM nginx:1.29-alpine

# Instalar curl para healthcheck y gettext para envsubst
RUN apk add --no-cache curl gettext

# Copiar configuración como template y script de entrada
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY entrypoint.sh /entrypoint.sh

# Convertir CRLF a LF y hacer ejecutable (corrige problemas de Windows)
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

# Ejecutar como root (necesario para mkdir y chown en carpetas del sistema)
RUN mkdir -p /usr/share/nginx/html \
    /var/cache/nginx/client_temp \
    /var/cache/nginx/proxy_temp \
    /var/cache/nginx/fastcgi_temp \
    /var/cache/nginx/uwsgi_temp \
    /var/cache/nginx/scgi_temp \
    /var/run/nginx \
    # CHOWN: Asegurar que el usuario NGINX pueda escribir en sus carpetas de caché
    && chown -R nginx:nginx /var/cache/nginx \
    /var/log/nginx \
    /var/run/nginx \
    # CHMOD: Establecer permisos
    && chmod -R 755 /var/cache/nginx \
    /var/run/nginx \
    && chmod -R 644 /etc/nginx/nginx.conf \
    && rm -rf /var/cache/apk/*

# Sin root: el pid va a /tmp, la configuracion generada queda escribible por 'nginx'
# y se escucha en un puerto sin privilegios (8080; el compose publica 80:8080)
RUN sed -i 's#/run/nginx.pid#/tmp/nginx.pid#' /etc/nginx/nginx.conf \
    && chown -R nginx:nginx /etc/nginx/conf.d /usr/share/nginx/html
ENV NGINX_PORT=8080
USER nginx

# Exponer puerto
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Comando de inicio
CMD ["/entrypoint.sh"]