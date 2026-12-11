"""Pantalla en vivo del entrenamiento: graba cada paso de cada episodio y los reproduce en un juego HTML/JavaScript.

Muestra, junto al juego, todo lo que pasa adentro del agente: acción y motivo, corrección de la tabla Q (α, objetivo,
valor nuevo), tabla Q completa contra Q*, visitas, ε y α por episodio. Funciona en VS Code, Jupyter y Colab.
"""
import base64, json
from IPython.display import HTML, display
from dino import *

EPISODIOS_EN_VIVO = 80         # se muestran TODOS: no se saltea ninguno
TOPE_EN_VIVO = 10              # obstáculos por partida en la pantalla
MEJORAS_EN_VIVO = {**MEJORAS, "decaimiento": 0.95}   # las mismas mejoras; ε baja más rápido para que entre en pocos minutos
MS_POR_PASO = 260              # duración de un paso a velocidad 1x (milisegundos)
EVENTO_A_CODIGO = {"nada": 0, "esquivó": 1, "choque": 2}


def origen_de_la_accion(agente, accion, q_antes, n_antes):
    # Por qué eligió esa acción: 0 = al azar (ε), 1 = la mejor según su tabla Q,
    # 2 = la eligió el bonus de exploración (sin bonus habría elegido otra o habría empate), 3 = empate (al azar).
    if agente.exploro:
        return 0
    valores = q_antes + agente.bonus / np.sqrt(n_antes + 1)
    if valores[0] == valores[1]:
        return 3
    if q_antes[0] == q_antes[1] or int(np.argmax(q_antes)) != accion:
        return 2
    return 1


def grabar_entrenamiento(episodios=EPISODIOS_EN_VIVO, tope=TOPE_EN_VIVO, opciones=MEJORAS_EN_VIVO, semilla=0):
    # Entrena un agente nuevo y graba cada paso de cada episodio para poder reproducirlo.
    # Es el mismo ciclo que jugar_y_aprender(), pero anotando todo lo que pasa adentro del agente.
    env, agente = crear_entorno_y_agente(semilla, tope=tope, **opciones)
    grabacion = []
    for ep in range(episodios):
        estado = env.reset()
        registro = {"eps": round(agente.eps, 4), "inicio": list(estado), "pasos": []}
        fin, total = False, 0
        while not fin:
            s = estado_a_indice(estado)
            q_antes, n_antes = agente.Q[s].copy(), agente.visitas[s].copy()     # la tabla con la que decide
            accion = agente.elegir(estado)                                   # 1) decide
            origen = origen_de_la_accion(agente, accion, q_antes, n_antes)
            estado_sig, r, terminado, truncado, info = env.step(accion)      # 2) el entorno responde
            agente.aprender(estado, accion, r, estado_sig, terminado)        # 3) corrige su tabla
            total += r
            # Un paso grabado: acción, origen, estado siguiente, recompensa, evento,
            # y la corrección: celda (estado s), α usado, objetivo y nuevo valor de Q(s, acción)
            registro["pasos"].append([accion, origen, *estado_sig, r, EVENTO_A_CODIGO[info["evento"]],
                                      s, round(agente.alfa_usado, 4), round(agente.objetivo, 2), round(agente.Q[s, accion], 2)])
            estado, fin = estado_sig, terminado or truncado
        registro["esquivados"], registro["total"] = env.esquivados, total
        grabacion.append(registro)
        agente.fin_episodio()
    return agente, grabacion


def sprites_en_base64(carpeta=CARPETA_SPRITES):
    # Convierte cada PNG en texto (data URI) para meterlo dentro del HTML. Si falta, el reproductor dibuja rectángulos.
    resultado = {}
    for nombre in NOMBRES_SPRITES:
        ruta = os.path.join(carpeta, nombre + ".png")
        if os.path.exists(ruta):
            with open(ruta, "rb") as f:
                resultado[nombre] = "data:image/png;base64," + base64.b64encode(f.read()).decode()
    return resultado


def pantalla_en_vivo(grabacion, tope=TOPE_EN_VIVO, opciones=MEJORAS_EN_VIVO):
    # Arma el reproductor HTML/JavaScript con la grabación del entrenamiento.
    params = {**HIPERPARAMETROS, **opciones}
    datos = {
        "episodios": grabacion,
        "tope": tope,
        "alturas": ALTURA_SEGUN_FASE,
        # variante visual del cactus para cada número de obstáculo (la misma que usa dibujar_fotograma)
        "variantes": [list(variante_cactus(n)) for n in range(tope + 2)],
        "sprites": sprites_en_base64(),
        "msPorPaso": MS_POR_PASO,
        "qOptima": [round(float(v), 1) for v in Q_OPTIMA.flatten()],   # celda 2*s + a, igual que la tabla Q
        "agente": {"qInicial": params.get("q_inicial", 0.0), "gamma": params["gamma"], "alfa": params["alfa"],
                   "bonus": params.get("bonus", 0.0), "alfaPorVisitas": params.get("alfa_por_visitas", False),
                   "inicioVariado": params.get("inicio_variado", False), "epsMin": params["eps_min"],
                   "decaimiento": params["decaimiento"]},
    }
    uid = "dino" + str(random.Random().randrange(10**9))   # id único, por si se ejecuta la celda varias veces
    return HTML(PLANTILLA_REPRODUCTOR.replace("__UID__", uid).replace("__DATOS__", json.dumps(datos)))


# ---------------------------------------------------------------------------------------------------
# Reproductor en HTML + JavaScript. Dibuja en un <canvas> y avanza solo con requestAnimationFrame.
# La tabla Q se reconstruye en el navegador aplicando, en orden, la corrección grabada en cada paso.
# ---------------------------------------------------------------------------------------------------
PLANTILLA_REPRODUCTOR = '''
<div id="__UID__" style="font-family:Segoe UI,Arial,sans-serif;background:#fff;color:#222;padding:8px;border:1px solid #ddd;border-radius:8px;max-width:1120px">
  <canvas width="1100" height="690" style="width:100%;max-width:1100px;display:block"></canvas>
  <div style="display:flex;gap:10px;align-items:center;margin-top:6px;flex-wrap:wrap">
    <button data-c="play" style="font-size:15px;padding:4px 14px;cursor:pointer">⏸ Pausa</button>
    <button data-c="reset" style="font-size:15px;padding:4px 14px;cursor:pointer">⟲ Reiniciar</button>
    <label>Velocidad
      <select data-c="vel" style="font-size:14px">
        <option value="0.5">0,5x</option><option value="1">1x</option><option value="2" selected>2x</option>
        <option value="4">4x</option><option value="8">8x</option><option value="16">16x</option>
      </select>
    </label>
    <span data-c="prog" style="color:#666;font-size:13px"></span>
  </div>
</div>
<script>
(function () {
  const raiz = document.getElementById("__UID__");
  const D = __DATOS__, A = D.agente;
  const cv = raiz.querySelector("canvas"), g = cv.getContext("2d");
  const btnPlay = raiz.querySelector('[data-c="play"]'), btnReset = raiz.querySelector('[data-c="reset"]');
  const selVel = raiz.querySelector('[data-c="vel"]'), prog = raiz.querySelector('[data-c="prog"]');

  // Imágenes (si alguna falta se dibuja un rectángulo de color)
  const IMG = {};
  for (const [k, src] of Object.entries(D.sprites)) { const im = new Image(); im.src = src; IMG[k] = im; }
  const lista = (k) => IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0;

  // Geometría del juego: grilla de 5 columnas x 3 alturas
  const C = 100, X0 = 30, Y0 = 62;                 // tamaño de celda y esquina superior izquierda
  const cx = (col) => X0 + col * C + C / 2;         // centro x de una columna
  const cy = (alt) => Y0 + (2 - alt) * C + C / 2;   // centro y de una altura (la altura 0 es la de abajo)
  const PISO = Y0 + 3 * C;
  const TOTAL_PASOS = D.episodios.reduce((a, e) => a + e.pasos.length, 0);

  // Nombres para describir un estado (mismo orden que estado_a_indice en Python)
  const FASES = ["suelo", "subiendo", "arriba", "bajando"], TIPOS = ["cactus", "pájaro"], ACC = ["nada", "saltar"];
  const indice = (fase, d, tipo) => fase * 8 + (d - 1) * 2 + tipo;
  const describir = (s) => `${TIPOS[s % 2]} a ${Math.floor((s % 8) / 2) + 1}, dino ${FASES[Math.floor(s / 8)]}`;
  const num = (v, dec = 1) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(dec).replace(".", ",");   // coma decimal

  // α promedio de cada episodio (para el gráfico)
  const alfaMedio = D.episodios.map(e => e.pasos.reduce((a, p) => a + p[8], 0) / e.pasos.length);

  // Tabla Q y visitas del agente, reconstruidas paso a paso con la grabación (celda = 2*estado + acción)
  let Q, N, ultima;
  function reiniciarTabla() { Q = new Array(64).fill(A.qInicial); N = new Array(64).fill(0); ultima = null; }
  function aplicar(e, k) {                 // aplica la corrección del paso k del episodio e
    const p = paso(e, k), c = 2 * p.s + p.a;
    ultima = { s: p.s, a: p.a, viejo: Q[c], alfa: p.alfa, obj: p.obj, nuevo: p.q, r: p.r, choco: p.ev === 2, n: N[c] + 1 };
    Q[c] = p.q; N[c] += 1;
  }

  // Estado de la reproducción
  let ep = 0, i = 0, t = 0, pausa = 0, enPlay = true, ultimo = null, pasosVistos = 0, terminado = false;
  let vel = parseFloat(selVel.value), recorrido = 0;
  reiniciarTabla();

  function paso(e, k) {          // devuelve el paso k del episodio e como objeto
    const p = D.episodios[e].pasos[k];
    return { a: p[0], o: p[1], fase: p[2], d: p[3], tipo: p[4], r: p[5], ev: p[6], s: p[7], alfa: p[8], obj: p[9], q: p[10] };
  }
  function estadoPrevio(e, k) {  // estado antes del paso k
    if (k === 0) { const s = D.episodios[e].inicio; return { fase: s[0], d: s[1], tipo: s[2] }; }
    return paso(e, k - 1);
  }

  function sprite(nombre, x, y, w, h, colorRespaldo, alfa) {   // dibuja una imagen centrada en (x, y) sin deformarla
    g.globalAlpha = alfa === undefined ? 1 : alfa;
    if (lista(nombre)) {
      const im = IMG[nombre], esc = Math.min(w / im.naturalWidth, h / im.naturalHeight);
      const ww = im.naturalWidth * esc, hh = im.naturalHeight * esc;
      g.drawImage(im, x - ww / 2, y - hh / 2, ww, hh);
    } else { g.fillStyle = colorRespaldo; g.fillRect(x - w * 0.4, y - h * 0.4, w * 0.8, h * 0.8); }
    g.globalAlpha = 1;
  }

  function obstaculo(x, tipo, n, alfa) {     // dibuja un obstáculo en la posición x (en columnas, puede ser fraccionaria)
    const px = X0 + x * C + C / 2;
    if (tipo === 0) {                        // cactus: zona de choque en el suelo + imagen apoyada en el piso
      const [nombre, alto] = D.variantes[Math.min(n, D.variantes.length - 1)];
      g.fillStyle = "rgba(76,175,80,0.15)"; g.globalAlpha = alfa; g.fillRect(px - C / 2, cy(0) - C / 2, C, C); g.globalAlpha = 1;
      const usar = lista(nombre) ? nombre : "cactus";
      sprite(usar, px, PISO - (alto * C) / 2, C * 0.9, C * alto, "#2e7d32", alfa);
    } else {                                 // pájaro: ocupa las alturas 1 y 2
      g.fillStyle = "rgba(255,152,0,0.15)"; g.globalAlpha = alfa; g.fillRect(px - C / 2, cy(2) - C / 2, C, 2 * C); g.globalAlpha = 1;
      sprite("pajaro", px, cy(1.5), C * 0.95, C * 1.6, "#ff9800", alfa);
    }
  }

  function suave(p) { return p * p * (3 - 2 * p); }   // interpolación suave entre 0 y 1

  function texto(s, x, y, fuente, color, alin) {
    g.font = fuente; g.fillStyle = color || "#222"; g.textAlign = alin || "left"; g.fillText(s, x, y);
  }

  function dibujar() {
    const E = D.episodios[ep], n = E.pasos.length;
    const k = Math.min(i, n - 1);
    const pr = estadoPrevio(ep, k), cu = paso(ep, k);
    const p = terminado || i >= n ? 1 : Math.min(t / (D.msPorPaso), 1);   // avance dentro del paso actual
    let esquivados = 0, total = 0;
    for (let j = 0; j < Math.min(i, n); j++) { const s = paso(ep, j); if (s.ev === 1) esquivados++; total += s.r; }

    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, cv.width, cv.height);

    // ---- Encabezado
    texto(`Episodio ${ep + 1} de ${D.episodios.length}`, X0, 24, "bold 17px Segoe UI, Arial");
    texto(`ε = ${num(E.eps, 3)}   ·   esquivados: ${esquivados} de ${D.tope}   ·   recompensa: ${total}`, X0, 46, "15px Segoe UI, Arial");

    // ---- Grilla y piso
    g.strokeStyle = "#e3e3e3"; g.lineWidth = 1;
    for (let c = 0; c < 5; c++) for (let a = 0; a < 3; a++) g.strokeRect(X0 + c * C, Y0 + (2 - a) * C, C, C);
    g.strokeStyle = "#999"; g.lineWidth = 2; g.beginPath(); g.moveTo(X0, PISO); g.lineTo(X0 + 5 * C, PISO); g.stroke();
    g.fillStyle = "#bbb";                                        // piedritas del piso que se desplazan: sensación de correr
    for (let s = 0; s < 14; s++) { const x = X0 + ((s * 47 - recorrido) % (5 * C) + 5 * C) % (5 * C); g.fillRect(x, PISO + 6 + (s % 3) * 4, 6, 2); }

    // ---- Obstáculos (el que llega y, si fue esquivado, el que aparece)
    if (i >= n) {
      obstaculo(cu.ev === 2 ? 0 : cu.d, cu.ev === 2 ? pr.tipo : cu.tipo, esquivados, 1);
    } else if (cu.ev === 0) {
      obstaculo(pr.d + (cu.d - pr.d) * p, pr.tipo, esquivados, 1);
    } else if (cu.ev === 1) {                                   // pasa de largo y sale por la izquierda; entra el nuevo
      obstaculo(pr.d - 2 * p, pr.tipo, esquivados, Math.max(0, 1 - p * 1.2));
      obstaculo(cu.d, cu.tipo, esquivados + 1, p);
    } else {                                                    // choque: llega a la columna 0 y se queda
      obstaculo(pr.d - p, pr.tipo, esquivados, 1);
    }

    // ---- Dino
    const altPrev = D.alturas[pr.fase], altCur = D.alturas[cu.fase];
    const alt = i >= n ? altCur : altPrev + (altCur - altPrev) * suave(p);
    const choco = cu.ev === 2 && (p > 0.75 || i >= n);
    const nombreDino = choco ? "dino_choque" : (pr.fase === 0 && cu.fase === 0 ? "dino_corriendo" : "dino_salto");
    sprite(nombreDino, cx(0), cy(alt), C * 0.95, C * 0.95, choco ? "#e53935" : "#1e88e5");

    // Carteles de fin de episodio, alineados a la derecha de la grilla para no pisar el encabezado
    if (choco) texto("¡CHOQUE!", X0 + 5 * C, 26, "bold 22px Segoe UI, Arial", "#c62828", "right");
    if (i >= n && cu.ev !== 2) texto("¡Esquivó todos!", X0 + 5 * C, 26, "bold 20px Segoe UI, Arial", "#2e7d32", "right");

    // ---- Por qué eligió la acción
    const ORIGEN = ["al azar (explorando con ε)", "la mejor según su tabla Q", "por el bonus de exploración (la probó menos)", "empate en la tabla: al azar"];
    const origen = pr.fase !== 0 ? "en el aire: la acción no cambia nada" : ORIGEN[cu.o];
    texto(`Acción: ${cu.a === 1 ? "SALTAR" : "nada"}  —  ${origen}`, X0, PISO + 30, "bold 15px Segoe UI, Arial");

    // ---- Lo que aprendió en el último paso: la cuenta de Q-Learning con los números
    if (ultima) {
      const u = ultima;
      texto(`Corrigió Q(${describir(u.s)} · ${ACC[u.a]})   —   visita nº ${u.n},  α = ${num(u.alfa, 3)}`, X0, PISO + 56, "14px Segoe UI, Arial", "#333");
      const objTxt = u.choco ? `objetivo = r = ${u.r}  (chocó: no hay futuro)`
                             : `objetivo = r + γ·max Q(s') = ${u.r} + ${num(A.gamma, 2)} × ${num((u.obj - u.r) / A.gamma)} = ${num(u.obj)}`;
      texto(objTxt, X0, PISO + 78, "14px Consolas, monospace", "#333");
      texto(`Q ← ${num(u.viejo)} + ${num(u.alfa, 3)} × (${num(u.obj)} − ${num(u.viejo)}) = ${num(u.nuevo)}`, X0, PISO + 100, "bold 14px Consolas, monospace", "#1a237e");
    } else {
      texto(`Todavía no corrigió nada: toda la tabla vale ${num(A.qInicial)} (Q inicial).`, X0, PISO + 56, "14px Segoe UI, Arial", "#333");
    }
    texto(`Agente:  γ = ${num(A.gamma, 2)}  ·  ${A.alfaPorVisitas ? `α = max(${num(A.alfa, 2)} ; 1/N)` : `α = ${num(A.alfa, 2)}`}  ·  ` +
          `bonus c = ${num(A.bonus, 0)}  ·  Q inicial = ${num(A.qInicial, 0)}`, X0, PISO + 126, "12px Segoe UI, Arial", "#666");
    texto(`ε: ×${num(A.decaimiento, 3)} por episodio, mínimo ${num(A.epsMin, 2)}  ·  inicio variado: ${A.inicioVariado ? "sí" : "no"}`,
          X0, PISO + 142, "12px Segoe UI, Arial", "#666");

    dibujarTablaCompleta();
    dibujarGrafico(esquivados);
    dibujarDecisiones(i < n && pr.fase === 0 ? indice(pr.fase, pr.d, pr.tipo) : -1);

    prog.textContent = terminado ? `Entrenamiento terminado: ${D.episodios.length} episodios, ${TOTAL_PASOS} pasos.`
                                 : `Paso ${pasosVistos} de ${TOTAL_PASOS}`;
  }

  function colorCelda(c) {               // gris = sin probar; verde = cerca de Q*; amarillo -> rojo = lejos
    if (N[c] === 0) return "#e0e0e0";
    const q = D.qOptima[c], err = Math.abs(Q[c] - q) / (0.05 * Math.abs(q) + 1);
    if (err <= 1) return "#43a047";
    const x = Math.min(1, Math.log10(err) / 2);
    return `rgb(255,${Math.round(220 - 160 * x)},${Math.round(80 - 60 * x)})`;
  }

  function dibujarTablaCompleta() {      // las 64 celdas: filas = fase del dino, columnas = obstáculo, distancia y acción
    const x0 = 110, y0 = 572, cw = 24, ch = 20;
    let bien = 0;
    for (let c = 0; c < 64; c++) if (N[c] > 0 && Math.abs(Q[c] - D.qOptima[c]) <= 0.05 * Math.abs(D.qOptima[c]) + 1) bien++;
    texto(`Tabla Q completa (64 celdas):  ${bien} de 64 bien aprendidas`, X0, y0 - 30, "bold 14px Segoe UI, Arial");
    for (let tipo = 0; tipo < 2; tipo++) {
      const bx = x0 + tipo * (8 * cw + 14);
      texto(TIPOS[tipo], bx + 4 * cw, y0 - 13, "bold 11px Segoe UI, Arial", "#444", "center");
      for (let j = 0; j < 4; j++) {
        const d = 4 - j;
        texto(`a ${d}`, bx + j * 2 * cw + cw, y0 + 4 * ch + 13, "10px Segoe UI, Arial", "#666", "center");
        for (let f = 0; f < 4; f++) for (let a = 0; a < 2; a++) {
          const c = 2 * indice(f, d, tipo) + a, x = bx + (j * 2 + a) * cw, y = y0 + f * ch;
          g.fillStyle = colorCelda(c); g.fillRect(x, y, cw - 2, ch - 2);
          if (ultima && c === 2 * ultima.s + ultima.a) { g.strokeStyle = "#1a237e"; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, cw, ch); }
          texto(a === 1 ? "s" : "n", x + cw / 2 - 1, y + ch / 2 + 3, "9px Segoe UI, Arial", "#fff", "center");
        }
      }
    }
    for (let f = 0; f < 4; f++) texto(FASES[f], x0 - 6, y0 + f * ch + ch / 2 + 4, "11px Segoe UI, Arial", "#444", "right");
    texto("n = nada, s = saltar · gris: sin probar · verde: bien aprendida · amarillo → rojo: lejos de Q*", X0, y0 + 4 * ch + 30, "11px Segoe UI, Arial", "#666");
  }

  function dibujarGrafico(esqActual) {     // barras: esquivados por episodio; líneas: ε y α promedio
    const x0 = 620, y0 = 34, w = 450, h = 130, NE = D.episodios.length, bw = w / NE;
    texto("Evolución por episodio", x0, y0 - 12, "bold 14px Segoe UI, Arial");
    g.strokeStyle = "#999"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + h); g.lineTo(x0 + w, y0 + h); g.stroke();
    texto(String(D.tope), x0 - 4, y0 + 8, "11px Segoe UI, Arial", "#666", "right");
    texto("0", x0 - 4, y0 + h, "11px Segoe UI, Arial", "#666", "right");
    texto("1", x0 + w + 4, y0 + 8, "11px Segoe UI, Arial", "#666", "left");
    for (let e = 0; e <= Math.min(ep, NE - 1); e++) {
      const v = e < ep ? D.episodios[e].esquivados : esqActual, bh = (v / D.tope) * h;
      g.fillStyle = e < ep ? (v === D.tope ? "#a5d6a7" : "#bbdefb") : "#e3f2fd";
      g.fillRect(x0 + e * bw + 1, y0 + h - bh, Math.max(bw - 2, 1), bh);
    }
    function linea(valores, color) {
      g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
      for (let e = 0; e <= Math.min(ep, NE - 1); e++) {
        const x = x0 + e * bw + bw / 2, y = y0 + h - valores[e] * h;
        if (e === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    linea(D.episodios.map(e => e.eps), "#fb8c00");
    linea(alfaMedio, "#8e24aa");
    const yl = y0 + h + 18;
    g.fillStyle = "#bbdefb"; g.fillRect(x0, yl - 9, 12, 10); texto(`esquivados (0 a ${D.tope})`, x0 + 16, yl, "11px Segoe UI, Arial", "#444");
    g.fillStyle = "#fb8c00"; g.fillRect(x0 + 150, yl - 5, 14, 3); texto("ε (0 a 1)", x0 + 168, yl, "11px Segoe UI, Arial", "#444");
    g.fillStyle = "#8e24aa"; g.fillRect(x0 + 240, yl - 5, 14, 3); texto("α promedio del episodio (0 a 1)", x0 + 258, yl, "11px Segoe UI, Arial", "#444");
  }

  function dibujarDecisiones(sActual) {   // las 8 decisiones con el dino en el suelo: Q, visitas y valor real Q*
    const x0 = 580, y0 = 232, rh = 44, cols = [x0 + 18, x0 + 120, x0 + 270, x0 + 420], cw = 146;
    texto("Las 8 decisiones (dino en el suelo)", x0, y0 - 20, "bold 14px Segoe UI, Arial");
    texto("situación", cols[0], y0 - 3, "bold 12px Segoe UI, Arial", "#444");
    texto("Q(nada)", cols[1] + cw / 2, y0 - 3, "bold 12px Segoe UI, Arial", "#444", "center");
    texto("Q(saltar)", cols[2] + cw / 2, y0 - 3, "bold 12px Segoe UI, Arial", "#444", "center");
    texto("decide", cols[3] + 40, y0 - 3, "bold 12px Segoe UI, Arial", "#444", "center");
    let fila = 0;
    for (let tipo = 0; tipo < 2; tipo++) for (const d of [4, 3, 2, 1]) {
      const s = indice(0, d, tipo), y = y0 + 4 + fila * rh, q = [Q[2 * s], Q[2 * s + 1]], qs = [D.qOptima[2 * s], D.qOptima[2 * s + 1]];
      const dif = q[1] - q[0], difReal = qs[1] - qs[0];
      if (s === sActual) texto("▶", x0, y + rh / 2 + 4, "bold 14px Segoe UI, Arial", "#1565c0");
      texto(`${TIPOS[tipo]} a ${d}`, cols[0], y + rh / 2 + 4, "13px Segoe UI, Arial");
      for (let a = 0; a < 2; a++) {
        const c = 2 * s + a, x = cols[1 + a];
        const elegida = Math.abs(dif) >= 0.05 && (a === 1) === (dif > 0);
        g.fillStyle = elegida ? "#c8e6c9" : "#f5f5f5"; g.fillRect(x, y, cw - 6, rh - 6);
        if (ultima && c === 2 * ultima.s + ultima.a) { g.strokeStyle = "#fbc02d"; g.lineWidth = 3; g.strokeRect(x, y, cw - 6, rh - 6); }
        texto(num(q[a]), x + (cw - 6) / 2, y + 17, "bold 14px Segoe UI, Arial", "#111", "center");
        texto(`N = ${N[c]}  ·  Q* = ${num(qs[a])}`, x + (cw - 6) / 2, y + 32, "11px Segoe UI, Arial", "#666", "center");
      }
      let dec, marca = "";
      if (Math.abs(dif) < 0.05) dec = N[2 * s] + N[2 * s + 1] === 0 ? "sin probar" : "empate";
      else {
        dec = dif > 0 ? "SALTAR" : "nada";
        marca = Math.abs(difReal) < 1 || (dif > 0) === (difReal > 0) ? " ✓" : " ✗";
      }
      texto(dec + marca, cols[3] + 40, y + rh / 2 + 2, "bold 13px Segoe UI, Arial", marca === " ✗" ? "#c62828" : "#222", "center");
      fila++;
    }
    texto("Verde: la acción que elegiría hoy · borde amarillo: la celda que acaba de corregir · ▶: situación actual", x0, y0 + 8 * rh + 18, "11px Segoe UI, Arial", "#666");
    texto("N = veces que la probó · Q* = valor real (iteración de valor) · ✓ = decide igual que Q* (o da igual)", x0, y0 + 8 * rh + 34, "11px Segoe UI, Arial", "#666");
  }

  function avanzar(dt) {                  // mueve la reproducción dt milisegundos (ya multiplicados por la velocidad)
    if (terminado) return;
    if (pausa > 0) { pausa -= dt; if (pausa <= 0) { ep++; i = 0; t = 0; if (ep >= D.episodios.length) { ep = D.episodios.length - 1; i = D.episodios[ep].pasos.length; terminado = true; } } return; }
    t += dt; recorrido += dt * 0.25;
    while (t >= D.msPorPaso && !terminado && pausa <= 0) {
      t -= D.msPorPaso; aplicar(ep, i); i++; pasosVistos++;          // termina el paso: el agente corrige su tabla
      if (i >= D.episodios[ep].pasos.length) { pausa = 900; t = 0; }  // fin del episodio: se queda un momento en el último cuadro
    }
  }

  function bucle(ahora) {
    if (ultimo === null) ultimo = ahora;
    const dt = Math.min(ahora - ultimo, 100); ultimo = ahora;
    if (enPlay) avanzar(dt * vel);
    dibujar();
    if (document.body.contains(raiz)) requestAnimationFrame(bucle);
  }

  btnPlay.onclick = () => { enPlay = !enPlay; btnPlay.textContent = enPlay ? "⏸ Pausa" : "▶ Reproducir"; };
  btnReset.onclick = () => { ep = 0; i = 0; t = 0; pausa = 0; pasosVistos = 0; terminado = false; enPlay = true; reiniciarTabla(); btnPlay.textContent = "⏸ Pausa"; };
  selVel.onchange = () => { vel = parseFloat(selVel.value); };
  requestAnimationFrame(bucle);
})();
</script>
'''


def ver_entrenamiento_en_vivo():
    # Entrena un agente nuevo con las 5 mejoras, graba todo y muestra el reproductor.
    agente_en_vivo, grabacion_en_vivo = grabar_entrenamiento()
    resumen = [e["esquivados"] for e in grabacion_en_vivo]
    print(f"Grabados {len(resumen)} episodios y {sum(len(e['pasos']) for e in grabacion_en_vivo)} pasos. "
          f"Esquivados por episodio: {resumen}")
    print(f"Al terminar: {celdas_bien_aprendidas(agente_en_vivo.Q)} de 64 celdas bien aprendidas.")
    display(pantalla_en_vivo(grabacion_en_vivo))
