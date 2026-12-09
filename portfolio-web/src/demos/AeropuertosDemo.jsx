import { useState } from "react";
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
      <span className="flex justify-between text-[14px] text-fg/70">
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
  return (
    <Panel>
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([n, p]) => (
          <Chip key={n} active={p === clima} onClick={() => setClima(p)}>{t(n)}</Chip>
        ))}
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <Slider label="Viento sostenido" unit="kt" max={60} value={clima.viento} onChange={set("viento")} />
          <Slider label="Ráfaga" unit="kt" max={70} value={clima.rafaga} onChange={set("rafaga")} />
          <Slider label="Visibilidad" unit="m" max={9999} step={100} value={clima.visibilidad} onChange={set("visibilidad")} />
          <div className="flex flex-wrap gap-2">
            <Chip active={clima.tormenta} onClick={() => set("tormenta")(!clima.tormenta)}>Actividad eléctrica</Chip>
            <Chip active={clima.windshear} onClick={() => set("windshear")(!clima.windshear)}>Windshear</Chip>
          </div>
        </div>
        <div aria-live="polite" className="flex flex-col justify-center rounded-md border border-line p-6" style={{ borderLeft: `8px solid ${COLORES[nivel]}` }}>
          <p className="label text-fg/55">{t("Nivel de riesgo")}</p>
          <p className="mt-2 text-7xl font-bold tracking-[-0.05em] text-fg">{nivel}</p>
          <p className="mt-1 text-2xl font-semibold text-fg">{t(NIVELES[nivel])}</p>
          <p className="mt-4 text-[14px] text-fg/60">
            {nivel >= 2 ? t("El workflow genera el reporte y avisa a las áreas.") : t("Sin cierre: la operación continúa.")}
          </p>
        </div>
      </div>
      <Note>{t("Simulación en el navegador con los umbrales reales del workflow (ráfaga {rafaga} kt, viento {viento} kt, visibilidad {vis} m). No consulta APIs ni envía avisos.", { rafaga: RAFAGA, viento: SOSTENIDO, vis: VISIBILIDAD })}</Note>
    </Panel>
  );
}
