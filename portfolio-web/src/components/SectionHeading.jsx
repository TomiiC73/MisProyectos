import Reveal from "./Reveal";
import SplitReveal from "./SplitReveal";

// Encabezado: etiqueta numerada en la columna izquierda y título
// grande a la derecha, sobre una línea fina.
export default function SectionHeading({ kicker, title, accent, children }) {
  return (
    <div className="mb-14 grid gap-5 border-t border-line pt-6 lg:grid-cols-12 lg:gap-8">
      <Reveal className="lg:col-span-3">
        <p className="label text-lagoon-400">{kicker}</p>
      </Reveal>
      <div className="lg:col-span-9">
        <SplitReveal inView as="h2" parts={accent ? [{ t: title }, { t: accent, className: "text-ember-400" }] : [{ t: title }]} className="display text-[clamp(2.4rem,5.6vw,4.6rem)] text-fg" />
        {children && (
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-fg/65 sm:text-lg">{children}</p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
