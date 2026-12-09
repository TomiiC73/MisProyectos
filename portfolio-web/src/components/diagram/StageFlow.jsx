import { useEffect, useState } from "react";
import { KINDS } from "./LayeredDiagram";
import { useT } from "../../lib/i18n";

// Cantidad de columnas según el ancho: 1 (celular), 2 (tablet), 4 (escritorio). Igual que Tailwind sm/lg.
function useColumns() {
  const calc = () => (typeof window === "undefined" ? 4 : window.matchMedia("(min-width: 1024px)").matches ? 4 : window.matchMedia("(min-width: 640px)").matches ? 2 : 1);
  const [cols, setCols] = useState(calc);
  useEffect(() => {
    const qs = ["(min-width: 1024px)", "(min-width: 640px)"].map((q) => window.matchMedia(q));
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
export default function StageFlow({ stages, caption }) {
  const t = useT();
  const cols = useColumns();
  const kinds = [...new Set(stages.map((s) => s.kind))];
  return (
    <figure className="w-full">
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label={t("Leyenda")}>
        {kinds.map((k) => (
          <span key={k} className="inline-flex items-center gap-2 text-[13px] text-fg/80">
            <span className="h-3 w-3 rounded-sm" style={{ background: KINDS[k]?.color }} />
            {t(KINDS[k]?.label)}
          </span>
        ))}
      </div>
      <ol
        className="grid gap-x-10 gap-y-9 rounded-[10px] border border-line bg-surface p-4 sm:p-6 lg:p-8"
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
          return (
            <li key={s.id} className="relative" style={{ gridColumn: col + 1, gridRow: row + 1 }}>
              <div className="h-full rounded-md border border-line bg-raised py-4 pl-5 pr-4" style={{ borderLeft: `5px solid ${color}` }}>
                <h4 className="text-base font-semibold text-fg">{t(s.title)}</h4>
                {s.sub && <p className="mt-1 text-[13px] leading-snug text-fg/60">{t(s.sub)}</p>}
                <ul className="mt-3 space-y-1.5">
                  {s.items.map((it) => (
                    <li key={it.name} className="break-words font-mono text-[12.5px] leading-snug text-fg/90">
                      {t(it.name)}
                    </li>
                  ))}
                </ul>
              </div>
              {!last && endOfRow && (
                <span aria-hidden="true" className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xl leading-none text-ember-400">
                  ▾
                </span>
              )}
              {!last && !endOfRow && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 -translate-y-1/2 text-xl leading-none text-ember-400 ${reversed ? "-left-8" : "-right-8"}`}
                >
                  {reversed ? "◂" : "▸"}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {caption && <figcaption className="mt-3 text-[13px] leading-relaxed text-fg/45">{t(caption)}</figcaption>}
    </figure>
  );
}
