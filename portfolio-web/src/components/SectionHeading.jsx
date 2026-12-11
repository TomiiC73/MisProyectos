import Reveal from "./Reveal";
import SplitReveal, { DEGRADE } from "./SplitReveal";
import { useT } from "../lib/i18n";

// Encabezado: etiqueta numerada en la columna izquierda y título
// grande a la derecha, sobre una línea fina.
export default function SectionHeading({ kicker, title, accent, children, centrado = false, degradado = false }) {
  const t = useT();
  const parts = [{ t: t(title) }];
  if (accent) parts.push({ t: t(accent), className: "text-ember-400", degrade: degradado && DEGRADE });
  return (
    <div className="mb-14 grid gap-5 border-t border-line pt-6 lg:grid-cols-12 lg:gap-8">
      {kicker && (
        <Reveal className="lg:col-span-3">
          <p className="label text-lagoon-400">{t(kicker)}</p>
        </Reveal>
      )}
      <div className={kicker ? "lg:col-span-9" : centrado ? "lg:col-span-10 lg:col-start-2" : "lg:col-span-9 lg:col-start-4"}>
        <SplitReveal inView as="h2" parts={parts} className="display text-[clamp(2.4rem,5.6vw,4.6rem)] text-fg" />
        {children && (
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-fg/65 sm:text-lg">{children}</p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
