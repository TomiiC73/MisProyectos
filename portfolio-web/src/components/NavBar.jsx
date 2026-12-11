import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import SideMenu from "./SideMenu";
import Logo from "./Logo";
import { profile } from "../data/profile";
import { useT } from "../lib/i18n";

// Navegación: en escritorio, barra lateral fija; en celular, barra superior.
// El botón de menú despliega desde la izquierda un cajón angosto, con el resto de la página atenuado.
function MenuButton({ buttonRef, onClick }) {
  const t = useT();
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={t("Abrir menú")}
      aria-haspopup="dialog"
      className="group grid h-11 w-11 place-items-center rounded-[3px] border border-line-strong text-fg transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
    >
      <span aria-hidden="true" className="flex w-5 flex-col items-start gap-[6px]">
        <span className="h-px w-5 bg-current" />
        <span className="h-px w-3 bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-5" />
      </span>
    </button>
  );
}

export default function NavBar() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const desktopButton = useRef(null);
  const mobileButton = useRef(null);
  const opener = useRef(null);

  const openFrom = (ref) => () => {
    opener.current = ref;
    setOpen(true);
  };
  const close = () => setOpen(false);

  // Con el menú abierto: sin scroll de fondo, el resto inerte y Escape cierra.
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll("[data-behind-menu]");
    behind.forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener.current?.current?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <aside
        data-behind-menu
        aria-label={t("Barra lateral")}
        className="fixed inset-y-0 left-0 z-50 hidden w-16 flex-col items-center justify-between border-r border-line bg-page/90 py-4 backdrop-blur-md lg:flex"
      >
        <div className="flex flex-col items-center gap-6">
          <a href="#inicio" aria-label={t("{nombre}, inicio", { nombre: profile.shortName })}>
            <Logo />
          </a>
          <div className="flex flex-col items-center gap-2">
            <MenuButton buttonRef={desktopButton} onClick={openFrom(desktopButton)} />
            <span aria-hidden="true" className="label text-fg/70">
              {t("Menú")}
            </span>
          </div>
        </div>
        <ThemeToggle compact />
      </aside>

      <header
        data-behind-menu
        className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-line bg-page/90 px-5 backdrop-blur-md lg:hidden"
      >
        <a href="#inicio" className="flex items-center gap-3 text-[15px] font-semibold tracking-tight text-fg">
          <Logo />
          {profile.shortName}
        </a>
        <div className="flex items-center gap-3">
          <ThemeToggle compact />
          <MenuButton buttonRef={mobileButton} onClick={openFrom(mobileButton)} />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <div key="menu" className="fixed inset-0 z-[70]">
            <motion.div
              aria-hidden="true"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.4 }}
              className="absolute inset-0 bg-black/55"
            />
            <motion.div
              initial={reduce ? { opacity: 0 } : { x: "-100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-[min(40rem,100vw)] border-r border-line-strong shadow-2xl"
            >
              <SideMenu onClose={close} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
