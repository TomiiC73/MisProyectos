import { KINDS } from "./LayeredDiagram";

/**
 * Diagrama de un pipeline secuencial (etapa 1 -> 2 -> ... -> N).
 * Escritorio: grilla de 4 columnas leída en "S"; celular: una columna.
 * Cada tarjeta lleva el número de etapa y las flechas son el propio orden.
 */
export default function StageFlow({ stages, caption }) {
  const kinds = [...new Set(stages.map((s) => s.kind))];
  return (
    <figure className="w-full">
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label="Leyenda">
        {kinds.map((k) => (
          <span key={k} className="inline-flex items-center gap-2 text-[13px] text-fg/80">
            <span className="h-3 w-3 rounded-sm" style={{ background: KINDS[k]?.color }} />
            {KINDS[k]?.label}
          </span>
        ))}
      </div>
      <ol className="grid gap-x-10 gap-y-9 rounded-[10px] border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4 lg:p-8">
        {stages.map((s, i) => {
          const color = KINDS[s.kind]?.color ?? "var(--k-service)";
          const last = i === stages.length - 1;
          return (
            <li key={s.id} className="relative">
              <div className="h-full rounded-md border border-line bg-raised py-4 pl-5 pr-4" style={{ borderLeft: `5px solid ${color}` }}>
                <h4 className="text-base font-semibold text-fg">{s.title}</h4>
                {s.sub && <p className="mt-1 text-[13px] leading-snug text-fg/60">{s.sub}</p>}
                <ul className="mt-3 space-y-1.5">
                  {s.items.map((it) => (
                    <li key={it.name} className="break-words font-mono text-[12.5px] leading-snug text-fg/90">
                      {it.name}
                    </li>
                  ))}
                </ul>
              </div>
              {!last && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xl leading-none text-ember-400 sm:hidden"
                >
                  ▾
                </span>
              )}
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute -right-8 top-1/2 hidden -translate-y-1/2 text-xl leading-none text-ember-400 sm:block ${
                    (i + 1) % 4 === 0 ? "lg:hidden" : ""
                  } ${(i + 1) % 2 === 0 ? "sm:max-lg:hidden" : ""}`}
                >
                  ▸
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {caption && <figcaption className="mt-3 text-[13px] leading-relaxed text-fg/45">{caption}</figcaption>}
    </figure>
  );
}
