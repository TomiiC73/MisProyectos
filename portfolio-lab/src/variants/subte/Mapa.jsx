import { proyectos } from "../../content/proyectos.js";
import { COLUMNA, FILA, lineas } from "./lineas.js";

// Mapa esquemático (solo en pantallas anchas). El teclado y los lectores de pantalla usan la lista
// de estaciones de abajo, por eso el dibujo va oculto para ellos.
const W = 1100, H = 330, X0 = 160, PASO = 58, Y0 = 54, PASOY = 56, R = 15;
const x = (c) => X0 + (c - 1) * PASO;
const y = (f) => Y0 + f * PASOY;

function filasDe(p) {
  return [p.grupo, ...p.tambien].map((g) => FILA[g]);
}

function trazo(lin, x1, x2, yy, cls) {
  const base = { stroke: lin.color, strokeLinecap: lin.dash && lin.patron === "dotted" ? "round" : "butt", className: cls };
  if (lin.patron === "double") {
    return (
      <g key={lin.id} className={cls}>
        <line x1={x1} x2={x2} y1={yy - 3.5} y2={yy - 3.5} stroke={lin.color} strokeWidth="4" />
        <line x1={x1} x2={x2} y1={yy + 3.5} y2={yy + 3.5} stroke={lin.color} strokeWidth="4" />
      </g>
    );
  }
  return <line key={lin.id} x1={x1} x2={x2} y1={yy} y2={yy} strokeWidth="9" strokeDasharray={lin.dash ?? undefined} {...base} />;
}

export default function Mapa({ iluminadas, seleccion, onElegir }) {
  const hayBusqueda = iluminadas.size > 0;
  const extremos = lineas.map((l) => {
    const cols = proyectos.filter((p) => filasDe(p).includes(FILA[l.id])).map((p) => COLUMNA[p.id]);
    return { l, min: Math.min(...cols), max: Math.max(...cols), cols };
  });

  return (
    <svg className="sb-mapa" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      {extremos.map(({ l, min, max, cols }) => {
        const prendida = !hayBusqueda || proyectos.some((p) => iluminadas.has(p.id) && filasDe(p).includes(FILA[l.id]));
        const cls = "sb-trazo" + (prendida ? "" : " sb-apagada");
        return (
          <g key={l.id}>
            {trazo(l, x(min), x(max), y(FILA[l.id]), cls)}
            <text className="sb-linea-nombre" x={x(min) - 26} y={y(FILA[l.id]) + 6} textAnchor="end">
              {l.corto}
            </text>
          </g>
        );
      })}

      {proyectos.map((p) => {
        const filas = filasDe(p);
        const c = COLUMNA[p.id];
        const fMin = Math.min(...filas), fMax = Math.max(...filas);
        const principal = FILA[p.grupo];
        const prendida = iluminadas.has(p.id);
        const cls =
          "sb-est" + (prendida ? " sb-prendida" : "") + (hayBusqueda && !prendida ? " sb-tenue" : "") +
          (seleccion === p.id ? " sb-sel" : "") + (p.repo ? "" : " sb-cerrada");
        const lin = lineas.find((l) => l.id === p.grupo);
        return (
          <g key={p.id} className={cls} onClick={() => onElegir(p.id)}>
            <title>{`${COLUMNA[p.id]}. ${p.nombre}`}</title>
            {fMax > fMin && (
              <rect className="sb-capsula" x={x(c) - R} y={y(fMin) - R} width={R * 2} height={y(fMax) - y(fMin) + R * 2} rx={R} />
            )}
            {fMax === fMin && <circle className="sb-circulo" cx={x(c)} cy={y(principal)} r={R} />}
            <circle className="sb-relleno" cx={x(c)} cy={y(principal)} r={R - 5} fill={lin.color} />
            <text className="sb-num" x={x(c)} y={y(principal) + 5} textAnchor="middle" fill={lin.texto}>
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
