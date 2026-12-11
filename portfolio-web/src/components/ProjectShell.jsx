import Reveal from "./Reveal";
import Magnetic from "./Magnetic";
import { Suspense } from "react";
import { demos } from "../demos";
import { useT } from "../lib/i18n";
import Carrusel from "./Carrusel";
import VistaPrevia from "./VistaPrevia";

/**
 * Esqueleto común de la sección de un proyecto. Cada proyecto (src/projects/*)
 * es un componente propio que le pasa su contenido y su diagrama como children.
 * Los botones salen de projects.config.json: sin URL, no hay botón.
 */
export default function ProjectShell({ id, number, kicker, name, problem, stack, did, links, demoTitle = "Demostración", fotos, fotosVerticales, temario, children }) {
  const tituloFotos = fotos?.some((f) => f.video) ? "Fotos y video" : "Fotos";
  const t = useT();
  const Demo = demos[id];
  const words = t(name).split(" ");
  const lead = words.slice(0, -1).join(" ");
  const tail = words[words.length - 1];
  return (
    <article id={`proyecto-${id}`} className="pb-14 pt-12 sm:pb-20 sm:pt-16" aria-labelledby={`h-${id}`}>
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-3">
          <p aria-hidden="true" className="display text-[4.5rem] leading-none text-fg/[0.14] sm:text-[7rem]">
            {number}
          </p>
          <p className="label mt-3 text-lagoon-400">{t(kicker)}</p>
        </Reveal>

        <Reveal delay={0.05} className="lg:col-span-9">
          <h1 id={`h-${id}`} className="display text-[clamp(2rem,4.2vw,3.5rem)] text-fg">
            {lead}{" "}
            <span className="text-ember-400">{tail}</span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-[1.7] text-fg/75 sm:text-[1.3rem]">{t(problem)}</p>
          <ul className="mt-7 flex flex-wrap gap-2" aria-label={t("Stack")}>
            {stack.map((s) => (
              <li key={s} className="rounded-[3px] border border-line px-2.5 py-1.5 font-mono text-[15px] text-fg/80">
                {t(s)}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal className="mt-12 grid gap-8 border-t border-line pt-8 lg:grid-cols-12 lg:gap-8" delay={0.05}>
        <h2 className="label text-lagoon-400 lg:col-span-3">{t("Qué hice")}</h2>
        <div className="lg:col-span-9">
          <ul className="divide-y divide-line border-y border-line">
            {did.map((d, i) => (
              <li key={d} className="flex gap-5 py-3.5 text-[17.5px] leading-relaxed text-fg/85">
                <span className="label pt-[3px] text-fg/70">{String(i + 1).padStart(2, "0")}</span>
                {t(d)}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
              {!Demo && !links?.demo && <span className="pr-2 text-lg font-semibold text-fg/70">{t("Sin demo")}</span>}
              {Demo && (
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => document.getElementById(`demo-${id}`)?.scrollIntoView({ behavior: "smooth" })}
                    className="label inline-flex items-center gap-3 rounded-[3px] bg-ember-400 px-5 py-3.5 text-page"
                  >
                    {t("Probar acá")} <span aria-hidden="true">↓</span>
                  </button>
                </Magnetic>
              )}
              {links?.demo && (
                <VistaPrevia href={links.demo} imagen={`${id}-demo`}>
                  <Magnetic>
                    <a
                      href={links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="label inline-flex items-center gap-3 rounded-[3px] bg-fg px-5 py-3.5 text-page transition-colors duration-500 hover:bg-ember-400"
                    >
                      {t("Ver demo")} <span aria-hidden="true">↗</span><span className="sr-only"> {t("(se abre en una pestaña nueva)")}</span>
                    </a>
                  </Magnetic>
                </VistaPrevia>
              )}
              {links?.repo && (
                <VistaPrevia href={links.repo} imagen={`${id}-repo`}>
                  <Magnetic>
                    <a
                      href={links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="label inline-flex items-center gap-3 rounded-[3px] border border-line-strong px-5 py-3.5 text-fg transition-colors duration-500 hover:border-ember-400 hover:text-ember-300"
                    >
                      {t("Ver repositorio")} <span aria-hidden="true">↗</span><span className="sr-only"> {t("(se abre en una pestaña nueva)")}</span>
                    </a>
                  </Magnetic>
                </VistaPrevia>
              )}
          </div>
        </div>
      </Reveal>

      {temario && (
        <section className="mt-14" aria-label={t("Temario de la charla")}>
          <h2 className="label mb-5 flex items-center gap-4 text-fg/70">
            {t("Temario de la charla")}
            <span className="h-px flex-1 bg-line" />
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {temario.map((punto, i) => (
              <li key={punto} className="rounded-[10px] border border-line bg-surface p-5">
                <span aria-hidden="true" className="display block text-3xl text-ember-400">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 text-lg font-semibold leading-snug text-fg">{t(punto)}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {fotos && (
        <section id={`fotos-${id}`} className="ancho mt-14 scroll-mt-20" aria-label={t(tituloFotos)}>
          <h2 className="label mb-5 flex items-center gap-4 text-fg/70">
            {t(tituloFotos)}
            <span className="h-px flex-1 bg-line" />
          </h2>
          <Carrusel fotos={fotos} label={tituloFotos} vertical={fotosVerticales} />
        </section>
      )}

      {Demo && (
        <section id={`demo-${id}`} className="mt-14 scroll-mt-20" aria-label={t(demoTitle)}>
          <h2 className="label mb-4 flex items-center gap-4 text-fg/70">
            {t(demoTitle)}
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </h2>
          <Suspense fallback={<p className="text-fg/70">{t("Cargando demo…")}</p>}>
            <Demo />
          </Suspense>
        </section>
      )}

      <Reveal className="mt-14" delay={0.05}>
        <h2 className="label mb-4 flex items-center gap-4 text-fg/70">
          {t("Estructura del proyecto")}
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
        </h2>
        {children}
      </Reveal>
    </article>
  );
}
