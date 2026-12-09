import { useEffect, useState } from "react";
import pipeline from "../diagrams/generated/pipeline.json";
import { Chip, Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

// Recorre las etapas y jobs reales del .gitlab-ci.yml. Es una animación, no una ejecución.
export default function PipelineDemo() {
  const t = useT();
  const total = pipeline.stages.length;
  const [paso, setPaso] = useState(-1);
  const corriendo = paso >= 0 && paso < total;
  useEffect(() => {
    if (!corriendo) return;
    const t = setTimeout(() => setPaso((p) => p + 1), 900);
    return () => clearTimeout(t);
  }, [paso, corriendo]);

  return (
    <Panel>
      <Chip onClick={() => setPaso(0)} disabled={corriendo}>{paso >= total ? t("Repetir recorrido") : t("Recorrer el pipeline")}</Chip>
      <ol className="mt-5 divide-y divide-line border-y border-line">
        {pipeline.stages.map((s, i) => {
          const estado = i < paso ? "✓" : i === paso ? "●" : "○";
          return (
            <li key={s.id} className={`grid gap-2 py-3 transition-opacity duration-500 sm:grid-cols-[2rem_14rem_1fr] ${i > paso && paso >= 0 ? "opacity-40" : ""}`}>
              <span aria-hidden="true" className={i < paso ? "text-[var(--k-data)]" : i === paso ? "animate-pulse text-ember-400" : "text-fg/40"}>{estado}</span>
              <span className="font-semibold text-fg">{t(s.title)}</span>
              <span className="text-[13px] leading-relaxed text-fg/65">{s.items.map((x) => t(x.name)).join(" · ")}</span>
            </li>
          );
        })}
      </ol>
      <Note>{t("Recorrido ilustrativo de las {n} etapas definidas en el repositorio; no ejecuta nada.", { n: total })}</Note>
    </Panel>
  );
}
