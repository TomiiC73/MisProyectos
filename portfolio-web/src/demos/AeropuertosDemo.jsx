import { useEffect, useState } from "react";
import LienzoN8n, { recorrido } from "./LienzoN8n";
import { Chip, Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

// Mismas reglas y umbrales que el nodo "Evaluar Riesgo Meteorologico" (evaluar_riesgo.js).
const RAFAGA = 45, SOSTENIDO = 30, VISIBILIDAD = 1500;
const NIVELES = ["Operación normal", "Monitoreo activo", "Alerta: preparar cierre", "Cierre de rampa"];
const COLORES = ["var(--k-data)", "var(--k-service)", "var(--k-client)", "var(--k-risk)"];

function evaluar({ viento, rafaga, visibilidad, tormenta, windshear }) {
  if (tormenta && (rafaga >= RAFAGA || windshear)) return 3;
  if (tormenta || rafaga >= RAFAGA || visibilidad <= VISIBILIDAD) return 2;
  if (viento >= SOSTENIDO) return 1;
  return 0;
}

const PRESETS = {
  "Día despejado": { viento: 8, rafaga: 12, visibilidad: 9999, tormenta: false, windshear: false },
  "Viento fuerte": { viento: 33, rafaga: 40, visibilidad: 8000, tormenta: false, windshear: false },
  "Niebla": { viento: 4, rafaga: 6, visibilidad: 900, tormenta: false, windshear: false },
  "Tormenta (caso de prueba)": { viento: 38, rafaga: 52, visibilidad: 3000, tormenta: true, windshear: true },
};

function Slider({ label, value, unit, max, step = 1, onChange }) {
  const t = useT();
  return (
    <label className="block">
      <span className="flex justify-between text-[16px] text-fg/70">
        {t(label)}
        <strong className="text-fg">{value} {unit}</strong>
      </span>
      <input type="range" min="0" max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[var(--ember)]" />
    </label>
  );
}

export default function AeropuertosDemo() {
  const t = useT();
  const [clima, setClima] = useState(PRESETS["Tormenta (caso de prueba)"]);
  const set = (k) => (v) => setClima((c) => ({ ...c, [k]: v }));
  const nivel = evaluar(clima);
  const [paso, setPaso] = useState(-1);
  const total = recorrido(nivel).length;
  const corriendo = paso >= 0 && paso < total;

  // Al cambiar el clima, el lienzo vuelve a quedar sin ejecutar.
  useEffect(() => setPaso(-1), [clima]);
  useEffect(() => {
    if (!corriendo) return;
    const timer = setTimeout(() => setPaso(paso + 1), 900);
    return () => clearTimeout(timer);
  }, [paso, corriendo]);

  return (
    <div className="ancho">
    <Panel>
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([n, p]) => (
          <Chip key={n} active={p === clima} onClick={() => setClima(p)}>{t(n)}</Chip>
        ))}
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <Slider label="Viento sostenido" unit="kt" max={60} value={clima.viento} onChange={set("viento")} />
        <Slider label="Ráfaga" unit="kt" max={70} value={clima.rafaga} onChange={set("rafaga")} />
        <Slider label="Visibilidad" unit="m" max={9999} step={100} value={clima.visibilidad} onChange={set("visibilidad")} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Chip active={clima.tormenta} onClick={() => set("tormenta")(!clima.tormenta)}>Actividad eléctrica</Chip>
        <Chip active={clima.windshear} onClick={() => set("windshear")(!clima.windshear)}>Windshear</Chip>
        <button type="button" onClick={() => setPaso(0)} disabled={corriendo} className="ml-auto rounded-md bg-[#d9472f] px-5 py-3 text-[17px] font-bold text-white transition-transform hover:scale-[1.03] disabled:opacity-60">
          <span aria-hidden="true">▶ </span>{corriendo ? t("Ejecutando…") : t("Ejecutar workflow")}
        </button>
      </div>
      <div className="mt-4">
        <LienzoN8n nivel={nivel} paso={paso} />
      </div>
      <div aria-live="polite" className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-md border border-line p-4" style={{ borderLeft: `8px solid ${COLORES[nivel]}` }}>
        <p className="text-4xl font-bold tracking-[-0.05em] text-fg">{nivel}</p>
        <div>
          <p className="text-xl font-semibold text-fg">{t("Nivel de riesgo")}: {t(NIVELES[nivel])}</p>
          <p className="text-[16px] text-fg/70">{nivel >= 2 ? t("El workflow genera el reporte y avisa a las áreas.") : t("Sin cierre: la operación continúa.")}</p>
        </div>
      </div>
      <Note>{t("Simulación en el navegador con los umbrales reales del workflow (ráfaga {rafaga} kt, viento {viento} kt, visibilidad {vis} m). No consulta APIs ni envía avisos.", { rafaga: RAFAGA, viento: SOSTENIDO, vis: VISIBILIDAD })}</Note>
    </Panel>
    </div>
  );
}
