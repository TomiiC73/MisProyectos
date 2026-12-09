import { proyectos } from "../../data/estaciones.js";
import { COLUMNA, FILA, lineas } from "./lineas.js";
import { useT } from "../../lib/i18n";

// Mapa esquemático (solo en pantallas anchas). El teclado y los lectores de pantalla usan la lista
// de estaciones de abajo, por eso el dibujo va oculto para ellos.
const W = 1130, H = 330, X0 = 190, PASO = 58, Y0 = 54, PASOY = 56, R = 15;
const x = (c) => X0 + (c - 1) * PASO;
const y = (f) => Y0 + f * PASOY;

// Las etiquetas de línea van en una columna fija a la izquierda, fuera del paso de las estaciones.
const X_ETIQUETA = X0 - R - 14;

const filasDe = (p) => [p.grupo, ...p.tambien].map((g) => FILA[g]);

// Trazo continuo y fino con degradé del color de la línea a una versión más tenue. El degradé usa
// coordenadas absolutas porque el trazo es horizontal (su caja envolvente no tiene alto).
function Trazo({ lin, x1, x2, yy, cls }) {
  const id = `sb-g-${lin.id}`;
  return (
    <>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} x2={x2} y1="0" y2="0">
          <stop offset="0" style={{ stopColor: lin.color }} />
          <stop offset="1" style={{ stopColor: lin.color, stopOpacity: 0.4 }} />
        </linearGradient>
      </defs>
      <line className={cls} x1={x1} x2={x2} y1={yy} y2={yy} strokeWidth="4" strokeLinecap="round" stroke={`url(#${id})`} />
    </>
  );
}

export default function Mapa({ seleccion, onElegir }) {
  const t = useT();
  const extremos = lineas.map((l) => {
    const cols = proyectos.filter((p) => filasDe(p).includes(FILA[l.id])).map((p) => COLUMNA[p.id]);
    return { l, min: Math.min(...cols), max: Math.max(...cols) };
  });

  return (
    <svg className="sb-mapa" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      {extremos.map(({ l, min, max }) => {
        return (
          <g key={l.id}>
            <Trazo lin={l} x1={x(min)} x2={x(max)} yy={y(FILA[l.id])} cls="sb-trazo" />
            <line className="sb-guia" x1={X_ETIQUETA + 8} x2={x(min)} y1={y(FILA[l.id])} y2={y(FILA[l.id])} />
            <text className="sb-linea-nombre" x={X_ETIQUETA} y={y(FILA[l.id]) + 6} textAnchor="end">
              {t(l.corto)}
            </text>
          </g>
        );
      })}

      {proyectos.map((p) => {
        const filas = filasDe(p);
        const c = COLUMNA[p.id];
        const fMin = Math.min(...filas), fMax = Math.max(...filas);
        const principal = FILA[p.grupo];
        const cls = "sb-est" + (seleccion === p.id ? " sb-sel" : "") + (p.repo ? "" : " sb-cerrada");
        const lin = lineas.find((l) => l.id === p.grupo);
        return (
          <g key={p.id} className={cls} onClick={() => onElegir(p.id)}>
            <title>{`${c}. ${t(p.nombre)}`}</title>
            {fMax > fMin ? (
              <rect className="sb-capsula" x={x(c) - R} y={y(fMin) - R} width={R * 2} height={y(fMax) - y(fMin) + R * 2} rx={R} />
            ) : (
              <circle className="sb-circulo" cx={x(c)} cy={y(principal)} r={R} />
            )}
            <circle cx={x(c)} cy={y(principal)} r={R - 4} style={p.repo ? { fill: lin.color } : { fill: "var(--page)", stroke: lin.color, strokeWidth: 2 }} />
            <text className="sb-num" x={x(c)} y={y(principal) + 5} textAnchor="middle" style={{ fill: p.repo ? lin.texto : "var(--fg)" }}>
              {c}
            </text>
            {filas.filter((f) => f !== principal).map((f) => (
              <circle key={f} className="sb-trasbordo" cx={x(c)} cy={y(f)} r="4.5" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
