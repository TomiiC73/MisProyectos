# Auth0 simulado: solo para pruebas locales y CI. Usa solo la biblioteca estándar de Python.
FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1
WORKDIR /app
COPY servidor.py ./

USER nobody
EXPOSE 8090
HEALTHCHECK --interval=5s --timeout=3s --retries=10 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8090/health')"

CMD ["python", "servidor.py"]
