// Pinceladas de resaltador, una distinta por botón: un cuerpo de pintura con puntas desparejas y,
// encima, las vetas que dejan las cerdas. Se generan con semilla fija, así no cambian entre recargas.
const azar = (semilla) => () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const n = (v) => Math.round(v * 10) / 10;

// colores (izquierda y derecha), inclinación en grados, cuánto se deshilachan las puntas
const ESTILOS = [
  { semilla: 7, colores: ["#ffe814", "#ffd400"], giro: -1.6, flecos: 11 },
  { semilla: 23, colores: ["#ffd814", "#ffab00"], giro: 1.2, flecos: 15 },
  { semilla: 51, colores: ["#fff21f", "#ffc800"], giro: -0.5, flecos: 8 },
  { semilla: 94, colores: ["#ffc400", "#ffe11a"], giro: 1.8, flecos: 13 },
];

// Lienzo de 120 x 40.
const PINCELADAS = ESTILOS.map(({ semilla, colores, giro, flecos }) => {
  const r = azar(semilla);
  const filas = 9;
  const alto = (i) => 6 + (28 * i) / filas;
  const puntas = (base, signo) => Array.from({ length: filas + 1 }, (_, i) => [base + signo * r() * flecos, alto(i)]);
  const izq = puntas(4, 1);
  const der = puntas(116, -1);
  const cuerpo = `M${[...izq, ...der.reverse()].map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
  const vetas = Array.from({ length: 13 }, (_, i) => {
    const borde = i < 3 || i > 9; // las de arriba y abajo quedan más sueltas
    const y = 4 + (32 * i) / 12 + (r() - 0.5) * 2;
    return {
      x1: n(r() * (borde ? 24 : 12)),
      x2: n(120 - r() * (borde ? 24 : 12)),
      y: n(y),
      ancho: n(0.8 + r() * (borde ? 1.6 : 2.8)),
      opacidad: n(0.45 + r() * 0.5),
      curva: n((r() - 0.5) * 3),
    };
  });
  // vetas claras donde la cerda quedó seca
  const brillos = Array.from({ length: 5 }, (_, i) => {
    const x1 = i % 2 ? 4 + r() * 20 : 60 + r() * 30;
    return { x1: n(x1), x2: n(Math.min(118, x1 + 22 + r() * 36)), y: n(9 + i * 5.4 + (r() - 0.5) * 2), ancho: n(0.5 + r() * 0.9), opacidad: n(0.35 + r() * 0.35) };
  });
  return { cuerpo, vetas, brillos, colores, giro };
});

// Cada pincelada como imagen de fondo: así la puede llevar el resaltado que se desliza entre pestañas.
// La dibuja la clase .pincelada (index.css).
const ESTILOS_CSS = PINCELADAS.map(({ cuerpo, vetas, brillos, colores, giro }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40" preserveAspectRatio="none"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="0"><stop offset="0" stop-color="${colores[0]}"/><stop offset="1" stop-color="${colores[1]}"/></linearGradient></defs><path d="${cuerpo}" fill="url(#g)"/>${vetas
    .map((v) => `<path d="M${v.x1} ${v.y}Q60 ${v.y + v.curva} ${v.x2} ${v.y}" fill="none" stroke="url(#g)" stroke-width="${v.ancho}" stroke-opacity="${v.opacidad}"/>`)
    .join("")}${brillos.map((b) => `<path d="M${b.x1} ${b.y}H${b.x2}" stroke="#fff" stroke-width="${b.ancho}" stroke-opacity="${b.opacidad}"/>`).join("")}</svg>`;
  return { "--pincelada": `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, "--giro": `${giro}deg` };
});

export const pincelada = (i) => ESTILOS_CSS[Math.max(i, 0) % ESTILOS_CSS.length];
