import { useState } from "react";
import { Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

// Puntajes públicos de la tabla "Leaderboard" de REPORTE.md.
const ENVIOS = [
  { f: "26/09", t: "OWLv2 + Grounding DINO, SAM con recorte", s: 0.7435 },
  { f: "27/09", t: "+ YOLOE, caja desde la máscara y modo LLM con diccionario", s: 0.747 },
  { f: "27/09", t: "+ solapamiento por máscara, tamaño y descripción completa", s: 0.7511 },
  { f: "27/09", t: "Ajuste del umbral de tamaño", s: 0.752 },
  { f: "05/10", t: "+ SAM 3 como cuarto detector, con sus máscaras", s: 0.7894 },
  { f: "05/10", t: "+ nuevo cálculo del score de SAM 3", s: 0.8018 },
];

export default function DeteccionDemo() {
  const t = useT();
  const [sel, setSel] = useState(ENVIOS.length - 1);
  return (
    <Panel>
      <p className="label text-fg/70">{t("Evolución del puntaje público en Kaggle")}</p>
      <div className="mt-5 flex h-56 items-end gap-2 sm:gap-4">
        {ENVIOS.map((e, i) => (
          <button key={i} type="button" onClick={() => setSel(i)} aria-pressed={sel === i} aria-label={`${e.f}: ${e.s}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[14px] font-semibold text-fg">{e.s.toFixed(4)}</span>
            <span className={`w-full rounded-t-sm transition-colors ${sel === i ? "bg-ember-400" : "bg-lagoon-400/50"}`} style={{ height: `${((e.s - 0.7) / 0.11) * 80}%` }} />
            <span className="text-[14px] text-fg/70">{e.f}</span>
          </button>
        ))}
      </div>
      <p className="mt-5 border-t border-line pt-4 text-[17.5px] text-fg" aria-live="polite">{t(ENVIOS[sel].t)}</p>
      <Note>El eje arranca en 0,70 para que se vean las diferencias. Datos de REPORTE.md; la inferencia requiere GPU y no corre en el navegador.</Note>
    </Panel>
  );
}
