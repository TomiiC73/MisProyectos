import { motion } from "framer-motion";
import { projects } from "../projects";
import { linksFor } from "../lib/useProjectsConfig";
import { useT } from "../lib/i18n";
import LangSwitch from "./LangSwitch";

// Página de UN proyecto: su componente propio (src/projects/*) + navegación
// anterior / siguiente. El diagrama y los botones viven dentro del componente.
export default function ProjectPage({ id, config }) {
  const t = useT();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx < 0) {
    return (
      <main className="wrap pt-28 pb-24">
        <p className="display text-5xl text-fg">{t("Proyecto no encontrado")}</p>
        <a href="#proyectos" className="label link-draw mt-6 inline-block text-lagoon-400">← {t("Volver a los proyectos")}</a>
      </main>
    );
  }
  const { Component } = projects[idx];
  const prev = projects[idx - 1];
  const next = projects[idx + 1];

  return (
    <motion.main
      key={id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="wrap pt-24 sm:pt-28"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a href="#/proyectos" className="label link-draw inline-flex items-center gap-2 pb-1 text-lagoon-400 hover:text-lagoon-300">
          <span aria-hidden="true">←</span> {t("Todos los proyectos")}
        </a>
        <LangSwitch />
      </div>

      <Component links={linksFor(config, id)} />

      <nav aria-label={t("Otros proyectos")} className="mt-4 grid border-t border-line sm:grid-cols-2">
        {prev ? (
          <a href={`#/proyecto/${prev.id}`} className="group border-b border-line py-7 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-3 sm:border-r sm:pr-6">
            <span className="label text-fg/45">← {t("Anterior")}</span>
            <span className="display mt-2 block text-3xl text-fg transition-colors group-hover:text-ember-400 sm:text-4xl">{t(prev.short)}</span>
          </a>
        ) : (
          <span className="hidden border-b border-line sm:block sm:border-r" />
        )}
        {next ? (
          <a href={`#/proyecto/${next.id}`} className="group border-b border-line py-7 text-left transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-3 sm:pl-6 sm:text-right sm:hover:pl-6 sm:hover:pr-3">
            <span className="label text-fg/45">{t("Siguiente")} →</span>
            <span className="display mt-2 block text-3xl text-fg transition-colors group-hover:text-ember-400 sm:text-4xl">{t(next.short)}</span>
          </a>
        ) : (
          <a href="#proyectos" className="group border-b border-line py-7 sm:pl-6 sm:text-right">
            <span className="label text-fg/45">{t("Volver")} →</span>
            <span className="display mt-2 block text-3xl text-fg transition-colors group-hover:text-ember-400 sm:text-4xl">{t("Todos los proyectos")}</span>
          </a>
        )}
      </nav>
    </motion.main>
  );
}
