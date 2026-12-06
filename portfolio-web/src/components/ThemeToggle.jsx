import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getTheme, setTheme } from "../lib/theme";

function Sun() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </svg>
  );
}
function Moon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </svg>
  );
}

// Botón de tema: el ícono gira y se funde con un resorte casi sin rebote.
export default function ThemeToggle({ compact = false }) {
  const [theme, set] = useState(getTheme);
  const dark = theme === "dark";
  // Hay un botón en la barra lateral y otro en la superior: se mantienen iguales.
  useEffect(() => {
    const sync = () => set(getTheme());
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);
  const toggle = () => {
    const next = dark ? "light" : "dark";
    setTheme(next);
    set(next);
    window.dispatchEvent(new Event("themechange"));
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      title={dark ? "Modo claro" : "Modo oscuro"}
      className="label inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-[3px] border border-line-strong px-3 text-fg transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
    >
      <span className="relative grid h-[18px] w-[18px] place-items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme}
            initial={{ rotate: -70, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 70, opacity: 0, scale: 0.7 }}
            transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.5 }}
            className="absolute"
          >
            {dark ? <Sun /> : <Moon />}
          </motion.span>
        </AnimatePresence>
      </span>
      {!compact && <span className="hidden sm:inline">{dark ? "Claro" : "Oscuro"}</span>}
    </button>
  );
}
