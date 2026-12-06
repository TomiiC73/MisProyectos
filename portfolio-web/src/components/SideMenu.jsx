import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Brand from "./Brand";
import { profile } from "../data/profile";

const LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#sobre-mi", label: "Sobre mí" },
  { href: "#stack", label: "Stack" },
  { href: "#contacto", label: "Contacto" },
  { href: "#proyectos", label: "Proyectos" },
];

const EASE = [0.22, 1, 0.36, 1];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  );
}

// Panel del menú: siempre oscuro (clase menu-panel), en cualquier tema.
export default function SideMenu({ onClose }) {
  const closeRef = useRef(null);
  useEffect(() => closeRef.current?.focus({ preventScroll: true }), []);
  const { email, github, githubLabel, linkedin, linkedinLabel } = profile.contact;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      data-lenis-prevent
      className="menu-panel flex h-full flex-col overflow-y-auto overscroll-contain bg-page text-fg"
    >
      <div className="flex shrink-0 items-center justify-between px-5 py-4 sm:px-8">
        <a href="#inicio" onClick={onClose} aria-label={`${profile.shortName}, inicio`}>
          <Brand variant="horizontal" height={44} />
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="label inline-flex h-11 items-center gap-3 rounded-[3px] border border-line-strong px-4 transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
        >
          Cerrar <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="my-auto grid gap-12 px-5 py-8 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
        <nav aria-label="Principal">
          <ul className="group/list">
            {LINKS.map((l, i) => (
              <li key={l.href} className="overflow-hidden">
                <motion.a
                  href={l.href}
                  onClick={onClose}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.18 + i * 0.055, ease: EASE }}
                  className="inline-block pb-[0.08em] text-[clamp(3rem,min(9vw,12.5vh),7.5rem)] font-bold leading-[1.02] tracking-[-0.05em] transition-[color,opacity] duration-300 group-hover/list:opacity-35 hover:!opacity-100 hover:text-ember-400 focus-visible:!opacity-100"
                >
                  {l.label}
                </motion.a>
              </li>
            ))}
          </ul>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
          className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:py-4 lg:pl-12"
        >
          <p className="label text-fg/55">Empecemos a hablar</p>
          <a href={`mailto:${email}`} className="link-draw mt-3 inline-block break-all pb-1 text-[clamp(1.3rem,2.4vw,2.1rem)] font-semibold tracking-[-0.03em]">
            {email}
          </a>
          <p className="label mt-12 text-fg/55">En otros lados</p>
          <a href={github} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-3 text-fg/85 transition-colors duration-300 hover:text-ember-400">
            <GitHubIcon />
            <span className="text-[15px]">{githubLabel}</span>
          </a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 text-fg/85 transition-colors duration-300 hover:text-ember-400">
            <span aria-hidden="true" className="grid h-[18px] w-[18px] place-items-center rounded-[3px] border border-current text-[10px] font-bold leading-none">in</span>
            <span className="text-[15px]">{linkedinLabel}</span>
          </a>
        </motion.div>
      </div>
    </div>
  );
}
