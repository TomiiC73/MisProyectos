import { useState } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { projects } from "../projects";

// Categoría de filtro derivada de la etiqueta de cada proyecto.
const categoria = (tag) => {
  if (tag.startsWith("IA")) return "IA";
  if (tag === "DevSecOps" || tag === "DevOps") return "DevOps";
  if (tag === "Backend" || tag === "Full-stack") return "Backend";
  return tag;
};
const CATEGORIAS = ["Todos", "IA", "Ciberseguridad", "Automatización", "DevOps", "Backend"];

// Portada: SOLO los nombres de los proyectos (con filtro por categoría). Cada uno abre su propia página.
export default function ProjectIndex() {
  const [filtro, setFiltro] = useState("Todos");
  const visibles = projects.filter((p) => filtro === "Todos" || categoria(p.tag) === filtro);
  return (
    <section id="proyectos" className="wrap py-20 sm:py-28">
      <SectionHeading kicker="(04) Proyectos" title="Lo que" accent="construí" />
      <Reveal>
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar proyectos por categoría">
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filtro === c}
              onClick={() => setFiltro(c)}
              className={`label border px-4 py-2 transition-colors duration-300 ${
                filtro === c ? "border-fg bg-fg text-page" : "border-line text-fg/70 hover:border-fg hover:text-fg"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <ol className="group/list border-t border-line">
          {visibles.map((p, i) => (
            <li key={p.id} className="border-b border-line transition-opacity duration-300 ease-out group-hover/list:opacity-35 hover:!opacity-100 focus-within:!opacity-100">
              <a
                href={`#/proyecto/${p.id}`}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-4 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-3 sm:grid-cols-[4rem_1fr_11rem_auto] sm:py-5"
              >
                <span className="label tabular-nums text-ember-400">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-[1.5rem] text-fg transition-colors duration-300 group-hover:text-ember-400 sm:text-[2.1rem]">
                  {p.short}
                </span>
                <span className="label hidden text-fg/70 sm:block">{p.tag}</span>
                <span
                  aria-hidden="true"
                  className="label text-fg/40 transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:text-ember-400"
                >
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
