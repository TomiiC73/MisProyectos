# Despliegue de las demos en una VM

Publica las cuatro demos del portafolio, cada una con su dirección y HTTPS automático:

| Demo | Dirección | Qué corre |
|---|---|---|
| BonVino | `bonvino.DOMINIO` | Web y backend |
| HackerBank | `hackerbank.DOMINIO` | Aplicación completa |
| doctaCar | `doctacar.DOMINIO` | Web, API, worker y RabbitMQ, sin observabilidad |
| Agencias | `agencias.DOMINIO` | Solo la web, con datos ficticios en el navegador |

El dominio base redirige al portafolio. Los proyectos vulnerables a propósito (Banco y Escape Room) no se publican.

## Qué hace falta

- **VM** con Ubuntu 24.04. En las pruebas las demos usaron unos 550 MB de RAM; compilar pide más, así que conviene tener 4 GB. Reservar unos 15 GB de disco.
- **Puertos 80 y 443 abiertos** en el firewall del proveedor, además de SSH.
- **Dominio** cuyos subdominios apunten a la IP de la VM. HackerBank lo necesita: las passkeys no funcionan con una IP.
  - Gratis: en [DuckDNS](https://www.duckdns.org) se crea un nombre y se carga la IP; los subdominios funcionan solos.
  - Propio: un registro `A` para `DOMINIO` y otro para `*.DOMINIO`.

## Instalar

En la VM, una sola vez:

```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2 docker-buildx git cron
sudo usermod -aG docker $USER
```

Salir, volver a entrar por SSH y ejecutar:

```bash
curl -fsSLO https://raw.githubusercontent.com/TomiiC73/MisProyectos/main/Despliegue/instalar.sh
bash instalar.sh midominio.duckdns.org
```

Baja solo las carpetas necesarias en `~/demos`, genera las claves en `~/demos/Despliegue/.env`, levanta todo y programa el reinicio diario.

## Después

Los comandos se ejecutan en `~/demos/Despliegue`.

| Para | Comando |
|---|---|
| Ver el estado | `docker compose ps` |
| Ver los registros de una demo | `docker compose logs -f hackerbank` |
| Actualizar | `git pull && bash instalar.sh` |
| Reiniciar los datos ahora | `bash reiniciar.sh` |
| Apagar todo | `docker compose down` |

Para que aparezca "Ver demo" en el portafolio, cambiar los cuatro `demoUrl` de `public/projects.config.json` en su repositorio.

## Datos de los visitantes

A las 7:00 UTC (4:00 en Argentina) se borra lo cargado en HackerBank y doctaCar y se vuelve a los datos de ejemplo. Las sesiones abiertas se cierran. El resultado queda en `reinicio.log`.

## Seguridad

- Solo Caddy publica puertos. Cada proyecto tiene su red y no ve a los demás.
- Las claves se generan en la VM y no pasan por Git.
- Los topes de intentos cuentan por visitante: Caddy descarta las IP inventadas en los encabezados.
- Los buscadores no indexan las demos (`X-Robots-Tag`).

## Probarlo en una PC

```bash
BIND_ADDRESS=127.0.0.1 bash instalar.sh localhost
```

Abre en `https://bonvino.localhost`, y así con las demás. El navegador avisa que el certificado es local.
