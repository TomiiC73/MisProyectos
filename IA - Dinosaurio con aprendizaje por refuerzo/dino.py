"""Código de apoyo del TP "Dinosaurio con aprendizaje por refuerzo" (Aprendizaje Automático, UTN FRC).

Es el mismo código ya probado de Aprendizaje_Automatico_Dinosaurio_E2_E3.ipynb, ordenado en un módulo para que
el notebook Entrega3_Video.ipynb quede limpio y centrado en resultados, dificultades y conclusiones.

Contenido:
  1. Entorno (Entrega 2): constantes, DinoEnv, estados, dibujo de la grilla, regla a mano y evaluación.
  2. Agente Q-Learning (Entrega 3): AgenteQ, ciclo de entrenamiento y política.
  3. Mejoras para aprender toda la tabla Q, y la tabla Q perfecta (Q*) para medirlas.
  4. Gráficos y análisis que usa el notebook.
"""


# ====================================================================================================
# 1. ENTORNO (ENTREGA 2)
# ====================================================================================================

import random                      # generador de números al azar (obstáculos y agente al azar)
import numpy as np                 # arreglos numéricos (tabla Q, promedios)
import matplotlib.pyplot as plt    # gráficos
from matplotlib.patches import Rectangle  # para dibujar la grilla

# ---------- Recompensas (decisión de diseño de la Entrega 1) ----------
# paso:     se gana en cada paso que el dino sobrevive           -> premia seguir con vida
# esquivar: se gana además cuando un obstáculo pasa sin chocar   -> premia el logro principal
# choque:   se recibe al chocar y termina el episodio            -> castigo fuerte
RECOMPENSAS = {"paso": 1, "esquivar": 10, "choque": -100}

# ---------- Fin de episodio por éxito ----------
TOPE_OBSTACULOS = 30   # si esquiva 30 obstáculos cortamos el episodio (equivale a 120 pasos)

# ---------- Acciones posibles ----------
NADA, SALTAR = 0, 1
NOMBRE_ACCION = {NADA: "nada", SALTAR: "saltar"}

# ---------- Tipos de obstáculo ----------
CACTUS, PAJARO = 0, 1
NOMBRE_TIPO = {CACTUS: "cactus", PAJARO: "pájaro"}

# ---------- Geometría del dino ----------
# La "fase" resume en qué momento del salto está el dino. Cada fase tiene una altura:
#   fase 0 = en el suelo (altura 0)      fase 1 = subiendo (altura 1)
#   fase 2 = punto más alto (altura 2)   fase 3 = bajando (altura 1)
ALTURA_SEGUN_FASE = [0, 1, 2, 1]

# Alturas de la grilla que tapa cada obstáculo: el cactus solo el suelo, el pájaro las dos de arriba.
# Hay choque cuando el dino está en una de esas alturas justo cuando el obstáculo llega a su columna.
OCUPA = {CACTUS: {0}, PAJARO: {1, 2}}


class DinoEnv:
    # Entorno del dinosaurio. Sigue la interfaz de Gymnasium: reset() y step(accion).

    def __init__(self, recompensas=RECOMPENSAS, tope=TOPE_OBSTACULOS, semilla=None):
        self.r = recompensas                  # diccionario con las recompensas (ver sección 1)
        self.tope = tope                      # obstáculos a esquivar para terminar con éxito
        self.azar = random.Random(semilla)    # generador propio: con semilla fija, los resultados se repiten

    def reset(self):
        # Empieza un episodio nuevo: dino en el suelo y un obstáculo nuevo. Devuelve el estado inicial.
        self.fase = 0
        self.esquivados = 0
        self.nuevo_obstaculo()
        return self.estado()

    def nuevo_obstaculo(self):
        # Crea un obstáculo en la columna 4 (distancia 4) con tipo al azar, 50 % cactus y 50 % pájaro.
        self.distancia = 4
        self.tipo = self.azar.choice([CACTUS, PAJARO])

    def estado(self):
        # Lo que "ve" el agente antes de decidir.
        return (self.fase, self.distancia, self.tipo)

    def step(self, accion):
        # Ejecuta un paso del juego y devuelve (estado, recompensa, terminado, truncado, info).

        # 1) Movimiento del dino
        if self.fase == 0:
            if accion == SALTAR:
                self.fase = 1                 # estaba en el suelo y salta: empieza la subida
        else:
            self.fase = (self.fase + 1) % 4   # en el aire la acción no cambia nada; tras la fase 3 vuelve a 0 (suelo)

        # 2) El obstáculo se acerca una columna
        self.distancia -= 1
        if self.distancia > 0:
            # Todavía no llegó al dino: el paso transcurre sin eventos
            return self.estado(), self.r["paso"], False, False, {"evento": "nada"}

        # 3) El obstáculo llegó a la columna 0: chocan si están a la misma altura
        if ALTURA_SEGUN_FASE[self.fase] in OCUPA[self.tipo]:
            return self.estado(), self.r["choque"], True, False, {"evento": "choque"}

        # Lo esquivó: suma el logro, aparece el siguiente obstáculo y se revisa el tope
        self.esquivados += 1
        self.nuevo_obstaculo()
        truncado = self.esquivados >= self.tope
        recompensa = self.r["paso"] + self.r["esquivar"]
        return self.estado(), recompensa, False, truncado, {"evento": "esquivó"}

    def render(self):
        # Dibuja la grilla en texto. D = dino, C = cactus, P = pájaro, X = choque, . = vacío.
        letra = "C" if self.tipo == CACTUS else "P"
        for altura in (2, 1, 0):              # de arriba hacia abajo
            fila = ""
            for col in range(5):
                dino = col == 0 and altura == ALTURA_SEGUN_FASE[self.fase]
                obstaculo = col == self.distancia and altura in OCUPA[self.tipo]
                fila += "X " if dino and obstaculo else "D " if dino else letra + " " if obstaculo else ". "
            print(fila)
        print()


import os   # para armar las rutas de los archivos de imagen

CARPETA_SPRITES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sprites")   # carpeta con los PNG, junto a este archivo
NOMBRES_SPRITES = ["dino_corriendo", "dino_salto", "dino_choque", "cactus", "cactus_mediano", "cactus_chico", "pajaro"]

# Variantes visuales del cactus: (archivo, alto máximo en celdas). Son solo estéticas: todas ocupan la misma
# celda (altura 0) y se esquivan igual, así que no cambian las reglas ni lo que aprende el agente.
CACTUS_VARIANTES = [("cactus", 0.95), ("cactus_mediano", 0.95), ("cactus_chico", 0.71)]


def variante_cactus(n_obstaculo):
    # Elige la variante del cactus nº n_obstaculo de la partida. Usa su propio generador (no el del entorno),
    # así elegir un dibujo no altera los obstáculos ni los resultados; y el mismo n da siempre el mismo dibujo.
    return CACTUS_VARIANTES[random.Random(n_obstaculo).randrange(len(CACTUS_VARIANTES))]


def cargar_sprites(carpeta=CARPETA_SPRITES):
    # Lee los PNG. Devuelve un diccionario {nombre: imagen}; si un archivo falta, su valor es None
    # y dibujar_fotograma() usa rectángulos de colores en su lugar.
    sprites = {}
    for nombre in NOMBRES_SPRITES:
        try:
            sprites[nombre] = plt.imread(os.path.join(carpeta, nombre + ".png"))   # matriz RGBA con valores 0 a 1
        except FileNotFoundError:
            sprites[nombre] = None
    faltan = [n for n, img in sprites.items() if img is None]
    if faltan:
        print(f"Aviso: no se encontraron {faltan} en la carpeta '{carpeta}/'. Se dibujan rectángulos de colores.")
    else:
        print("Sprites cargados:", ", ".join(sprites))
    return sprites


SPRITES = cargar_sprites()


def poner_sprite(ax, img, cx, cy, ancho_max, alto_max, zorder=3):
    # Dibuja la imagen centrada en (cx, cy), escalada para entrar en ancho_max x alto_max sin deformarse.
    alto_px, ancho_px = img.shape[:2]
    escala = min(ancho_max / ancho_px, alto_max / alto_px)
    w, h = ancho_px * escala, alto_px * escala
    ax.imshow(img, extent=(cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2), zorder=zorder)


def dibujar_fotograma(ax, estado, choque=False, titulo="", n_obstaculo=0):
    # Dibuja un estado (fase, distancia, tipo) como grilla de 5 columnas x 3 alturas en el eje ax.
    # n_obstaculo: cuántos obstáculos esquivó ya el dino; sirve solo para elegir la variante visual del cactus.
    fase, distancia, tipo = estado

    # Las 15 celdas de la grilla
    for col in range(5):
        for altura in range(3):
            ax.add_patch(Rectangle((col - 0.5, altura - 0.5), 1, 1, fill=False, edgecolor="lightgray", zorder=1))

    # Obstáculo: cuadro semitransparente en las celdas que ocupa (zona de choque) + su imagen
    color_obs = "tab:green" if tipo == CACTUS else "tab:orange"
    for altura in OCUPA[tipo]:
        ax.add_patch(Rectangle((distancia - 0.5, altura - 0.5), 1, 1, color=color_obs, alpha=0.18, zorder=2))
    if tipo == CACTUS:
        nombre_cactus, alto_cactus = variante_cactus(n_obstaculo)
        img_obs = SPRITES.get(nombre_cactus) if SPRITES.get(nombre_cactus) is not None else SPRITES["cactus"]
    else:
        img_obs = SPRITES["pajaro"]
    if img_obs is not None:
        if tipo == CACTUS:
            poner_sprite(ax, img_obs, distancia, -0.5 + alto_cactus / 2, 0.9, alto_cactus)   # apoyado en el piso de la celda
        else:
            poner_sprite(ax, img_obs, distancia, 1.5, 0.95, 1.6)        # centrado entre las alturas 1 y 2
    else:                                                               # respaldo sin imagen
        for altura in OCUPA[tipo]:
            ax.add_patch(Rectangle((distancia - 0.4, altura - 0.4), 0.8, 0.8, color=color_obs, zorder=3))

    # Dino: siempre en la columna 0, a la altura que marca su fase.
    # Imagen según la situación: choque, en el suelo (corriendo) o en el aire (salto).
    altura_dino = ALTURA_SEGUN_FASE[fase]
    nombre_dino = "dino_choque" if choque else ("dino_corriendo" if fase == 0 else "dino_salto")
    img_dino = SPRITES[nombre_dino]
    if img_dino is not None:
        poner_sprite(ax, img_dino, 0, altura_dino, 0.95, 0.95, zorder=4)
    else:                                                               # respaldo sin imagen
        ax.add_patch(Rectangle((-0.4, altura_dino - 0.4), 0.8, 0.8,
                               color="tab:red" if choque else "tab:blue", zorder=4))

    # Ejes (se fijan al final porque imshow cambia los límites)
    ax.set_xlim(-0.5, 4.5); ax.set_ylim(-0.5, 2.5); ax.set_aspect("equal")
    ax.set_xticks(range(5)); ax.set_yticks(range(3))
    ax.set_xlabel("columna"); ax.set_ylabel("altura")
    ax.set_title(titulo, fontsize=9)


N_ESTADOS = 4 * 4 * 2   # fase (4) x distancia (4) x tipo (2)

def estado_a_indice(estado):
    # Convierte (fase, distancia, tipo) en un número de 0 a 31 (fila de la tabla Q).
    fase, distancia, tipo = estado
    return fase * 8 + (distancia - 1) * 2 + tipo

def indice_a_estado(i):
    # Operación inversa de estado_a_indice.
    return i // 8, (i % 8) // 2 + 1, i % 2


# Regla a mano: función estado -> acción. Sirve para probar el entorno y después como referencia (línea base).
def regla_a_mano(estado):
    fase, distancia, tipo = estado
    return SALTAR if (fase == 0 and tipo == CACTUS and distancia == 1) else NADA


def jugar_episodio(env, politica):
    # Juega un episodio completo con una política (función estado -> acción).
    # Devuelve: recompensa total, obstáculos esquivados, pasos jugados.
    estado, total, pasos, fin = env.reset(), 0, 0, False
    while not fin:
        estado, r, terminado, truncado, info = env.step(politica(estado))
        total, pasos, fin = total + r, pasos + 1, terminado or truncado
    return total, env.esquivados, pasos


def evaluar(politica, episodios=1000, semilla=42, recompensas=RECOMPENSAS):
    # Juega varios episodios y devuelve los promedios. La semilla fija permite comparar políticas
    # en las mismas condiciones y repetir los resultados.
    env = DinoEnv(recompensas, semilla=semilla)
    res = np.array([jugar_episodio(env, politica) for _ in range(episodios)])
    recompensa, esquivados, pasos = res[:, 0], res[:, 1], res[:, 2]
    return {"recompensa": recompensa.mean(),
            "esquivados": esquivados.mean(),
            "pasos": pasos.mean(),
            "tasa_tope": (esquivados == TOPE_OBSTACULOS).mean(),   # fracción de partidas perfectas
            "mejor": int(esquivados.max())}


def crear_politica_azar(semilla=7):
    # Agente al azar: salta o no con probabilidad 50 %. Cada llamada crea un generador nuevo, así el resultado es repetible.
    azar = random.Random(semilla)
    return lambda estado: azar.choice([NADA, SALTAR])


# ====================================================================================================
# 2. AGENTE Q-LEARNING (ENTREGA 3)
# ====================================================================================================

# Valores iniciales de los hiperparámetros (los de la Entrega 1)
HIPERPARAMETROS = {
    "alfa": 0.1,          # tasa de aprendizaje
    "gamma": 0.99,        # descuento: alto, porque el castigo de un mal salto llega unos pasos después
    "eps_ini": 1.0,       # al principio explora siempre
    "eps_min": 0.01,      # piso de exploración
    "decaimiento": 0.995, # epsilon se multiplica por esto al final de cada episodio
}
EPISODIOS = 3000          # episodios de entrenamiento


class AgenteQ:
    # Agente Q-Learning tabular.

    def __init__(self, alfa, gamma, eps_ini, eps_min, decaimiento, semilla=None):
        self.alfa, self.gamma = alfa, gamma
        self.eps, self.eps_min, self.decaimiento = eps_ini, eps_min, decaimiento
        self.Q = np.zeros((N_ESTADOS, 2))                  # tabla Q: 32 estados x 2 acciones, todo en cero
        self.visitas = np.zeros((N_ESTADOS, 2), dtype=int) # cuántas veces se actualizó cada celda
        self.azar = random.Random(semilla)                 # generador propio del agente

    def mejor_accion(self, estado):
        # Acción con mayor Q en este estado. Si empatan, elige una al azar.
        q = self.Q[estado_a_indice(estado)]
        if q[0] == q[1]:
            return self.azar.choice([NADA, SALTAR])
        return int(np.argmax(q))

    def elegir(self, estado):
        # Política ε-greedy usada durante el entrenamiento.
        # self.exploro guarda si la última acción fue al azar (lo usa la pantalla en vivo, dino_en_vivo.py).
        self.exploro = self.azar.random() < self.eps
        if self.exploro:
            return self.azar.choice([NADA, SALTAR])        # explora
        return self.mejor_accion(estado)                   # explota

    def aprender(self, estado, accion, r, estado_sig, terminado):
        # Regla de actualización de Q-Learning para una transición (s, a, r, s').
        s, s2 = estado_a_indice(estado), estado_a_indice(estado_sig)
        # Si chocó (terminado) no hay futuro: el objetivo es solo r. El truncado SÍ tiene futuro.
        objetivo = r if terminado else r + self.gamma * self.Q[s2].max()
        self.Q[s, accion] += self.alfa * (objetivo - self.Q[s, accion])
        self.visitas[s, accion] += 1

    def fin_episodio(self):
        # Baja epsilon un poco al terminar cada episodio, sin pasar del piso.
        self.eps = max(self.eps_min, self.eps * self.decaimiento)

    def politica(self, estado):
        # Política final: sin exploración, siempre la mejor acción según la tabla.
        return self.mejor_accion(estado)


def jugar_y_aprender(env, agente):
    # Juega UN episodio completo con exploración y va corrigiendo la tabla Q paso a paso.
    # Devuelve (recompensa total, pasos). Es el ciclo agente-entorno: decide, el entorno responde, aprende.
    estado, total, pasos, fin = env.reset(), 0, 0, False
    while not fin:
        accion = agente.elegir(estado)                                      # 1) decide
        estado_sig, r, terminado, truncado, info = env.step(accion)         # 2) el entorno responde
        agente.aprender(estado, accion, r, estado_sig, terminado)           # 3) corrige su tabla
        estado, total, pasos, fin = estado_sig, total + r, pasos + 1, terminado or truncado
    return total, pasos


def entrenar(recompensas=RECOMPENSAS, episodios=EPISODIOS, semilla=0, guardar_en=(), **hiper):
    # Entrena un agente nuevo. Devuelve (agente, historial).
    #   recompensas: función de recompensa del entorno (se cambia en el experimento de recompensas)
    #   guardar_en:  episodios en los que se guarda una copia de la tabla Q (para ver la evolución)
    #   **hiper:     hiperparámetros que se quieren cambiar respecto de HIPERPARAMETROS
    params = {**HIPERPARAMETROS, **hiper}
    env = DinoEnv(recompensas, semilla=semilla)
    agente = AgenteQ(semilla=semilla + 1000, **params)
    hist = {"recompensa": [], "esquivados": [], "pasos": [], "epsilon": []}
    agente.copias = {}                                     # {episodio: copia de Q en ese momento}

    for ep in range(episodios + 1):
        if ep in guardar_en:
            agente.copias[ep] = agente.Q.copy()
        if ep == episodios:
            break
        total, pasos = jugar_y_aprender(env, agente)                        # un episodio completo
        hist["recompensa"].append(total)                                    # lo anotado en este episodio
        hist["esquivados"].append(env.esquivados)
        hist["pasos"].append(pasos)
        hist["epsilon"].append(agente.eps)
        agente.fin_episodio()
    return agente, {k: np.array(v) for k, v in hist.items()}


def politica_desde_Q(Q):
    # Política greedy (sin exploración) a partir de una tabla Q guardada.
    # Con empate elige NADA, para que la partida sea siempre la misma (y la tabla vacía = "nunca salta").
    return lambda estado: int(np.argmax(Q[estado_a_indice(estado)]))


def grabar_episodio(politica, semilla, max_pasos=120, recompensas=RECOMPENSAS):
    # Juega un episodio y guarda todo lo necesario para dibujarlo.
    # Devuelve: lista de alturas del dino, lista de (paso, tipo, evento) cuando un obstáculo llega,
    #           lista de acciones, y lista de estados (para los fotogramas).
    env = DinoEnv(recompensas, semilla=semilla)
    estado, fin, paso = env.reset(), False, 0
    alturas, llegadas, acciones, estados = [], [], [], [estado]
    while not fin and paso < max_pasos:
        a = politica(estado)
        tipo_obstaculo = estado[2]                            # el tipo del obstáculo que se está enfrentando
        estado, r, terminado, truncado, info = env.step(a)
        alturas.append(ALTURA_SEGUN_FASE[env.fase])           # altura del dino después de moverse
        acciones.append(a)
        estados.append(estado)
        if info["evento"] != "nada":                          # el obstáculo llegó: esquivó o chocó
            llegadas.append((paso, tipo_obstaculo, info["evento"]))
        paso += 1
        fin = terminado or truncado
    return alturas, llegadas, acciones, estados


# ====================================================================================================
# 3. MEJORAS PARA APRENDER TODA LA TABLA Y TABLA Q PERFECTA (Q*)
# ====================================================================================================

# Valores de las mejoras (A1 a A5). Los usan la pantalla en vivo y el experimento de mejoras.
MEJORAS = {
    "q_inicial": 400.0,         # A1: un poco más que el valor real más alto (≈ 354): toda acción sin probar parece buena
    "inicio_variado": True,     # A2: el primer obstáculo de cada episodio aparece a distancia 1, 2, 3 o 4
    "bonus": 50.0,              # A3: c del bonus c / √(N + 1) que se suma al elegir
    "alfa_por_visitas": True,   # A4: α = max(0,1 ; 1/N): pasos grandes en las primeras visitas, después el α de siempre
    "eps_min": 0.05,            # A5: piso de ε más alto...
    "decaimiento": 0.998,       # A5: ...y ε baja más lento (×0,998 en lugar de ×0,995)
}


class DinoEnvInicioVariado(DinoEnv):
    # A2: el mismo entorno, pero el primer obstáculo de cada episodio aparece a una distancia al azar (1 a 4).
    def reset(self):
        super().reset()
        self.distancia = self.azar.randint(1, 4)
        return self.estado()


class AgenteQMejorado(AgenteQ):
    # Agente Q-Learning con las mejoras A1, A3 y A4 (A2 está en el entorno y A5 son solo hiperparámetros).
    # Con los valores por defecto se comporta exactamente igual que AgenteQ.

    def __init__(self, alfa, gamma, eps_ini, eps_min, decaimiento, semilla=None,
                 q_inicial=0.0, bonus=0.0, alfa_por_visitas=False):
        super().__init__(alfa, gamma, eps_ini, eps_min, decaimiento, semilla)
        self.Q[:] = q_inicial                       # A1: tabla optimista
        self.bonus = bonus                          # A3: peso del bonus por exploración
        self.alfa_por_visitas = alfa_por_visitas    # A4: α que baja con las visitas
        self.alfa_usado, self.objetivo = alfa, 0.0  # lo usado en la última corrección (lo muestra la pantalla en vivo)

    def elegir(self, estado):
        # ε-greedy, pero al explotar suma el bonus: las acciones poco probadas parecen mejores de lo que dice la tabla.
        self.exploro = self.azar.random() < self.eps
        if self.exploro:
            return self.azar.choice([NADA, SALTAR])                         # explora al azar
        s = estado_a_indice(estado)
        valores = self.Q[s] + self.bonus / np.sqrt(self.visitas[s] + 1)    # A3
        if valores[0] == valores[1]:
            return self.azar.choice([NADA, SALTAR])                         # empate: al azar
        return int(np.argmax(valores))

    def aprender(self, estado, accion, r, estado_sig, terminado):
        # La misma regla de Q-Learning; solo cambia el α que se usa (A4).
        s, s2 = estado_a_indice(estado), estado_a_indice(estado_sig)
        self.visitas[s, accion] += 1
        if self.alfa_por_visitas == "puro":                        # prueba: α = 1/N sin piso (no funciona bien)
            self.alfa_usado = 1 / self.visitas[s, accion]
        elif self.alfa_por_visitas:                                # A4: α = max(0,1 ; 1/N)
            self.alfa_usado = max(self.alfa, 1 / self.visitas[s, accion])
        else:
            self.alfa_usado = self.alfa
        self.objetivo = r if terminado else r + self.gamma * self.Q[s2].max()
        self.Q[s, accion] += self.alfa_usado * (self.objetivo - self.Q[s, accion])


def crear_entorno_y_agente(semilla, tope=TOPE_OBSTACULOS, inicio_variado=False, **opciones):
    # Arma el entorno y el agente con las mejoras pedidas. Sin opciones, es el agente base de la sección 8.
    entorno = (DinoEnvInicioVariado if inicio_variado else DinoEnv)(RECOMPENSAS, tope=tope, semilla=semilla)
    agente = AgenteQMejorado(semilla=semilla + 1000, **{**HIPERPARAMETROS, **opciones})
    return entorno, agente


# ---------- Tabla Q perfecta (Q*), solo para medir cuánto aprendió el agente ----------
def transiciones(estado, accion):
    # Lista de (probabilidad, recompensa, estado siguiente, terminado) para (estado, acción).
    # Usa el propio entorno: lo pone en ese estado y da un paso. El único azar es el tipo del obstáculo nuevo.
    env = DinoEnv(tope=10**9)
    env.reset()
    env.fase, env.distancia, env.tipo = estado
    estado_sig, r, terminado, truncado, info = env.step(accion)
    if info["evento"] == "esquivó":                      # aparece un obstáculo nuevo: 50 % cactus, 50 % pájaro
        return [(0.5, r, (estado_sig[0], estado_sig[1], t), False) for t in (CACTUS, PAJARO)]
    return [(1.0, r, estado_sig, terminado)]


def q_optima(gamma=HIPERPARAMETROS["gamma"]):
    # Iteración de valor: aplica la ecuación de Bellman a las 64 celdas hasta que la tabla deja de cambiar.
    modelo = {(s, a): transiciones(indice_a_estado(s), a) for s in range(N_ESTADOS) for a in (NADA, SALTAR)}
    Q = np.zeros((N_ESTADOS, 2))
    while True:
        nueva = np.zeros_like(Q)
        for (s, a), salidas in modelo.items():
            nueva[s, a] = sum(p * (r + (0 if fin else gamma * Q[estado_a_indice(s2)].max())) for p, r, s2, fin in salidas)
        if np.abs(nueva - Q).max() < 1e-6:
            return nueva
        Q = nueva


def celdas_bien_aprendidas(Q):
    # Cuántas de las 64 celdas están a menos del 5 % de su valor real (+1 de margen para los valores cercanos a 0).
    return int((np.abs(Q - Q_OPTIMA) <= 0.05 * np.abs(Q_OPTIMA) + 1).sum())


Q_OPTIMA = q_optima()


def mostrar_q_optima():
    # Imprime Q* (valor real de cada acción) en las 8 decisiones con el dino en el suelo.
    print("Tabla Q perfecta (Q*) en las 8 decisiones con el dino en el suelo:")
    print(f"{'obstáculo':10s} {'dist':>4s} {'Q*(nada)':>9s} {'Q*(saltar)':>11s}  mejor acción")
    for tipo in (CACTUS, PAJARO):
        for d in (4, 3, 2, 1):
            q = Q_OPTIMA[estado_a_indice((0, d, tipo))]
            mejor = "indiferente" if abs(q[0] - q[1]) < 1 else NOMBRE_ACCION[int(np.argmax(q))]
            print(f"{NOMBRE_TIPO[tipo]:10s} {d:4d} {q[0]:9.1f} {q[1]:11.1f}  {mejor}")


def verificar_agente_sin_mejoras():
    # Comprueba que sin mejoras el agente aprende exactamente lo mismo que AgenteQ.
    # Con las opciones por defecto, el agente "mejorado" es idéntico al AgenteQ base (misma tabla, mismas decisiones)
    env_prueba, agente_prueba = crear_entorno_y_agente(semilla=0)
    for _ in range(50):
        jugar_y_aprender(env_prueba, agente_prueba); agente_prueba.fin_episodio()
    assert np.array_equal(agente_prueba.Q, entrenar(semilla=0, episodios=50)[0].Q)
    print("\nComprobado: sin mejoras, AgenteQMejorado aprende exactamente lo mismo que AgenteQ.")




# ====================================================================================================
# 4. GRÁFICOS Y ANÁLISIS
# ====================================================================================================

SEMILLAS = range(10)                                            # 10 entrenamientos independientes
EPISODIOS_CLAVE = (0, 10, 20, 30, 40, 50, 75, 100, 200, 400, 800, EPISODIOS)   # cuándo guardar copias de Q


def suavizar(x, ventana=50):
    # Media móvil: promedia cada episodio con los 49 anteriores, para ver la tendencia y no el ruido.
    return np.convolve(x, np.ones(ventana) / ventana, mode="valid")


def curva_con_banda(ax, clave, hists, titulo, ylabel, ventana=50):
    # Dibuja la media entre semillas de una métrica y una banda de ±1 desvío.
    datos = np.array([suavizar(h[clave], ventana) for h in hists])
    x = np.arange(datos.shape[1]) + ventana
    media, desvio = datos.mean(axis=0), datos.std(axis=0)
    ax.plot(x, media)
    ax.fill_between(x, media - desvio, media + desvio, alpha=0.25)
    ax.set_title(titulo); ax.set_xlabel("episodio"); ax.set_ylabel(ylabel); ax.grid(alpha=0.3)


# Episodio en que la media móvil de ENTRENAMIENTO llega al 95 % del tope.
# Ojo: esto mide cuándo bajó lo suficiente ε, no cuándo aprendió la tabla (eso se ve en la sección 10).
def episodio_de_convergencia(h, umbral=0.95 * TOPE_OBSTACULOS, ventana=50):
    idx = np.where(suavizar(h["esquivados"], ventana) >= umbral)[0]
    return int(idx[0]) + ventana if len(idx) else None


def graficar_entrenamiento(corridas, linea_base):
    # Recompensa, obstáculos esquivados y epsilon durante el entrenamiento (promedio de las semillas).
    historiales = [h for _, h in corridas]
    hist = corridas[0][1]   # epsilon es el mismo en todas las semillas
    fig, ejes = plt.subplots(1, 3, figsize=(16, 4))
    curva_con_banda(ejes[0], "recompensa", historiales, "Recompensa por episodio (media móvil 50)", "recompensa")
    ejes[0].axhline(linea_base["regla a mano"]["recompensa"], color="g", ls="--", label="regla a mano")
    ejes[0].axhline(linea_base["azar"]["recompensa"], color="r", ls="--", label="al azar")
    ejes[0].legend()
    curva_con_banda(ejes[1], "esquivados", historiales, "Obstáculos esquivados (media móvil 50)", "obstáculos")
    ejes[1].axhline(TOPE_OBSTACULOS, color="g", ls="--")
    ejes[2].plot(hist["epsilon"])
    ejes[2].set_title("Epsilon (exploración)"); ejes[2].set_xlabel("episodio"); ejes[2].grid(alpha=0.3)
    plt.tight_layout(); plt.show()

    print("Episodio en que la curva de ENTRENAMIENTO llega al 95 % del tope, por semilla:",
          [episodio_de_convergencia(h) for h in historiales])


def graficar_evolucion(corridas, linea_base):
    # Qué sabe el agente según cuánto entrenó (sin exploración). Devuelve la evaluación final de cada semilla.
    # --- Gráfico 1: qué tan bueno es el agente según cuánto entrenó (promedio de las 10 semillas)
    momentos = list(EPISODIOS_CLAVE)
    evolucion = np.array([[evaluar(politica_desde_Q(ag.copias[ep]), 500, semilla=123)["esquivados"] for ep in momentos]
                          for ag, _ in corridas])
    media, desvio = evolucion.mean(axis=0), evolucion.std(axis=0)

    fig, ax = plt.subplots(figsize=(8, 4))
    ax.plot(momentos, media, marker="o")
    ax.fill_between(momentos, media - desvio, media + desvio, alpha=0.25)
    ax.axhline(TOPE_OBSTACULOS, color="g", ls="--", label="tope (30)")
    ax.axhline(linea_base["azar"]["esquivados"], color="r", ls="--", label="al azar")
    ax.set_xscale("symlog", linthresh=10)            # escala log para ver bien los primeros episodios
    ax.set_xlabel("episodios de entrenamiento"); ax.set_ylabel("obstáculos esquivados (sin exploración)")
    ax.set_title("Qué sabe el agente según cuánto entrenó (10 semillas)"); ax.legend(); ax.grid(alpha=0.3)
    plt.show()
    for ep, m, d in zip(momentos, media, desvio):
        print(f"Tras {ep:5d} episodios: esquiva {m:5.2f} ± {d:4.2f} de 30")

    # --- Resultado final contra las líneas base (1000 partidas nuevas por semilla, sin exploración)
    finales = [evaluar(ag.politica, 1000, semilla=999) for ag, _ in corridas]
    print(f"\nAgente entrenado ({EPISODIOS} episodios): esquiva {np.mean([f['esquivados'] for f in finales]):.2f} de 30, "
          f"recompensa {np.mean([f['recompensa'] for f in finales]):.1f}, "
          f"llega al tope en {np.mean([f['tasa_tope'] for f in finales]):.0%} de las partidas")
    print(f"Al azar: {linea_base['azar']['esquivados']:.2f} de 30 | Regla a mano: {linea_base['regla a mano']['esquivados']:.0f} de 30")
    return finales


def linea_de_tiempo(ax, politica, semilla, titulo, pasos_a_mostrar=40, recompensas=RECOMPENSAS):
    # Dibuja un episodio como línea de tiempo: la línea azul es la altura del dino y los bloques
    # son los obstáculos en el momento en que llegan a la columna 0 (naranja = esquivado, rojo = choque).
    alturas, llegadas, acciones, _ = grabar_episodio(politica, semilla, recompensas=recompensas)
    n = min(len(alturas), pasos_a_mostrar)
    ax.step(range(n), alturas[:n], where="mid", color="tab:blue", lw=2)
    for paso, tipo, evento in llegadas:
        if paso >= n:
            continue
        for h in OCUPA[tipo]:
            ax.add_patch(Rectangle((paso - 0.4, h - 0.4), 0.8, 0.8,
                                   color="tab:red" if evento == "choque" else "tab:orange", alpha=0.6))
        ax.text(paso, 2.6, "C" if tipo == CACTUS else "P", ha="center")   # tipo de obstáculo
    # Triángulo verde en cada salto real (acción SALTAR estando en el suelo)
    saltos = [i for i in range(n) if acciones[i] == SALTAR and (i == 0 or alturas[i - 1] == 0)]
    ax.scatter(saltos, [0] * len(saltos), marker="^", color="green", zorder=5, label="saltó")
    ax.set_yticks([0, 1, 2]); ax.set_ylim(-0.6, 3); ax.set_ylabel("altura")
    ax.set_title(titulo, fontsize=10); ax.grid(alpha=0.3); ax.legend(loc="upper right", fontsize=8)


def graficar_misma_partida(agente):
    # La misma partida jugada con la tabla Q en distintos momentos del entrenamiento.
    # --- Gráfico 2: la misma partida con la tabla del episodio 0, 10, 30 y final
    etapas = [0, 10, 30, EPISODIOS]
    fig, ejes = plt.subplots(len(etapas), 1, figsize=(14, 2.6 * len(etapas)), sharex=True)
    for ax, ep in zip(ejes, etapas):
        linea_de_tiempo(ax, politica_desde_Q(agente.copias[ep]), semilla=5,
                        titulo=f"Misma partida con la tabla Q del episodio {ep}")
    ejes[-1].set_xlabel("paso")
    plt.tight_layout(); plt.show()


def mostrar_politica(agente, finales):
    # Tabla Q de las 8 decisiones, mapa de calor de la política y valor de los 32 estados.
    # --- Tabla de las 8 decisiones con el dino en el suelo
    print(f"{'obstáculo':10s} {'dist':>4s} {'Q(nada)':>9s} {'Q(saltar)':>10s}  {'política':8s} {'visitas':>8s}")
    for tipo in (CACTUS, PAJARO):
        for d in (4, 3, 2, 1):
            s = estado_a_indice((0, d, tipo))
            print(f"{NOMBRE_TIPO[tipo]:10s} {d:4d} {agente.Q[s, NADA]:9.1f} {agente.Q[s, SALTAR]:10.1f}  "
                  f"{NOMBRE_ACCION[agente.mejor_accion((0, d, tipo))]:8s} {agente.visitas[s].sum():8d}")

    # --- Mapa de calor: ventaja de saltar = Q(saltar) - Q(nada). Verde: conviene saltar. Rojo: conviene no saltar.
    ventaja = np.zeros((2, 4))
    for tipo in (CACTUS, PAJARO):
        for j, d in enumerate((4, 3, 2, 1)):
            s = estado_a_indice((0, d, tipo))
            ventaja[tipo, j] = agente.Q[s, SALTAR] - agente.Q[s, NADA]

    fig, ejes = plt.subplots(1, 2, figsize=(14, 3.2))
    lim = np.abs(ventaja).max()
    im = ejes[0].imshow(ventaja, cmap="RdYlGn", vmin=-lim, vmax=lim)
    ejes[0].set_xticks(range(4)); ejes[0].set_xticklabels(["a 4", "a 3", "a 2", "a 1"])
    ejes[0].set_yticks([0, 1]); ejes[0].set_yticklabels(["cactus", "pájaro"])
    for i in range(2):
        for j in range(4):
            etiqueta = "indif." if abs(ventaja[i, j]) < 1 else "SALTAR" if ventaja[i, j] > 0 else "nada"
            ejes[0].text(j, i, f"{ventaja[i, j]:.0f}\n{etiqueta}", ha="center", va="center", fontsize=9)
    ejes[0].set_title("Ventaja de saltar con el dino en el suelo")
    plt.colorbar(im, ax=ejes[0])

    # --- Valor de cada uno de los 32 estados: max Q. Filas = fase, columnas = distancia. Una grilla por tipo.
    V = np.zeros((2, 4, 4))
    for i in range(N_ESTADOS):
        fase, d, tipo = indice_a_estado(i)
        V[tipo, fase, d - 1] = agente.Q[i].max()
    ejes[1].imshow(np.hstack([V[CACTUS], np.full((4, 1), np.nan), V[PAJARO]]), cmap="viridis")
    ejes[1].set_xticks([0, 1, 2, 3, 5, 6, 7, 8]); ejes[1].set_xticklabels(["1", "2", "3", "4"] * 2)
    ejes[1].set_yticks(range(4)); ejes[1].set_yticklabels(["suelo", "subiendo", "arriba", "bajando"])
    ejes[1].set_xlabel("distancia al obstáculo   (izquierda: cactus | derecha: pájaro)")
    ejes[1].set_title("Valor max Q de los 32 estados")
    plt.tight_layout(); plt.show()

    # --- ¿La política aprendida nunca choca? Contamos las semillas con 100 % de partidas perfectas
    perfectas = sum(f["tasa_tope"] == 1.0 for f in finales)
    print(f"Semillas cuya política llega al tope en el 100 % de las partidas: {perfectas} de {len(finales)}")

    # --- ¿Se visitaron todas las celdas de decisión? (si no, la tabla ahí no está respaldada por datos)
    visitas_decision = [agente.visitas[estado_a_indice((0, d, t))].min() for t in (CACTUS, PAJARO) for d in (4, 3, 2, 1)]
    print(f"Mínimo de visitas a una celda de decisión (acción menos probada): {min(visitas_decision)}")


def mostrar_movimientos(agente):
    # Fotogramas de una partida y línea de tiempo del agente entrenado contra el agente al azar.
    # --- Fotogramas: primeros pasos de una partida con la política aprendida
    _, llegadas, acciones, estados = grabar_episodio(agente.politica, semilla=5, max_pasos=12)
    fig, ejes = plt.subplots(3, 4, figsize=(14, 8.5))
    for k, ax in enumerate(ejes.flat):
        if k < len(estados):
            titulo = "estado inicial" if k == 0 else f"paso {k}: {NOMBRE_ACCION[acciones[k - 1]]}"
            n_obs = sum(1 for paso, _, ev in llegadas if ev == "esquivó" and paso < k)   # obstáculos esquivados hasta este cuadro
            dibujar_fotograma(ax, estados[k], titulo=titulo, n_obstaculo=n_obs)
        else:
            ax.axis("off")
    plt.tight_layout(); plt.show()

    # --- Línea de tiempo: agente entrenado vs. al azar, misma partida
    fig, ejes = plt.subplots(2, 1, figsize=(14, 5.5), sharex=True)
    linea_de_tiempo(ejes[0], agente.politica, semilla=5, titulo="Agente entrenado (naranja = obstáculo esquivado; C/P = tipo)")
    linea_de_tiempo(ejes[1], crear_politica_azar(7), semilla=5, titulo="Agente al azar en la misma partida (rojo = choque)")
    ejes[1].set_xlabel("paso")
    plt.tight_layout(); plt.show()


def mostrar_resultados_recompensa(configs, resultados_cfg, hist_cfg, agentes_cfg):
    # Tabla, curvas y políticas de las configuraciones de recompensa entrenadas en el notebook.
    # --- Tabla de resultados
    print(f"{'configuración':15s} {'esquiva (de 30)':>16s} {'tasa de tope':>13s} {'pasos vividos':>14s}")
    for nombre, ev in resultados_cfg.items():
        print(f"{nombre:15s} {np.mean([e['esquivados'] for e in ev]):10.2f} ± {np.std([e['esquivados'] for e in ev]):4.1f} "
              f"{np.mean([e['tasa_tope'] for e in ev]):13.0%} {np.mean([e['pasos'] for e in ev]):14.1f}")

    # --- Curvas de aprendizaje de las cuatro configuraciones
    fig, ax = plt.subplots(figsize=(9, 4))
    for nombre, hs in hist_cfg.items():
        datos = np.array([suavizar(h["esquivados"], 50) for h in hs])
        ax.plot(np.arange(datos.shape[1]) + 50, datos.mean(axis=0), label=nombre)
    ax.axhline(TOPE_OBSTACULOS, color="gray", ls="--", lw=1)
    ax.set_xlabel("episodio"); ax.set_ylabel("obstáculos esquivados (media móvil 50)")
    ax.set_title("Mismo agente, distintas recompensas"); ax.legend(); ax.grid(alpha=0.3)
    plt.show()

    # --- Política resultante en las 8 decisiones, para cada configuración (C = cactus, P = pájaro, @n = distancia)
    print()
    print(f"{'configuración':15s} " + " ".join(f"{NOMBRE_TIPO[t][0].upper()}@{d}" for t in (CACTUS, PAJARO) for d in (4, 3, 2, 1)))
    for nombre, ag in agentes_cfg.items():
        celdas = ["SALTA" if ag.mejor_accion((0, d, t)) == SALTAR else "nada" for t in (CACTUS, PAJARO) for d in (4, 3, 2, 1)]
        print(f"{nombre:15s} " + " ".join(f"{c:>5s}" for c in celdas))

    # --- El comportamiento "suicida" a la vista: misma partida con la política de Base y de Costo de vivir
    fig, ejes = plt.subplots(2, 1, figsize=(14, 5.5), sharex=True)
    linea_de_tiempo(ejes[0], agentes_cfg["Base"].politica, semilla=5, titulo="Recompensa base")
    linea_de_tiempo(ejes[1], agentes_cfg["Costo de vivir"].politica, semilla=5,
                    titulo="Costo de vivir (aprende a chocar contra el primer obstáculo)", recompensas=configs["Costo de vivir"])
    ejes[1].set_xlabel("paso")
    plt.tight_layout(); plt.show()


def barrido(nombre, valores, semillas=range(10), episodios=100):
    # Entrena 10 agentes por cada valor del hiperparámetro y mide cómo juegan sin explorar.
    filas = []
    for v in valores:
        ev = [evaluar(entrenar(semilla=s, episodios=episodios, **{nombre: v})[0].politica, 300, semilla=999)
              for s in semillas]
        filas.append((v, np.mean([e["esquivados"] for e in ev]), sum(e["tasa_tope"] == 1.0 for e in ev)))
    return filas


VARIANTES = {
    "Base (sin mejoras)":   {},
    "A1 Q optimista":       {"q_inicial": MEJORAS["q_inicial"]},
    "A2 inicios variados":  {"inicio_variado": True},
    "A3 bonus":             {"bonus": MEJORAS["bonus"]},
    "A4 α según visitas":   {"alfa_por_visitas": True},
    "A5 explorar más":      {"eps_min": MEJORAS["eps_min"], "decaimiento": MEJORAS["decaimiento"]},
    "Las 5 juntas":         MEJORAS,
}
MOMENTOS_MEJORAS = (10, 20, 30, 40, 60, 100, 300, 1000, 3000)   # episodios en los que se mide


def seguir_variante(opciones, semilla, momentos=MOMENTOS_MEJORAS):
    # Entrena un agente con esas mejoras y, en cada momento, mide cómo juega, cuánto de la tabla aprendió,
    # qué tan lejos está de Q* en promedio y cuántos pasos lleva jugados.
    env, agente = crear_entorno_y_agente(semilla, **opciones)
    esquiva, bien, error, pasos, total = [], [], [], [], 0
    for ep in range(1, max(momentos) + 1):
        total += jugar_y_aprender(env, agente)[1]
        agente.fin_episodio()
        if ep in momentos:
            esquiva.append(evaluar(agente.politica, 100, semilla=999)["esquivados"])
            bien.append(celdas_bien_aprendidas(agente.Q))
            error.append(np.abs(agente.Q - Q_OPTIMA).mean())
            pasos.append(total)
    return esquiva, bien, error, pasos


def correr_variantes(variantes):
    # Corre cada variante con las 10 semillas. Cada métrica queda con forma (semillas, momentos).
    res = {}
    for nombre, opciones in variantes.items():
        datos = np.array([seguir_variante(opciones, s) for s in SEMILLAS])   # forma: (semillas, 4 métricas, momentos)
        res[nombre] = dict(zip(("esquiva", "bien", "error", "pasos"), datos.transpose(1, 0, 2)))
    return res


def en(r, metrica, episodio):
    # Promedio de 10 semillas de una métrica en un momento dado.
    return r[metrica][:, MOMENTOS_MEJORAS.index(episodio)].mean()


def graficar_variantes(res_mejoras):
    # Cómo juega, celdas bien aprendidas y error medio de cada variante.
    # --- Gráficos: cómo juega (por episodios) y cuánto aprendió de la tabla (por pasos jugados)
    fig, ejes = plt.subplots(1, 3, figsize=(18, 4.8))
    for nombre, r in res_mejoras.items():
        estilo = {"lw": 3, "color": "black"} if nombre == "Las 5 juntas" else {"lw": 1.6}
        pasos = r["pasos"].mean(axis=0)
        ejes[0].plot(MOMENTOS_MEJORAS, r["esquiva"].mean(axis=0), marker="o", ms=4, label=nombre, **estilo)
        ejes[1].plot(pasos, r["bien"].mean(axis=0), marker="o", ms=4, label=nombre, **estilo)
        ejes[2].plot(pasos, r["error"].mean(axis=0), marker="o", ms=4, label=nombre, **estilo)
    ejes[0].axhline(TOPE_OBSTACULOS, color="gray", ls="--", lw=1)
    ejes[0].set_xlabel("episodios de entrenamiento"); ejes[0].set_ylabel("obstáculos esquivados (sin explorar)")
    ejes[0].set_title("Qué tan bien juega")
    ejes[1].axhline(2 * N_ESTADOS, color="gray", ls="--", lw=1)
    ejes[1].set_xlabel("pasos jugados"); ejes[1].set_ylabel("celdas bien aprendidas (de 64)")
    ejes[1].set_title("Celdas bien aprendidas")
    ejes[2].set_yscale("log"); ejes[2].set_xlabel("pasos jugados"); ejes[2].set_ylabel("error medio |Q − Q*|")
    ejes[2].set_title("Error medio de la tabla (más bajo = mejor)")
    for ax in ejes:
        ax.set_xscale("log"); ax.grid(alpha=0.3)
    ejes[1].legend(fontsize=9)
    plt.tight_layout(); plt.show()


def tabla_variantes(res_mejoras):
    # Tabla resumen de las variantes (promedio de 10 semillas).
    # --- Tabla resumen (promedio de 10 semillas)
    def primer_episodio_perfecto(esquiva):
        # Primer momento en que la política sin exploración esquiva los 30 (en esa semilla)
        return next((m for m, v in zip(MOMENTOS_MEJORAS, esquiva) if v == TOPE_OBSTACULOS), None)

    print(f"{'':22s} {'juega':>9s} {'pasos jugados':>14s} {'celdas bien (de 64)':>21s} {'error medio |Q − Q*|':>23s}")
    print(f"{'variante':22s} {'perfecto':>9s} {'a los 1000 ep.':>14s} {'300   1000   3000 ep.':>21s} {'300   1000   3000 ep.':>23s}")
    for nombre, r in res_mejoras.items():
        desde = [primer_episodio_perfecto(e) for e in r["esquiva"]]
        desde_txt = f"~{np.mean(desde):.0f} ep." if None not in desde else "no siempre"
        bien = " ".join(f"{en(r, 'bien', m):5.1f}" for m in (300, 1000, 3000))
        error = " ".join(f"{en(r, 'error', m):6.1f}" for m in (300, 1000, 3000))
        print(f"{nombre:22s} {desde_txt:>9s} {en(r, 'pasos', 1000):14,.0f} {bien:>21s} {error:>23s}")


def diagnostico_celdas(corridas):
    # ¿Por qué la base no completa la tabla? Mira las celdas mal aprendidas de los agentes base.
    # --- ¿Por qué la base no completa la tabla? Miramos las celdas mal aprendidas de los 10 agentes base
    # entrenados 3000 episodios en la sección 9 (corridas).
    nunca = abajo = arriba = 0
    vis_bien, vis_mal = [], []
    for ag, _ in corridas:
        mal = np.abs(ag.Q - Q_OPTIMA) > 0.05 * np.abs(Q_OPTIMA) + 1
        nunca += (mal & (ag.visitas == 0)).sum()
        abajo += (mal & (ag.visitas > 0) & (ag.Q < Q_OPTIMA)).sum()
        arriba += (mal & (ag.visitas > 0) & (ag.Q > Q_OPTIMA)).sum()
        vis_bien += list(ag.visitas[~mal]); vis_mal += list(ag.visitas[mal])
    k = len(corridas)
    print(f"\nAgente base tras 3000 episodios: {(nunca + abajo + arriba) / k:.1f} celdas mal aprendidas por agente")
    print(f"  nunca probadas: {nunca / k:.1f} | probadas, todavía por debajo de Q*: {abajo / k:.1f} | por encima de Q*: {arriba / k:.1f}")
    print(f"  veces que se corrigió cada celda (mediana): bien aprendidas {np.median(vis_bien):.0f} | mal aprendidas {np.median(vis_mal):.0f}")


def sin(*claves):
    # Las 5 mejoras juntas, menos las indicadas.
    return {k: v for k, v in MEJORAS.items() if k not in claves}

ABLACION = {
    "Las 5 sin A1":  sin("q_inicial"),
    "Las 5 sin A2":  sin("inicio_variado"),
    "Las 5 sin A3":  sin("bonus"),
    "Las 5 sin A4":  sin("alfa_por_visitas"),
    "Las 5 sin A5":  sin("eps_min", "decaimiento"),
    "Solo A1 + A4":  {"q_inicial": MEJORAS["q_inicial"], "alfa_por_visitas": True},
}


def graficar_ablacion(res_ablacion):
    # Celdas bien aprendidas sacando una mejora por vez, y error final de cada variante.
    # --- Gráficos: celdas bien aprendidas a lo largo del entrenamiento (izquierda) y error final (derecha)
    fig, ejes = plt.subplots(1, 2, figsize=(16, 4.8), gridspec_kw={"width_ratios": [1.4, 1]})
    COLORES_ABLACION = {"Las 5 juntas": "black", "Las 5 sin A1": "tab:blue", "Las 5 sin A2": "tab:orange",
                        "Las 5 sin A3": "tab:green", "Las 5 sin A4": "tab:olive", "Las 5 sin A5": "tab:purple",
                        "Solo A1 + A4": "tab:red"}
    for nombre, r in res_ablacion.items():
        estilo = {"lw": 3} if nombre == "Las 5 juntas" else {"lw": 2.5, "ls": "--"} if nombre == "Solo A1 + A4" else {"lw": 1.6}
        ejes[0].plot(MOMENTOS_MEJORAS, r["bien"].mean(axis=0), marker="o", ms=4, label=nombre,
                     color=COLORES_ABLACION[nombre], **estilo)
    ejes[0].axhline(2 * N_ESTADOS, color="gray", ls="--", lw=1)
    ejes[0].set_xscale("log"); ejes[0].set_xlabel("episodios de entrenamiento")
    ejes[0].set_ylabel("celdas bien aprendidas (de 64)"); ejes[0].set_title("Sacando una mejora por vez")
    ejes[0].grid(alpha=0.3); ejes[0].legend(fontsize=9)

    nombres = list(res_ablacion)
    errores = [en(res_ablacion[n], "error", 3000) for n in nombres]
    ejes[1].barh(nombres, errores, color=[COLORES_ABLACION[n] for n in nombres])
    for y, e in enumerate(errores):
        ejes[1].text(e, y, f" {e:.1f}", va="center")
    ejes[1].invert_yaxis(); ejes[1].set_xlabel("error medio |Q − Q*| a los 3000 episodios")
    ejes[1].set_title("Error final (más corto = mejor)"); ejes[1].grid(alpha=0.3, axis="x")
    plt.tight_layout(); plt.show()


def tabla_ablacion(res_ablacion):
    # Tabla resumen de sacar una mejora por vez.
    # --- Tabla resumen (promedio de 10 semillas)
    print(f"{'':16s} {'celdas bien (de 64)':>21s} {'error medio':>12s} {'pasos jugados':>14s}")
    print(f"{'variante':16s} {'300   1000   3000 ep.':>21s} {'a 3000 ep.':>12s} {'a los 1000 ep.':>14s}")
    for nombre, r in res_ablacion.items():
        bien = " ".join(f"{en(r, 'bien', m):5.1f}" for m in (300, 1000, 3000))
        print(f"{nombre:16s} {bien:>21s} {en(r, 'error', 3000):12.1f} {en(r, 'pasos', 1000):14,.0f}")


