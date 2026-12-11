import { AnimatePresence, motion } from "framer-motion";
import { ThemeToggler } from "@animate-ui/react/primitives/effects/theme-toggler";
import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "../lib/theme";
import { useT } from "../lib/i18n";

// Botón de tema (Animate UI, "theme-toggler"): el tema nuevo barre la pantalla de izquierda a derecha
// y el ícono gira. Sin soporte de View Transitions, o con menos movimiento, los colores se funden.
export default function ThemeToggle({ compact = false }) {
  const t = useT();
  const theme = useTheme();
  return (
    <ThemeToggler theme={theme} resolvedTheme={theme} setTheme={setTheme}>
      {({ resolved, toggleTheme }) => {
        const dark = resolved === "dark";
        const Icono = dark ? Sun : Moon;
        const next = dark ? "light" : "dark";
        return (
          <button
            type="button"
            // Si el navegador corta la transición (pestaña oculta, doble clic), el tema se aplica igual.
            onClick={() => toggleTheme(next).catch(() => setTheme(next))}
            aria-pressed={dark}
            aria-label={dark ? t("Cambiar a modo claro") : t("Cambiar a modo oscuro")}
            title={dark ? t("Modo claro") : t("Modo oscuro")}
            className="label inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-line-strong px-3 text-fg transition-[color,border-color,scale] duration-300 hover:border-ember-400 hover:text-ember-400 active:scale-[0.97]"
          >
            <span className="relative grid h-[18px] w-[18px] place-items-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={resolved}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 380, damping: 26, mass: 0.6 }}
                >
                  <Icono aria-hidden="true" size={18} strokeWidth={1.8} />
                </motion.span>
              </AnimatePresence>
            </span>
            {!compact && <span>{dark ? t("Claro") : t("Oscuro")}</span>}
          </button>
        );
      }}
    </ThemeToggler>
  );
}
