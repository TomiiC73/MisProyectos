import { useEffect, useRef, useState } from "react";
import pipeline from "../diagrams/generated/pipeline.json";
import { Chip, Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

const ETAPAS = pipeline.stages;

// Ícono de estado como en GitLab: tilde verde, aro que gira o círculo vacío.
function Estado({ estado, className = "h-5 w-5" }) {
  if (estado === "ok")
    return (
      <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-[var(--k-data)] ${className}`}>
        <svg viewBox="0 0 12 12" className="h-3/5 w-3/5">
          <path d="M2 6.5 L4.8 9 L10 3.5" fill="none" stroke="var(--page)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  if (estado === "corriendo")
    return <span aria-hidden="true" className={`shrink-0 animate-spin rounded-full border-[3px] border-[var(--k-service)] border-t-transparent motion-reduce:animate-none ${className}`} />;
  return <span aria-hidden="true" className={`shrink-0 rounded-full border-2 border-line-strong ${className}`} />;
}

// Recorre las etapas y jobs reales del .gitlab-ci.yml. Es una animación, no una ejecución:
// las etapas van una tras otra y, dentro de cada una, los jobs corren juntos y terminan de a uno.
export default function PipelineDemo() {
  const t = useT();
  const total = ETAPAS.length;
  const [{ etapa, hechos }, setPaso] = useState({ etapa: -1, hechos: 0 });
  const corriendo = etapa >= 0 && etapa < total;
  const lista = useRef(null);

  useEffect(() => {
    if (!corriendo) return;
    const quedan = hechos < ETAPAS[etapa].items.length;
    const timer = setTimeout(() => setPaso(quedan ? { etapa, hechos: hechos + 1 } : { etapa: etapa + 1, hechos: 0 }), quedan ? (hechos ? 320 : 800) : 450);
    return () => clearTimeout(timer);
  }, [etapa, hechos, corriendo]);

  // Si las etapas no entran a lo ancho, la vista acompaña a la que está corriendo.
  useEffect(() => {
    const cont = lista.current;
    const actual = cont?.children[Math.min(etapa, total - 1)];
    if (actual) cont.scrollTo({ left: actual.offsetLeft - (cont.clientWidth - actual.offsetWidth) / 2, behavior: "smooth" });
  }, [etapa, total]);

  const estadoEtapa = (i) => (i < etapa ? "ok" : i === etapa ? "corriendo" : "pendiente");
  const estadoJob = (i, j) => (i < etapa || (i === etapa && j < hechos) ? "ok" : i === etapa ? "corriendo" : "pendiente");
  const corto = (nombre, etapaId) => (nombre.startsWith(`${etapaId}:`) ? nombre.slice(etapaId.length + 1) : nombre.split(":").pop());

  return (
    <div className="ancho">
    <Panel>
      <div className="flex flex-wrap items-center gap-4">
        <Chip onClick={() => setPaso({ etapa: 0, hechos: 0 })} disabled={corriendo}>{etapa >= total ? t("Repetir recorrido") : t("Recorrer el pipeline")}</Chip>
        <span className="flex items-center gap-2 text-base font-semibold text-fg" aria-live="polite">
          <Estado estado={etapa >= total ? "ok" : corriendo ? "corriendo" : "pendiente"} />
          {Math.max(0, Math.min(etapa, total))} / {total}
          <span className="sr-only">{corriendo ? ETAPAS[etapa].title : ""}</span>
        </span>
      </div>

      <ol ref={lista} className="relative mt-6 flex flex-col md:flex-row md:overflow-x-auto md:pb-4">
        {ETAPAS.map((s, i) => {
          const nombre = t(s.title).replace(/^\d+\.\s*/, "");
          const id = s.title.replace(/^\d+\.\s*/, "");
          const estado = estadoEtapa(i);
          return (
            <li key={s.id} className="flex flex-col md:flex-1 md:flex-row">
              <div className="min-w-0 flex-1 md:min-w-[8.75rem]">
                <h3 className={`flex h-12 items-center gap-2 rounded-lg border px-3 text-[15px] font-bold transition-colors duration-500 ${estado === "ok" ? "border-[var(--k-data)] text-fg" : estado === "corriendo" ? "border-[var(--k-service)] text-fg" : "border-line text-fg/70"}`}>
                  <Estado estado={estado} />
                  <span className="min-w-0 leading-tight">{nombre}</span>
                </h3>
                <ul className="mt-3 flex flex-col gap-2">
                  {s.items.map((job, j) => (
                    <li
                      key={job.name}
                      title={job.name}
                      className={`flex items-center gap-2 rounded-full border bg-page py-2 pl-2 pr-3 text-[14px] transition-all duration-500 ${estadoJob(i, j) === "pendiente" ? "border-line text-fg/70" : "border-line-strong text-fg shadow-[0_6px_14px_-10px_rgb(0_0_0/0.5)]"}`}
                    >
                      <Estado estado={estadoJob(i, j)} />
                      <span aria-hidden="true" className="min-w-0 [overflow-wrap:anywhere]">{corto(job.name, id)}</span>
                      <span className="sr-only">{job.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {i < total - 1 && (
                <span aria-hidden="true" className={`mx-auto my-2 h-6 w-[3px] shrink-0 rounded-full transition-colors duration-500 md:mx-0.5 md:mb-0 md:mt-[1.4rem] md:h-[3px] md:w-4 ${i < etapa ? "bg-[var(--k-data)]" : "bg-line-strong"}`} />
              )}
            </li>
          );
        })}
      </ol>
      <Note>{t("Recorrido ilustrativo de las {n} etapas definidas en el repositorio; no ejecuta nada.", { n: total })}</Note>
    </Panel>
    </div>
  );
}
