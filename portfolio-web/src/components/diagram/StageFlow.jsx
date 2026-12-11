import { useEffect, useState } from "react";
import { KINDS } from "./LayeredDiagram";
import { useT } from "../../lib/i18n";

// Cantidad de columnas según el ancho: 1 (celular), 2 (tablet), 4 (escritorio). Igual que Tailwind sm/xl.
function useColumns() {
  const calc = () => (typeof window === "undefined" ? 4 : window.matchMedia("(min-width: 1280px)").matches ? 4 : window.matchMedia("(min-width: 640px)").matches ? 2 : 1);
  const [cols, setCols] = useState(calc);
  useEffect(() => {
    const qs = ["(min-width: 1280px)", "(min-width: 640px)"].map((q) => window.matchMedia(q));
    const on = () => setCols(calc());
    qs.forEach((q) => q.addEventListener("change", on));
    return () => qs.forEach((q) => q.removeEventListener("change", on));
  }, []);
  return cols;
}

/**
 * Diagrama de un pipeline secuencial (etapa 1 -> 2 -> ... -> N).
 * Se lee en "S" (serpiente): la primera fila va de izquierda a derecha, la
 * siguiente de derecha a izquierda, y así. Cada flecha apunta a la etapa
 * siguiente, también al saltar de fila (▾ debajo de la última de la fila).
 */
// Línea con punta que une una etapa con la siguiente, hacia "der", "izq" o "abajo".
function Union({ hacia }) {
  const lugar = { der: "left-full top-1/2 h-[3px] w-14 -translate-y-1/2", izq: "right-full top-1/2 h-[3px] w-14 -translate-y-1/2", abajo: "left-1/2 top-full h-14 w-[3px] -translate-x-1/2" }[hacia];
  const punta = {
    der: "right-0 top-1/2 -translate-y-1/2 border-y-[7px] border-l-[10px] border-y-transparent border-l-[var(--arrow)]",
    izq: "left-0 top-1/2 -translate-y-1/2 border-y-[7px] border-r-[10px] border-y-transparent border-r-[var(--arrow)]",
    abajo: "bottom-0 left-1/2 -translate-x-1/2 border-x-[7px] border-t-[10px] border-x-transparent border-t-[var(--arrow)]",
  }[hacia];
  return (
    <span aria-hidden="true" className={`absolute bg-[var(--arrow)] ${lugar}`}>
      <span className={`absolute h-0 w-0 ${punta}`} />
    </span>
  );
}

const tinte = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/**
 * Diagrama de un pipeline secuencial (etapa 1 -> 2 -> ... -> N).
 * Se lee en "S" (serpiente): la primera fila va de izquierda a derecha, la
 * siguiente de derecha a izquierda, y así. Cada flecha apunta a la etapa
 * siguiente, también al saltar de fila (hacia abajo desde la última de la fila).
 */
export default function StageFlow({ stages }) {
  const t = useT();
  const cols = useColumns();
  const kinds = [...new Set(stages.map((s) => s.kind))];
  return (
    <figure className="ancho w-full">
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label={t("Leyenda")}>
        {kinds.map((k) => (
          <span key={k} className="inline-flex items-center gap-2 text-base text-fg/80">
            <span className="h-3.5 w-3.5 rounded-sm" style={{ background: KINDS[k]?.color }} />
            {t(KINDS[k]?.label)}
          </span>
        ))}
      </div>
      <ol
        className="grid gap-14 rounded-[14px] border border-line bg-surface p-4 sm:p-6 lg:p-10"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {stages.map((s, i) => {
          const color = KINDS[s.kind]?.color ?? "var(--k-service)";
          const last = i === stages.length - 1;
          const row = Math.floor(i / cols);
          const pos = i % cols;
          const reversed = row % 2 === 1;
          const col = reversed ? cols - 1 - pos : pos;
          const endOfRow = pos === cols - 1;
          const nombre = t(s.title).replace(/^\d+\.\s*/, "");
          return (
            <li key={s.id} className="relative" style={{ gridColumn: col + 1, gridRow: row + 1 }}>
              <div className="h-full overflow-hidden rounded-xl border bg-page shadow-[0_14px_32px_-22px_rgb(0_0_0/0.45)]" style={{ borderColor: tinte(color, 55) }}>
                <div className="flex items-center gap-3 px-4 py-4" style={{ background: tinte(color, 15), borderBottom: `3px solid ${color}` }}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-extrabold text-page" style={{ background: color }}>
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-lg font-bold leading-snug text-fg [overflow-wrap:anywhere] xl:text-xl">{nombre}</h4>
                    {s.sub && <p className="mt-0.5 text-[14.5px] leading-snug text-fg/75">{t(s.sub)}</p>}
                  </div>
                </div>
                <ul className="flex flex-col gap-2 p-4">
                  {s.items.map((it) => (
                    <li key={it.name} className="flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2 text-[14.5px] leading-snug text-fg/90">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{t(it.name)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {!last && <Union hacia={endOfRow ? "abajo" : reversed ? "izq" : "der"} />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
