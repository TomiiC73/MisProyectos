import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Brand from "./Brand";
import { profile } from "../data/profile";
import { useT } from "../lib/i18n";
import LangSwitch from "./LangSwitch";
import { useCvUrl } from "./TopTabs";
import { GithubLogo, LinkedinLogo } from "./ContactIcons";

const LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#/stack", label: "Stack" },
  { href: "#/proyectos", label: "Proyectos" },
  { href: "#/certificaciones", label: "Cursos/Certificaciones" },
  { href: "#contacto", label: "Contacto" },
];

const EASE = [0.22, 1, 0.36, 1];

// Panel del menú: siempre oscuro (clase menu-panel), en cualquier tema.
export default function SideMenu({ onClose }) {
  const t = useT();
  const closeRef = useRef(null);
  const cvUrl = useCvUrl();
  useEffect(() => closeRef.current?.focus({ preventScroll: true }), []);
  const { email, github, githubLabel, linkedin, linkedinLabel } = profile.contact;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("Menú")}
      data-lenis-prevent
      className="menu-panel flex h-full flex-col overflow-y-auto overscroll-contain bg-page text-fg"
    >
      <div className="flex shrink-0 items-center justify-between px-6 py-4">
        <a href="#inicio" onClick={onClose} aria-label={t("{nombre}, inicio", { nombre: profile.shortName })}>
          <Brand variant="horizontal" height={36} />
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="label inline-flex h-11 items-center gap-3 rounded-[3px] border border-line-strong px-4 transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
        >
          {t("Cerrar")} <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="my-auto flex flex-col gap-10 px-6 py-8">
        <nav aria-label={t("Principal")}>
          <ul className="group/list">
            {LINKS.map((l, i) => (
              <li key={l.href} className="overflow-hidden">
                <motion.a
                  href={l.href}
                  onClick={onClose}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.18 + i * 0.055, ease: EASE }}
                  className="inline-block pb-[0.08em] text-[clamp(2.25rem,min(9vw,8vh),3.5rem)] font-bold leading-[1.05] tracking-[-0.05em] transition-[color,opacity] duration-300 group-hover/list:opacity-35 hover:!opacity-100 hover:text-ember-400 focus-visible:!opacity-100"
                >
                  {t(l.label).replace("/", "/\u200B")}
                </motion.a>
              </li>
            ))}
          </ul>
        </nav>

        {/* En celular no hay barra de arriba: el CV y el idioma viven acá. */}
        <div className="flex flex-wrap items-center gap-3 lg:hidden">
          <a
            href={cvUrl}
            download
            className="label inline-flex min-h-11 items-center gap-2 rounded-[3px] border border-line-strong px-5 transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
          >
            {t("Descargar CV")} <span aria-hidden="true">↓</span>
          </a>
          <LangSwitch />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
          className="border-t border-line pt-8"
        >
          <p className="label text-fg/55">{t("Empecemos a hablar")}</p>
          <a href={`mailto:${email}`} className="link-draw mt-3 inline-block break-all pb-1 text-[1.2rem] font-semibold tracking-[-0.03em]">
            {email}
          </a>
          <p className="label mt-10 text-fg/55">{t("En otros lados")}</p>
          <a href={github} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-3 text-fg/85 transition-colors duration-300 hover:text-ember-400">
            <GithubLogo className="h-[18px] w-[18px]" />
            <span className="text-[15px]">{githubLabel}</span>
          </a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 text-fg/85 transition-colors duration-300 hover:text-ember-400">
            <LinkedinLogo className="h-[18px] w-[18px]" />
            <span className="text-[15px]">{linkedinLabel}</span>
          </a>
        </motion.div>
      </div>
    </div>
  );
}
