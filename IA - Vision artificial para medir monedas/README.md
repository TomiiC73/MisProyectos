<div align="center">

# 🪙 Inspección Metrológica de Monedas con Visión Artificial

**Contar y medir monedas en una foto con un pipeline clásico de procesamiento de imágenes**

Trabajo Práctico Integrador de **Visión Artificial y Lenguaje Natural** · Licenciatura en Inteligencia Artificial · UTN FRC

<img src="../assets/badges/fiji-2b6cb0.svg" alt="Fiji"/>
<img src="../assets/badges/imagej-00508f.svg" alt="ImageJ"/>

</div>

## 📖 De qué trata

A partir de una foto de **12 monedas sobre un paño rojo** (1200 × 1600 px), con iluminación despareja y monedas que se tocan, se diseñó un pipeline de visión artificial clásica que **detecta, separa, cuenta y mide** cada moneda. Todo se hizo en **Fiji (ImageJ)**, sin código: el valor está en el diagnóstico de la imagen y en justificar cada parámetro comparándolo con las alternativas.

**Resultado: 12 de 12 monedas detectadas, sin falsos positivos ni negativos (precisión y exhaustividad 1,00).**

<div align="center">
<img src="img/00_original.jpeg" alt="Imagen original" width="260"/>
</div>

## 🔬 Diagnóstico de la imagen

- **Histograma bimodal**: un pico angosto en el nivel 82 (paño) y un lóbulo ancho entre 160 y 240 (metal). Las monedas ocupan solo el ~9 % del cuadro.
- **Iluminación heterogénea**: el fondo varía ~29 niveles entre esquinas, con una sombra marcada abajo a la izquierda, justo donde está la moneda 11.
- **Ruido gaussiano** (σ ≈ 9,3, sin sal y pimienta) sumado a la textura del tejido, con granos de 3 a 6 px.

<div align="center">
<img src="img/01_histograma_global.png" alt="Histograma global" width="360"/>
<img src="img/02_histograma_ruido.png" alt="Histograma del ruido de fondo" width="380"/>
</div>

## ⚙️ Pipeline

<div align="center">
<img src="img/03_pipeline.png" alt="Diagrama del pipeline en Fiji"/>
</div>

| Etapa | Operación en Fiji | Por qué |
|---|---|---|
| **Filtro** | Gaussian Blur σ = 3 px | El ruido es gaussiano: la mediana dejó 45 fragmentos contra 13 con Gauss |
| **Realce** | CLAHE (bloque 255, pendiente 2) | Corrige la sombra por regiones; sin CLAHE se pierde la moneda 11 |
| **Umbral** | Otsu, T = 135 | Cae justo en el valle del histograma y es reproducible |
| **Morfología** | Cierre ×5 · Relleno · Apertura ×3 | Sella relieves, rellena interiores y limpia el fondo |
| **Separación** | Watershed sobre mapa de distancia | Separa los 4 pares de monedas que se tocan |
| **Rectificación** | Envolvente convexa si solidez < 0,95 | Corrige la única moneda con una muesca (objeto 11) |
| **Medición** | Analyze Particles (área ≥ 3000 px², circularidad 0,70–1) | Conteo, área, perímetro y circularidad por moneda |

<div align="center">
<img src="img/04_etapas_pipeline.jpg" alt="Etapas del pipeline aplicadas a la imagen"/>
</div>

## 📊 Comparación de alternativas

Cada etapa se probó contra otras opciones con el resto del pipeline fijo:

| Variante | Umbral | Monedas válidas | Observación |
|---|---|---|---|
| **Pipeline final** (Gauss + CLAHE + Otsu + Watershed) | 135 | **12** | Conteo correcto |
| Mediana en lugar de Gauss | 135 | 12 | Más ruido binario (45 fragmentos) |
| Sin CLAHE | 127 | 11 | Pierde la moneda en sombra |
| Ecualización global | 113 | 4 | 3 monedas y 1 falso positivo |
| Umbral manual bajo | 110 | 12 | El fondo invade (192 fragmentos) |
| Umbral manual alto | 160 | 10 | Pierde la bimetálica y la de la sombra |
| Sin Watershed | 135 | 5 | Los pares quedan fusionados |

## 📏 Resultados

| Indicador | Valor |
|---|---|
| Monedas detectadas | **12 / 12** |
| Precisión · Exhaustividad | 1,00 · 1,00 |
| Pares en contacto separados | 4 de 4 |
| Área media | 14.455 px² (de 10.204 a 19.261) |
| Circularidad media | 0,893 |
| Ocupación del cuadro | 9,03 % |

Las áreas forman **tres grupos** que corresponden a tamaños de moneda distintos: calibrando la escala se podrían clasificar por denominación.

<div align="center">
<img src="img/05_config_fiji.png" alt="Configuración de Threshold, Binary Options, Set Measurements y Analyze Particles en Fiji"/>
</div>

## 💡 Mejoras propuestas

- Corregir la iluminación con **Subtract Background** antes de CLAHE.
- Usar el **canal de saturación** en lugar del promedio RGB: el paño es rojo saturado y el metal es gris.
- Automatizar la rectificación con **Fit Circle** para procesar lotes sin intervención manual.
- **Calibrar la escala** con una moneda de diámetro conocido para medir en mm² y clasificar denominaciones.

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Procesamiento de imágenes** | Fiji (ImageJ): filtrado espacial, CLAHE, umbral de Otsu, morfología, Watershed |
| **Medición** | Analyze Particles, descriptores de forma (circularidad, solidez) |

## 📁 Estructura

```text
IA - Vision artificial para medir monedas/
├── informe/TP_Integrador_VA_Grupo_1.pdf   Informe completo con justificación y tablas
└── img/                                   Imagen original, histogramas, pipeline y capturas de Fiji
```

## 👥 Equipo

Trabajo realizado en grupo con **Julián Eduardo Bailey** y **Matías Nicolás Espósito**.

<div align="center">

[⬅️ Volver al portafolio](../README.md)

</div>
