import { useEffect, useRef } from "react";
import { useT } from "../lib/i18n";

// Rama meteorológica de cierre_rampa_workflow.json, con las posiciones que tienen los nodos en n8n.
const N = {
  manual: { x: 192, y: 480, icono: "cursor", color: "#7a7d86", nombre: "Ingesta de Reporte (Manual Trigger)", disparador: true },
  evaluar: { x: 400, y: 480, icono: "code", color: "#ff9922", nombre: "Evaluar Riesgo Meteorologico" },
  switch: { x: 624, y: 480, icono: "switch", color: "#3a8fb7", nombre: "Switch Nivel de Riesgo" },
  pista: { x: 880, y: 208, icono: "telegram", color: "#2aabee", nombre: "Notificar Cierre a Operaciones de Pista" },
  trello: { x: 960, y: 400, icono: "trello", color: "#0079bf", nombre: "Crear Ticket de Mantenimiento" },
  html: { x: 1040, y: 608, icono: "code", color: "#ff9922", nombre: "Construir HTML del Reporte" },
  pdf: { x: 1264, y: 608, icono: "http", color: "#7b61ff", nombre: "Generar PDF (Gotenberg)" },
  nombrar: { x: 1488, y: 608, icono: "code", color: "#ff9922", nombre: "Nombrar Archivo PDF" },
  correo: { x: 1728, y: 512, icono: "email", color: "#2f9e8f", nombre: "Enviar Alerta a Terminal" },
  tg: { x: 1728, y: 688, icono: "telegram", color: "#2aabee", nombre: "Enviar Reporte PDF por Telegram" },
  nada: { x: 1120, y: 800, icono: "noop", color: "#7a7d86", nombre: "Sin Accion Requerida" },
};

// [origen, destino, salida del switch (0, 1, 2)]
const CABLES = [
  ["manual", "evaluar"], ["evaluar", "switch"],
  ["switch", "pista", 0], ["switch", "trello", 0], ["switch", "html", 0], ["switch", "html", 1], ["switch", "nada", 2],
  ["html", "pdf"], ["pdf", "nombrar"], ["nombrar", "correo"], ["nombrar", "tg"],
];

const LADO = 100;
const REPORTE = [["pdf"], ["nombrar"], ["correo", "tg"]];

// Tandas de ejecución según el nivel, igual que las reglas del Switch (3, 2 y el resto).
export function recorrido(nivel) {
  const inicio = [["manual"], ["evaluar"], ["switch"]];
  if (nivel === 3) return [...inicio, ["pista", "trello", "html"], ...REPORTE];
  if (nivel === 2) return [...inicio, ["html"], ...REPORTE];
  return [...inicio, ["nada"]];
}

const salidaDe = (nivel) => (nivel === 3 ? 0 : nivel === 2 ? 1 : 2);

function renglones(texto, max = 20) {
  const salida = [""];
  for (const palabra of texto.split(" ")) {
    const actual = salida[salida.length - 1];
    if (actual && `${actual} ${palabra}`.length > max) salida.push(palabra);
    else salida[salida.length - 1] = actual ? `${actual} ${palabra}` : palabra;
  }
  return salida;
}

function Icono({ tipo, color }) {
  const trazo = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const dibujo = {
    cursor: <path {...trazo} d="M6 3l12 9-5.5 1L15 19l-3 1.3-2.4-6L6 17z" />,
    code: <path {...trazo} d="M8 4C5.5 4 7 11 4 12c3 1 1.5 8 4 8M16 4c2.5 0 1 7 4 8-3 1-1.5 8-4 8" />,
    switch: <path {...trazo} d="M3 12h6l5-7h7M9 12l5 7h7M18 2l3 3-3 3M18 16l3 3-3 3" />,
    telegram: (
      <>
        <circle cx="12" cy="12" r="11" fill={color} />
        <path fill="#fff" d="M5.4 11.7l11.4-4.5c.5-.2 1 .1.8 1l-1.9 9c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.6 4.1-2.8-.9c-.6-.2-.6-.6.1-.9z" />
      </>
    ),
    trello: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="4" fill={color} />
        <rect x="5.5" y="5.5" width="5" height="12" rx="1" fill="#fff" />
        <rect x="13.5" y="5.5" width="5" height="8" rx="1" fill="#fff" />
      </>
    ),
    http: <path {...trazo} d="M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10z" />,
    email: <path {...trazo} d="M3 5h18v14H3zM3 6l9 7 9-7" />,
    noop: <path {...trazo} d="M4 12h16M14 6l6 6-6 6" />,
  }[tipo];
  return dibujo;
}

function Nodo({ id, n, estado }) {
  const t = useT();
  const borde = estado === "ok" ? "var(--n8n-ok)" : estado === "corriendo" ? "var(--n8n-marca)" : "var(--n8n-borde)";
  const r = 14;
  // El disparador tiene el lado izquierdo redondeado, como en n8n.
  const forma = n.disparador
    ? `M50 0H${LADO - r}a${r} ${r} 0 01${r} ${r}V${LADO - r}a${r} ${r} 0 01-${r} ${r}H50A50 50 0 0150 0z`
    : `M${r} 0H${LADO - r}a${r} ${r} 0 01${r} ${r}V${LADO - r}a${r} ${r} 0 01-${r} ${r}H${r}a${r} ${r} 0 01-${r}-${r}V${r}a${r} ${r} 0 01${r}-${r}z`;
  return (
    <g data-nodo={id} data-estado={estado} transform={`translate(${n.x} ${n.y})`} opacity={estado === "fuera" ? 0.45 : 1}>
      <path d={forma} fill="var(--n8n-nodo)" stroke={borde} strokeWidth={estado === "pendiente" || estado === "fuera" ? 2 : 4} />
      {estado === "corriendo" && (
        <rect x="-9" y="-9" width={LADO + 18} height={LADO + 18} rx="22" fill="none" stroke="var(--n8n-marca)" strokeWidth="4" strokeDasharray="70 60">
          <animate attributeName="stroke-dashoffset" from="0" to="-130" dur="0.7s" repeatCount="indefinite" />
        </rect>
      )}
      <svg x="26" y="26" width="48" height="48" viewBox="0 0 24 24">
        <Icono tipo={n.icono} color={n.color} />
      </svg>
      {estado === "ok" && <path d="M70 83l8 8 15-18" fill="none" stroke="var(--n8n-ok)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
      <text x={LADO / 2} y={LADO + 24} textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--n8n-texto)">
        {renglones(t(n.nombre)).map((linea, i) => (
          <tspan key={i} x={LADO / 2} dy={i ? 22 : 0}>{linea}</tspan>
        ))}
      </text>
    </g>
  );
}

export default function LienzoN8n({ nivel, paso }) {
  const t = useT();
  const caja = useRef(null);
  const tandas = recorrido(nivel);
  const camino = new Set(tandas.flat());
  const estadoDe = (id) => {
    const i = tandas.findIndex((tanda) => tanda.includes(id));
    if (i < 0) return paso < 0 ? "pendiente" : "fuera";
    return paso > i ? "ok" : paso === i ? "corriendo" : "pendiente";
  };

  // En pantallas angostas el lienzo se desplaza solo, siguiendo al nodo que corre.
  useEffect(() => {
    const el = caja.current;
    const id = tandas[paso]?.[0];
    if (!el || !id || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: ((N[id].x - 110) / 1740) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" });
  }, [paso]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={caja} className="n8n overflow-x-auto rounded-lg border border-line">
      <svg viewBox="110 170 1740 800" className="block w-full min-w-[1000px]" role="img" aria-label={t("Flujo de n8n: rama meteorológica del cierre de rampa")}>
        <defs>
          <pattern id="puntos-n8n" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.7" fill="var(--n8n-punto)" />
          </pattern>
        </defs>
        <rect x="110" y="170" width="1740" height="800" fill="var(--n8n-lienzo)" />
        <rect x="110" y="170" width="1740" height="800" fill="url(#puntos-n8n)" />

        {CABLES.map(([a, b, salida]) => {
          const x1 = N[a].x + LADO, y1 = N[a].y + (salida === undefined ? LADO / 2 : 22 + salida * 28);
          const x2 = N[b].x, y2 = N[b].y + LADO / 2;
          const tiro = Math.max(60, (x2 - x1) / 2);
          const d = `M${x1} ${y1}C${x1 + tiro} ${y1} ${x2 - tiro} ${y2} ${x2} ${y2}`;
          const usado = camino.has(a) && camino.has(b) && (salida === undefined || salida === salidaDe(nivel));
          const estado = usado ? estadoDe(b) : "pendiente";
          return (
            <g key={`${a}-${b}-${salida ?? ""}`}>
              <path d={d} fill="none" stroke={estado === "pendiente" ? "var(--n8n-cable)" : "var(--n8n-ok)"} strokeWidth="3.5" />
              <circle cx={x1} cy={y1} r="7" fill="var(--n8n-cable)" />
              <path d={`M${x2 - 14} ${y2 - 9}L${x2} ${y2}L${x2 - 14} ${y2 + 9}z`} fill={estado === "pendiente" ? "var(--n8n-cable)" : "var(--n8n-ok)"} />
              {estado === "corriendo" && (
                <circle r="9" fill="var(--n8n-ok)">
                  <animateMotion dur="0.8s" repeatCount="indefinite" path={d} />
                </circle>
              )}
              {estado === "ok" && (
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 10} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--n8n-ok)">
                  {t("1 ítem")}
                </text>
              )}
            </g>
          );
        })}

        {["3", "2", "0/1"].map((v, i) => (
          <text key={v} x={N.switch.x + LADO + 12} y={N.switch.y + 18 + i * 28} fontSize="15" fontWeight="700" fill="var(--n8n-texto)">{v}</text>
        ))}

        {Object.entries(N).map(([id, n]) => (
          <Nodo key={id} id={id} n={n} estado={estadoDe(id)} />
        ))}
      </svg>
    </div>
  );
}
