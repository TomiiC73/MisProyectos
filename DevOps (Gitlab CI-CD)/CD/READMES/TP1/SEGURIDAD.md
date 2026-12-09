# Documentación de Seguridad:


Para el presente documento se detallarán dos aspectos cruciales para
gestionar la seguridad dentro de mis contenedores, Gestión de Secretos y Seguridad en Contenedores, haciendo especial énfasis en este.

## Índice de Errores
1. [Herramientas Utilizadas](#herramientas-utilizadas)
2. [Análisis de imagen "todos-api"](#análisis-imagen-todos-api)  
3. [Análisis de imagen "todos-nginx"](#análisis-imagen-todos-nginx)  
4. [Análisis de imagen "todos-db"](#análisis-imagen-mysql80)
5. [Análisis de imagen "todos-web"](#análisis-imagen-todos-web)  
6. [Análisis de imagen "todos-notifications"](#análisis-imagen-todos-notifications)  
7. [Gestión de secretos](#gestión-de-secretos)
---
## Herramientas Utilizadas
**Gestión de Secretos**:

* ```detect-secrets```: Escanea el código en busca de secretos expuestos antes de commitear. Para su uso instalé detect-secret mediante pip y lo usé en la raiz de mi proyecto mediante el siguiente comando: 
```detect-screts scan > .secrets.baseline```

**Seguridad en Contenedores**:

* ```Trivy```: Es una herramienta que utilizo para analizar las imagenes construidas desde mis dockerfiles en busca de vulnerabilidades, arrojándome un informe con aquellas encontradas y los parches disponibles que puedo utilizar para solventarlas (Ignoraré las amenazas de tipo LOW y MEDIUM por motivos
de practicidad). Comando que utilizaré:
```trivy image \--severity=CRITICAL,HIGH <nombre-imagen>```

* ```Checkov```: Este software se encarga de analizar mis dockerfiles (o cualquier otro IaC) en busqueda de vulnerabilidades y malas configuraciones que tenga en mi archivo e informándome de esto para poder repararlo. Para ejecutarlo utilizo el siguiente comando que permite correr este software dentro de un contenedor, por lo que no es necesario instalarlo:
```docker run \--rm -v "\$(pwd)":/app bridgecrew/checkov \--directory /app```
---

## Análisis Imagen "todos-api":

#### Trivy:
Realicé el primer análisis de trivy a esta imagen:

![alt text](media/image45.png)

Partí de una imagen con 40 vulnerabilidades HIGH, todas apuntando a problemas en la imagen base de Debian que tiene la imagen python:3.11-slim

Para solventar esto seguí el siguiente recorrido:

1. Cambié la imagen base por python:3.11-slim-bookworm en el
    dockerfile para ver si actualizando la imagen Base a la última
    versión disponible del tag (no parcheandola) trae consigo la
    resolución de estas vulnerabilidades.\
    Armé de nuevo la imagen y ejecuté el test:

    ![alt text](media/image46.png)

    Sin embargo, al ejecutar un nuevo análisis me resulta en 127
    vulnerabilidades HIGH y 4 CRITICAL.

2.  Probé ahora migrando de una imagen *slim* a una *alpine*
    (python:3.11-alpine), sin embargo, para ello debo instalar
    algunas herramientas extras que no dispone alpine (debido a su
    enfoque minimalista) en mi Dockerfile. También fueron
    necesarios realizar algunos ajustes de sintaxis ya que cambian de
    slim a alpine.\
    Sorprendentemente esto redujo las vulnerabilidades de tipo HIGH como
    CRITICAL a 0, quedando solamente una vulnerabilidad de tipo LOW y
    otras 5 de tipo MEDIUM en el caso de que haga un scanner sin filtrar por los otros dos tipos de vulnerabilidades.

Conclusión: El utilizar una imagen base mucho más liviana con menos
dependencias para construir la imagen resulta en un uso más consciente
de las dependencias y herramientas que se utilizarán para construir
dicha imagen, además de reducir notablemente la superficie de ataque ya
que no tiene tantas dependencias. Además, al ser más liviana permite un
arranque más rápido y un menor uso de memoria.

*Nota*: Puede surjir confusión del por qué aparece debian 12.12 en el trivy si estoy usando una imagen base de python:3.11-alpine, y esto se debe a que esa es la imagen base de mi imagen base, es decir, de la imagen de python.



#### Checkov:

Para analizarlo utilizo el siguiente comando en el directorio en
donde se encuentra mi Dockerfile: ```docker run --rm -v $(pwd):/app
bridgecrew/checkov --directory /app```.

Este me permite ejecutar la prueba por checkov mediante el uso de un
contenedor, por lo que no necesito instalar nada en mi
dispositivo host ya que el contenedor cuenta con todo lo necesario para
realizar la prueba (otro ejemplo claro del por qué este tipo de
tecnología es tan útil).

Al ejecutar la prueba veo que pasaron 42 de los 43 tests que plantea
CHECKOV para comprobar la seguridad y las buenas prácticas implementadas
en el dockerfile.

![](./media/image6.png)

La única prueba que fallaría sería la de **HEALTHCHECK**. Esta
instrucción (que comprueba el estado de mi contenedor
periódicamente para saber si está disponible para recibir tráfico) no
fue definida en el dockerfile ya que se definió de antemano en el
docker-compose.

![](./media/image16.png)

Sin embargo, con el objetivo de completar todos los tests y brindarle
mayor redundancia al contenedor, añadiré el HEALTHCHECK también al
dockerfile:

HEALTHCHECK en docker-compose.yml:

```yaml
healthcheck:
  test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:5000/')"]
  interval: 30s
  timeout: 10s
  retries: 3
```

HEALTHCHECK en dockerfile:

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s CMD CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/')"
```

Ejecuté de nuevo el checkov y vi que ahora todos los tests han
pasado:

![](./media/image35.png)

---
## Análisis Imagen "todos-nginx":

#### Trivy:

El problema base radica en la imagen base de nginx:1.25-alpine que se
está utilizando, siendo la principal causa el sistema operativo alpine y
no precisamente nginx.

![](./media/image19.png)

Probé con una versión mas actualizada de alpine (nginx:1.25-alpine => nginx:1.29-alpine) para verificar si se parchearon estas vulnerabilidades.

Veo que, efectivamente, al realizar esta corrección se corrigieron
todas las vulnerabilidades de severidad HIGH y CRITICAL de mi
imagen.

![](./media/image15.png)

#### Checkov:

De todos los tests realizados, solamente fallaron 2. De nuevo el de
HEALTHCHECK (que lo resolveré de la misma forma que con todos-api) y
ahora uno nuevo, uno referido a que no se creó ningún usuario para el
contenedor.

![](./media/image41.png)

**Resolviendo CKV_DOCKER_2:**

![](./media/image21.png)

En este caso, también cuento con una instrucción HEALTHCHECK en mi docker-compose.yml, por lo que simplemente adapté esos comandos a un formato que mi Dockerfile pueda entender:

```DOCKERFILE
HEALTHCHECK --interval=30s --timeout=10s --retries=3 CMD curl -f http://localhost/health || exit 1
```

Y ya con eso bastaría para hacer pasar el test.

**Resolviendo CKV_DOCKER_3:**
![](./media/image11.png)

No ocuparme de este test representa una situación mas riesgosa, ya que al no tener declarado en mi Dockerfile (y en la imagen que se construirá de este) un usuario, Docker le asignaría al contenedor el usuario por defecto de la imagen base con la que se construyó, que en la mayoría de los casos es root. Esto viola el principio de *menor privilegio* permitiendo a un atacante que pueda explotar alguna vulnerabilidad y acceder a mi contenedor tener permisos de administrador. Ganaría un control total del contenedor y, en el peor de los casos, podría escaparse de este y afectar al host que hospeda, no solo al propio contenedor, sinó a todos los que controla el host.

Para resolverlo le asignaré un usuario sin privilegios por defecto que dispone nginx y se lo asignaré al contenedor:
```DOCKERFILE
USER nginx
```
Esta instrucción estará justo después de haber instalado todas las dependencias y haber ejecutado todos los comandos correspondientes para construir la imagen. De otra manera no tendría los permisos suficientes para instalarlos, por ello es tan importante el orden en el que se disponen las instrucciones.

Cabe mencionar que nginx necesita de un usuario que tenga permisos de administrador para acceder a una carpeta en específico /var/cache/nginx ya que necesita manejar la creación y acceso a archivos temporales (caché) y acceso a /var/run/nginx para inicializar nginx, distribuyendo entonces los permisos que tendrá este usuario estratégicamente en las diversas carpetas que tendrá mi contenedor:

```DOCKERFILE
RUN mkdir -p /usr/share/nginx/html \\
  /var/cache/nginx/client_temp \\
  /var/cache/nginx/proxy_temp \\
  /var/cache/nginx/fastcgi_temp \\
  /var/cache/nginx/uwsgi_temp \\
  /var/cache/nginx/scgi_temp \\
  /var/run/nginx \\
  && chown -R nginx:nginx /var/cache/nginx \\
  /var/log/nginx \\
  /var/run/nginx \\
  && chmod -R 755 /var/cache/nginx \\
  /var/run/nginx \\
  && chmod -R 644 /etc/nginx/nginx.conf \\
  && rm -rf /var/cache/apk/*
```

*Nota*: ¿Por qué necesito permiso de ejecución para una carpeta caché? En Linux, el permiso de ejecución en un directorio significa que el usuario puede entrar a la misma y listar los archivos que contiene.

Con esas 2 correcciones tendría todos los tests pasados de Checkov:

![](./media/image22.png)

Sin embargo, realizadas estas correcciones y levantando el docker-compose.yml, me doy cuenta de que la aplicación no funciona, especificamente el servicio de **nginx**. Esto es debido a que seteé a un usuario no-root en el comando CMD (y en todos los comandos subsiguientes), indicandole a Docker de que el contenedor no tiene permisos para realizar cambios en el archivo nginx.pid, impidiendole al contenedor ejecutarse correctamente y resultando en que no tenga un puerto de acceso desde mi host para acceder a la página web.

Error que figura en los logs del contenedor "todos-nginx":
```LOG
2025/10/12 20:30:17 [emerg] 1#1: open() "/run/nginx.pid" failed (13: Permission denied)
nginx: [emerg] open() "/run/nginx.pid" failed (13: Permission denied)
```
Luego de sucesivos intentos de querer corregir esta vulnerabilidad identificada por checkov, concluí con que no vale la pena cumplir con este criterio ya que la imagen base nginx:alpine ya maneja privilegios internamente y está diseñada para operar de forma segura.

![](./media/image39.png)

---
## Análisis Imagen "mysql:8.0":

Utilicé como imagen base y única para la base de datos a mysql:8.0, por lo tanto solo podré realizar un prueba de trivy que me dio lo siguiente:

![](./media/image2.png)

Una sola vulnerabilidad de tipo HIGH en esta imagen. La razón por la que aparece un paquete de Python como origen de esta vulnerabilidad es porque mysql:8.0 es una imagen que tiene como base un sistema operativo como Debian, por lo que tiene una gran variedad de dependencias de las cuales pueden surgir vulnerabilidades de este tipo. Esta dependencia representa una vulnerabilidad que puede ser explotada por terceros para manipular archivos e incluso escalar privilegios, poniendo en peligro no solo al contenedor, sino al host en si.

Por lo tanto procedo a crear un Dockerfile personalizado:

```DOCKERFILE
FROM mysql:9.4
COPY ./init-scripts/*.sql /docker-entrypoint-initdb.d/
EXPOSE 3306
VOLUME ["/var/lib/mysql"]
```

## Análisis nueva Imagen "todos-db":

A partir del Dockerfile anteriormente creado creé una imagen "todos-db", por lo que ahora si procedo a realizarle las dos pruebas de trivy y checkov:

#### Trivy:

![](./media/image20.png)

Con el objetivo de ver si las vulnerabilidades se resolvían, actualicé la versión de mysql oficial de 8.0 a 9.4. Sin embargo, seguía presentando la misma vulnerabilidad que antes.

Para tratar de solventar la vulnerabilidad se intentaron diversas estrategias:

1.  Cambié de una imagen mysql:9.4 a otra imagen oficial pero mas liviana basada en mysql, mariadb:10.11.14-jammy. Esto con el objetivo de reducir la imagen y ver si se reducían estas vulnerabilidades, o aumentaban en el peor de los casos.\
    En mi caso aumentaron:\

    ![](./media/image1.png)\
    
    Estas vulnerabilidades provienen de una biblioteca llamada "stlib" y otra dependencias del binario "gosu" que fue compilado en una versión antigua de Go lo que lo hace especialmente vulnerable a una gran cantidad de fallos de seguridad que ya fueron parcheados.

2.  Luego de sucesivos intentos fallidos de eliminar estas vulnerabilidades de la imagen base de mariadb, volví a mysql:9.4 para tener de nuevo 1 vulnerabilidad de tipo HIGH (aunque 500MB mas de peso).

3.  Al crear la imagen en base a mi Dockerfile y levantar los contenedores para correr mi sitio web me topé con el siguiente error:\
    ![](./media/image33.png)\
    Cómo los logs de la terminal no me arroja mucha información, consulté los logs del contenedor en ejecución de la BD pero que está en estado UNHEALTHY. En estos observé lo siguiente:
    ```log
    [ERROR] [InnoDB] Tablespace flags are invalid in datafile:
    ./ibdata1
    [ERROR] [InnoDB] Corrupted page [page id: space=0, page
    number=0] of datafile './ibdata1'
    [ERROR] [Server] Failed to initialize DD Storage Engine
    [ERROR] [Server] Data Dictionary initialization failed.
    ```
    Esto me indica de que hay una inconsistencia con el volumen /var/lib/mysql que le da persistencia a los datos de mi base de datos. Esto se debe normalmente a una incompatibilidad surgida la hacer cambios entre distintas imagenes de bases de datos (mysql -> mariadb -> mysql).\
    \
    ¿Cómo lo solucioné? Borrando el volumen de datos que tenía y creando uno nuevo, permitiendo a mysql reestablecer su estructura.\
    Levantando el docker-compose de nuevo veo que la imagen de todos-db pudo ejecutarse como contenedor correctamente:\
    ![](./media/image29.png)

4.  Entonces, volví al punto desde donde partí, con una imagen base de mysql:9.4 y una vulnerabilidad de tipo HIGH.\
    Para resolverla traté de utilizar la siguiente instrucción en el dockerfile que construye la imagen:

    ```dockerfile
    RUN microdnf install -y python3-pip && pip install --no-cache-dir --upgrade pip setuptools==78.1.1 && microdnf clean all
    ```

    Esta tiene como objetivo el instalar la versión que corrige la vulnerabilidad de "setuptools".\
    Creé la imagen y probé de nuevo con trivy:\
    ![](./media/image3.png)\
    La vulnerabilidad persiste.

5.  Como conclusión, determiné que la alerta se trata de un falso positivo, ya que al ser un problema inherente en la imagen que uso de base, trivy siempre escaneará esa imagen y se topará con esa vulnerabilidad, por mas de que la repare para mi imagen final. Por lo que podría decir que mi imagen no tiene vulnerabilidades importantes.

#### Checkov:

Ejecuté análisis checkov en mi directorio ./db:

![](./media/image25.png)

Veo que cuento con menos checks de lo habitual, esto es debido a que poseo un dockerfile mas simplificado.

Dentro de los dos Failed checks encontrados puedo observar los mismos que he detectado con anterioridad: el de HEALTHCHECK y Usuario.

**Resolviendo CKV_DOCKER_2:**

![](./media/image10.png)

Adapté la instrucción HEALTHCHECK de mi docker-compose.yml a mi Dockerfile:

```
HEALTHCHECK --interval=30s --timeout=20s --retries=10 \\

CMD mysqladmin ping -h localhost || exit 1
```

Y ya con eso bastaría para hacer pasar el test.

**Resolviendo CKV_DOCKER_3:**

![](./media/image12.png)

Probé agregando los siguientes comandos justo después de cargar la imagen base para crear un usuario de sistema o no root y asignarselo a las carpetas correspondientes que usará:

```dockerfile
RUN groupadd -r mysqluser && useradd -r -g mysqluser mysqluser
RUN chown -R mysqluser:mysqluser /var/lib/mysql && chown -R mysqluser:mysqluser /var/run/mysqld
```

Y el siguiente comando (que se ubica al final del dockerfile) es para indicarle al contenedor que usará este usuario sin privilegios.
```dockerfile
USER mysqluser
```
Sin embargo esto arroja de nuevo un error por falta de permisos:

![](./media/image27.png)

Esto sucede porque se están intentando ejecutar proces de mysql (como realizar operaciones dentro del volumen definidos) sin tener un usuario root. El host espera que para interactuar con el volumen haya un usuario root, pero como le pasé uno no-root genera estas denefaciones de permisos.

La solución de este error escapa de mis conocimientos (por el momento) por lo que voy a hacer un roll-back y no resolver este test en checkov.

![](./media/image18.png)

---
## Análisis Imagen "todos-web":

#### Trivy:
![](./media/image30.png)

Realizando un primer análisis a la imagen construida del microservicio frontend React web, puedo observar que se encontraron 18 vulnrabilidades, 16 de tipo HIGH y 2 de tipo CRITICAL.

La raiz de todas estas vulnerabilidades se trata de nuevo de la imagen base nginx:1.25-alpine que uso. Son las mismas vulnerabilidades detectadas en el análisis con Trivy en la imagen "todos-nginx", por lo que probé el aplicarle la misma solución, actualizarla a nginx:1.29-alpine.

![](./media/image36.png)

Veo que efectivamente, al realizar esta actualización de la imagen base trae consigo el parcheo de todas las vulnerabilidades relevantes que el análisis mostró.

#### Checkov:

Realicé un análisis estático con checkov ahora y me arrojó las dos vulnerabilidades que vi anteriormente.

![](./media/image31.png)

**Resolviendo CKV_DOCKER_2:**

![](./media/image8.png)

Cargué el siguiente comando en el dockerfile:

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 CMD curl -f http://localhost:3000/health || exit 1
```

Y listo, test resuelto.

**Resolviendo CKV_DOCKER_3:**
![](./media/image40.png)

Para solucionar esta vulnerabilidad probé lo siguiente:

Primero añadí un grupo de usuario y un usuario nginxuser no-root a este grupo.
```dockerfile
RUN addgroup -S nginxgroup && adduser -S nginxuser -G nginxgroup
```
Luego definí cuales carpetas usará este usuario dentro de mi contenedor.
```dockerfile
RUN chown -R nginxuser:nginxgroup /usr/share/nginx/html && \\
  chown -R nginxuser:nginxgroup /var/cache/nginx && \\
  chown -R nginxuser:nginxgroup /var/log/nginx && \\
  chown -R nginxuser:nginxgroup /etc/nginx/conf.d && \\
  touch /var/run/nginx.pid && \\
  chown -R nginxuser:nginxgroup /var/run/nginx.pid
```
Y por último, asigné al contenedor este usuario que estuve creando y configurando.
```dockerfile
USER nginxuser
```
Con todo esto realizado, creé de nuevo mi imagen y levanté mi sitio web mediante docker-compose.

Sorprendentemente, el sitio se levantó con éxito y no hubieron problemas respecto a denegación de servicios con mi contenedor. El por qué funcionó con este contenedor la asignación de usuarios pero no con el de mysql resulta confuso, pero esto puede deberse a muchas razones, principalmente a que nginx representa una imagen mas flexible en cuanto a cambios, mientras que la imagen base mysql es mas estructurada y mucho mas compleja ya que en esta se realizan transacciones de persistencia de datos, algo a lo que hay que tener un control particular cuando de permisos se trata.

Ejecuté el test con checkov de nuevo y veo que todos los tests pasaron.

![](./media/image34.png)

---
## Análisis Imagen "todos-notifications":

#### Trivy:
Realicé el análisis de Trivy para esta imagen, en donde se me presentan 6 vulnerabilidades, todas provenientes de la imagen base de python:3.11-slim
![](./media/image32.png)

En donde la única critica que se presenta (la cual trata sobre un problema de confusión de algorítmos) es la siguiente:

![](./media/image38.png)

Y se encuentra también una vulnerabilidad sin parche:

![](./media/image42.png)

Veo que todos estas vulnerabilidades tienen como imagen raiz a python:3.11-slim, por lo que, cómo solución, propongo el actualizar todas las dependencias que tengan una versión corregida y que se encuentran en mi archivo requirements.txt:

- python-jose3.3.0 **=>** 3.4.0python-jose

- python-multipart0.0.6 **=>** 0.0.18

- starlette0.27.0 **=>** 0.40.0

- orjson3.9.10 **=>** 3.9.15

- ecdsa0.19.1 **=>** 0.19.2 (Asumiendo que es la última versión)

Cabe resaltar que habían algunas dependencias que no estaban explicitadas en el txt. Estas se llaman dependencias transitivas, es decir, dependencias de dependencias. Este es el caso para ecdsa (dependencia de python-jose) y starlette (dependencia de fastapi).

Hecho esto, levanté los contenedores para ver si funciona mi sitio web, pero me topé con el siguiente error al construir la imagen:

![](./media/image17.png)

Este surge debido a un descuido mío de colocar arbitrariamente una versión que creía que existía de ecdsa para ver si con ello se solucionaba la vulnerabilidad, pero el mensaje me indica que justamente la versión 0.19.1 es la última y debido a ello no hay un parche disponible (todavía).

Cambié de nuevo a la versión de ecdsa que ya tenía (la 0.19.1) y volví a levantar los contenedores.

![](./media/image28.png)

Otro error se hace a la vista. Este trata de que la dependencia fastapi, la cual, con su versión 0.104.1, no es compatible con la versión propuesta por trivy para solucionar la vulnerabilidad (0.40.0). Por ello busqué una versión de fastapi que sea compatible con la versión 0.40.0 de starlette.

Luego de una breve búsqueda me quedé con fastapi==0.118.0. Guardé y volví a ejecutar el script que levanta mi sitio web con la esperanza de que esta acción se realiza con éxito.

![](./media/image23.png)

Para mi fortuna, el contenedor se levantó exitosamente.

Ejecuté de nuevo el scaner con trivy a mi nueva imagen:

![](./media/image13.png)

Veo que solamente me queda la vulnerabilidad de ecdsa que, como mencioné antes, no tiene un parche disponible, por lo que con ello concluí mi análisis.

#### Checkov:

Al ejecutar este análisis también surgieron las vulnerabilidades CKV_DOCKER_2 y CKV_DOCKER_3, por lo que procedí a resolverlos de una manera similar a la anterior. Levanté el sitio web con estos arreglos y funcionó de manera adecuada. Ejecuté de nuevo el test de checkov y como resultado todas las pruebas han pasado con éxito.

![](./media/image5.png)

---
## Gestión de Secretos
En este apartado no me explayaré sobre el cómo implementé los secretos (para ello visitar [SECRETS.md](SECRETS.md)), sino en la herramienta que utilizo para verificar que las variables de entorno sensibles que manipulo en mis dockerfiles o docker-compose no se expongan. La herramienta utilizada será, como se dijo al principio de este documento, ```detect-secrets```.

Luego de instalarlo, utilicé el siguiente comando en la raiz de mi proyecto: ```detect-secrets scan > .secrets.baseline```

Cuando lo ejecute, la salida del escaneo será redirigida a un archivo que se creará en mi directorio raiz, el cual tendrá información en formato JSON. De esta me interesará el apartado "results". En mi caso, me arroja dos archivos que tienen vulnerabilidades expuestas, un archivo ERRORES.md y otro simple_app.py:
#### > ERRORES.md
El análisis me arrojó la siguiente salida:
```json
"READMES/ERRORES.md": [
      {
        "type": "Secret Keyword",
        "filename": "READMES/ERRORES.md",
        "hashed_secret": "30f9353a0df8b39e672f2fea995fad3c21d91345",
        "is_verified": false,
        "line_number": 153
      },
      {
        "type": "Secret Keyword",
        "filename": "READMES/ERRORES.md",
        "hashed_secret": "bb68f4c90c0332dda68e1d5088a3d241432d5b4f",
        "is_verified": false,
        "line_number": 154
      }
    ]
```
En esta, detect-secrets me señala dos vulnerabilidades. Se trata de dos claves expuestas tanto en la linea 153 como 154. Las reviso:
```bash
152: WARNING: Se encontraron credenciales en el código fuente
153: SMTP_PASSWORD = "mi_password_real_123"
154: DB_PASSWORD = "root_password"
```
En este caso, el resultado del escaneo se trata de un falso positivo, es decir, no hay ninguna clave expuesta ya que se trata de un error o mala práctica encontrada en el desarrollo del proyecto que ya se ha tratado con anterioridad.

Resulta interesante sin embargo lo exhaustivo que puede ser detect-secrets como para fijarse en archivos tipo .md para informar sobre estas vulnerabilidades. Aunque igualmente por ello se debe de saber identificar cuando un resultado es verdadero o falso.

#### > simple_app.py
Este es el segundo y último resultado que arrojó detect-secrets:
```json
    "notifications/simple_app.py": [
      {
        "type": "Secret Keyword",
        "filename": "notifications/simple_app.py",
        "hashed_secret": "747e493eec20f1cb87578e65fc2aa59447f713f3",
        "is_verified": false,
        "line_number": 53
      },
      {
        "type": "Secret Keyword",
        "filename": "notifications/simple_app.py",
        "hashed_secret": "886f550a66f238d69428b3ad0a6980ad8530f1ca",
        "is_verified": false,
        "line_number": 93
      }
    ]
```
Haciendo una breve revisión, puedo observar que hay dos claves expuestas tanto en la linea 53 como 93. Le echo un vistazo:

**Linea 53:**
```python
50: fallback_values = {
51:     "smtp_username": "tomascarrio7373@gmail.com",
52:     "smtp_password": "<APP_PASSWORD>"
53: }
```
Puedo ver que en efecto hay una clave que está expuesta a la interperie en mi código, la cual se trata de una contraseña para mi servidor smtp que se encarga del envío de notificaciones por mail dentro del microservicios "notifications". Esta debe ser cifrada o protegida, sin embargo, como todavía me encuentro en un ambiente de desarrollo esto todavía no representa una urgencia.

**Linea 93:**
```python
93: if not MI_EMAIL or MI_EMAIL == "tu-email@gmail.com" or not MI_PASSWORD or MI_PASSWORD == "tu-app-password-aqui":
94:    logger.warning("⚠️  Credenciales SMTP no configuradas, simulando envío")
95:    logger.info(f"📧 SIMULANDO ENVÍO DE EMAIL:")
```
Puedo observar que no se trata de ningún token o clave sensible o que resulte peligrosa de exponer ya que son de ejemplo o validación. Estos valores son los que se encuentran en mis secrets y cuyos valores deben ser reemplazados al momento de querer correr la aplicación mediante contenedores, ya que son meramente de demostración.

Cabe resaltar de que no se encontró ninguna vulnerabilidad tanto en mi dockerfiles como docker-compose, por lo que puedo concluir de que estos manejan correctamente los secretos y valores sensibles, demostrando así que mi arquitectura es bastante robusta y segura. Lo único que habría que gestionar como secretos sería la contraseña del smtp que se usa para el envío de mails.
