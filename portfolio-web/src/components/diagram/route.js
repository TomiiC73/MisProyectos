// Ruteo ortogonal de las flechas de LayeredDiagram. Los tramos verticales van solo por los canales
// entre columnas y las flechas que saltan una columna bajan a un carril libre debajo de las tarjetas,
// así ninguna cruza una tarjeta. Después se prueban cambios de orden para reducir los cruces.

export const CARRIL = 16; // separación entre carriles inferiores
export const RADIO = 7;

// Cuánto espacio hay que reservar debajo del diagrama.
export function espacioCarriles(edges, capaDe) {
  const saltos = edges.filter((e) => Math.abs(capaDe(e.from) - capaDe(e.to)) > 1).length;
  return saltos ? 12 + saltos * CARRIL : 0;
}

const centro = (r) => (r.t + r.b) / 2;

function plan(rects, edges, capaDe) {
  const izq = [], der = [];
  for (const [id, r] of Object.entries(rects)) {
    const c = capaDe(id);
    izq[c] = Math.min(izq[c] ?? Infinity, r.l);
    der[c] = Math.max(der[c] ?? -Infinity, r.r);
  }
  const piso = Math.max(...Object.values(rects).map((r) => r.b));
  const canal = (c) => [der[c], izq[c + 1] ?? der[c] + 32];

  const aristas = edges.map((e) => {
    const la = capaDe(e.from), lb = capaDe(e.to);
    const ladoA = la <= lb ? "r" : "l";
    const ladoB = la < lb ? "l" : "r";
    const canalA = la <= lb ? la : la - 1;
    const canalB = la < lb ? lb - 1 : lb;
    return { ...e, ladoA, ladoB, canalA, canalB, salta: canalA !== canalB };
  });

  const puertos = {}, canales = {}, bajos = [];
  aristas.forEach((a, i) => {
    const bajo = piso + 1;
    (puertos[`${a.from}|${a.ladoA}`] ??= []).push({ i, punta: "A", hacia: a.salta ? bajo : centro(rects[a.to]) });
    (puertos[`${a.to}|${a.ladoB}`] ??= []).push({ i, punta: "B", hacia: a.salta ? bajo : centro(rects[a.from]) });
    (canales[a.canalA] ??= []).push(`${i}A`);
    if (a.salta) {
      (canales[a.canalB] ??= []).push(`${i}B`);
      bajos.push(i);
    }
  });
  Object.values(puertos).forEach((l) => l.sort((x, y) => x.hacia - y.hacia));
  return { aristas, puertos, canales, bajos, canal, piso };
}

function trazar(rects, p, corrimiento) {
  const y = {};
  for (const [clave, lista] of Object.entries(p.puertos)) {
    const r = rects[clave.split("|")[0]];
    const margen = Math.min(22, (r.b - r.t) * 0.2);
    lista.forEach((pu, k) => {
      const base = lista.length === 1 ? centro(r) : r.t + margen + ((r.b - r.t - 2 * margen) * k) / (lista.length - 1);
      y[`${pu.i}${pu.punta}`] = base + (corrimiento[`${pu.i}${pu.punta}`] ?? 0);
    });
  }
  const x = {};
  for (const [c, lista] of Object.entries(p.canales)) {
    const [x0, x1] = p.canal(Number(c));
    const margen = Math.min(22, (x1 - x0) * 0.25);
    lista.forEach((clave, k) => (x[clave] = x0 + margen + ((x1 - x0 - 2 * margen) * (k + 0.5)) / lista.length));
  }
  return p.aristas.map((a, i) => {
    const ra = rects[a.from], rb = rects[a.to];
    const p0 = [a.ladoA === "r" ? ra.r : ra.l, y[`${i}A`]];
    const p3 = [a.ladoB === "r" ? rb.r : rb.l, y[`${i}B`]];
    const xa = x[`${i}A`];
    if (!a.salta) return [p0, [xa, p0[1]], [xa, p3[1]], p3];
    const bus = p.piso + 16 + p.bajos.indexOf(i) * CARRIL;
    const xb = x[`${i}B`];
    return [p0, [xa, p0[1]], [xa, bus], [xb, bus], [xb, p3[1]], p3];
  });
}

// Cruces pesan 100; dos tramos encimados, 1000.
function costo(lineas) {
  const tramos = [];
  let total = 0;
  lineas.forEach((l, i) => {
    for (let k = 1; k < l.length; k++) {
      const [x1, y1] = l[k - 1], [x2, y2] = l[k];
      const largo = Math.abs(x2 - x1) + Math.abs(y2 - y1);
      if (largo < 0.5) continue;
      total += largo * 0.01;
      tramos.push({ i, h: Math.abs(y2 - y1) < 0.5, xa: Math.min(x1, x2), xb: Math.max(x1, x2), ya: Math.min(y1, y2), yb: Math.max(y1, y2) });
    }
  });
  for (let a = 0; a < tramos.length; a++) {
    for (let b = a + 1; b < tramos.length; b++) {
      const s = tramos[a], t = tramos[b];
      if (s.i === t.i) continue;
      if (s.h !== t.h) {
        const h = s.h ? s : t, v = s.h ? t : s;
        if (v.xa > h.xa + 0.5 && v.xa < h.xb - 0.5 && h.ya > v.ya + 0.5 && h.ya < v.yb - 0.5) total += 100;
      } else if (s.h) {
        if (Math.abs(s.ya - t.ya) < 9 && Math.min(s.xb, t.xb) - Math.max(s.xa, t.xa) > 1) total += 1000;
      } else if (Math.abs(s.xa - t.xa) < 7 && Math.min(s.yb, t.yb) - Math.max(s.ya, t.ya) > 1) total += 1000;
    }
  }
  return total;
}

function ordenar(rects, p) {
  const corrimiento = {};
  let mejor = costo(trazar(rects, p, corrimiento));
  const listas = [...Object.values(p.puertos), ...Object.values(p.canales), p.bajos];
  const claves = Object.values(p.puertos).flatMap((l) => l.map((pu) => `${pu.i}${pu.punta}`));
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const antes = mejor;
    for (const l of listas) {
      for (let a = 0; a < l.length; a++) {
        for (let b = a + 1; b < l.length; b++) {
          [l[a], l[b]] = [l[b], l[a]];
          const c = costo(trazar(rects, p, corrimiento));
          if (c < mejor - 0.01) mejor = c;
          else [l[a], l[b]] = [l[b], l[a]];
        }
      }
    }
    for (const k of claves) {
      for (const d of [0, -12, 12]) {
        const previo = corrimiento[k] ?? 0;
        if (d === previo) continue;
        corrimiento[k] = d;
        const c = costo(trazar(rects, p, corrimiento));
        if (c < mejor - 0.5) mejor = c;
        else corrimiento[k] = previo;
      }
    }
    if (mejor >= antes - 0.01) break;
  }
  return trazar(rects, p, corrimiento);
}

// Polilínea a path con las esquinas redondeadas.
function aPath(puntos) {
  const l = puntos.filter((p, k) => !k || Math.hypot(p[0] - puntos[k - 1][0], p[1] - puntos[k - 1][1]) > 0.5);
  let d = `M ${l[0][0]} ${l[0][1]}`;
  for (let k = 1; k < l.length - 1; k++) {
    const [a, b, c] = [l[k - 1], l[k], l[k + 1]];
    const r1 = Math.hypot(b[0] - a[0], b[1] - a[1]), r2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(RADIO, r1 / 2, r2 / 2);
    d += ` L ${b[0] - ((b[0] - a[0]) * r) / r1} ${b[1] - ((b[1] - a[1]) * r) / r1}`;
    d += ` Q ${b[0]} ${b[1]} ${b[0] + ((c[0] - b[0]) * r) / r2} ${b[1] + ((c[1] - b[1]) * r) / r2}`;
  }
  const fin = l[l.length - 1];
  return `${d} L ${fin[0]} ${fin[1]}`;
}

function distancia([px, py], [x1, y1], [x2, y2]) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - x1 - t * dx, py - y1 - t * dy);
}

// El número de cada flecha va sobre ella, donde más lejos quede de los otros números y de las otras líneas.
function numerar(lineas, rects) {
  const puestos = [];
  const cajas = Object.values(rects);
  return lineas.map((l, i) => {
    let largo = 0;
    const tramos = l.slice(1).map((b, k) => {
      const a = l[k], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t = { a, b, d, desde: largo };
      largo += d;
      return t;
    });
    let mejor = l[0], nota = -Infinity;
    for (let s = 8; s <= largo - 18; s += 3) {
      const t = tramos.find((x) => s <= x.desde + x.d) ?? tramos[tramos.length - 1];
      const f = t.d ? (s - t.desde) / t.d : 0;
      const pt = [t.a[0] + (t.b[0] - t.a[0]) * f, t.a[1] + (t.b[1] - t.a[1]) * f];
      const aNumero = Math.min(40, ...puestos.map((q) => Math.hypot(q[0] - pt[0], q[1] - pt[1]) - 24));
      const aLinea = Math.min(
        20,
        ...lineas.flatMap((o, j) => (j === i ? [] : o.slice(1).map((b, k) => distancia(pt, o[k], b) - 12))),
      );
      const aCaja = Math.min(0, ...cajas.map((r) => Math.max(r.l - pt[0], pt[0] - r.r, r.t - pt[1], pt[1] - r.b) - 12));
      const v = Math.min(aNumero, 0) * 20 + Math.min(aLinea, 0) * 6 + aCaja * 3 + Math.min(aNumero, aLinea) + (s / largo) * 4;
      if (v > nota) {
        nota = v;
        mejor = pt;
      }
    }
    puestos.push(mejor);
    return { x: mejor[0], y: mejor[1] };
  });
}

export function rutear(rects, edges, capaDe) {
  const validas = edges.filter((e) => rects[e.from] && rects[e.to]);
  if (validas.length !== edges.length) return [];
  const lineas = ordenar(rects, plan(rects, edges, capaDe));
  const numeros = numerar(lineas, rects);
  return lineas.map((l, i) => ({ d: aPath(l), badge: numeros[i], dashed: !!edges[i].dashed }));
}
