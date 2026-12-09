import LangSwitch from "./LangSwitch";
import { useT, useLang } from "../lib/i18n";

// CV tal cual. En español se baja la versión en español; en inglés y portugués, la versión en inglés.
export function useCvUrl() {
  const { lang } = useLang();
  return `${import.meta.env.BASE_URL}cv/${lang === "es" ? "CV-Tomas_Carrio-ES" : "Resume-Tomas_Carrio-EN"}.pdf`;
}

const base = "label inline-flex min-h-11 items-center gap-2 rounded-[3px] border px-5 transition-colors duration-300";

// Barra de arriba: queda fija al hacer scroll. Stack y Proyectos cambian de vista;
// el CV se descarga. "Principal" es la portada (nombre y perfil profesional).
export default function TopTabs({ page }) {
  const t = useT();
  const cvUrl = useCvUrl();
  return (
    <div className="sticky top-14 z-40 border-b border-line bg-page/90 backdrop-blur-md lg:top-0">
    <nav aria-label={t("Secciones")} className="wrap label flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5">
      <span aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-3">
        <a
          href="#/"
          aria-current={page === "home" ? "page" : undefined}
          className={`${base} ${page === "home" ? "border-fg bg-fg text-page" : "border-line-strong text-fg hover:border-ember-400 hover:text-ember-400"}`}
        >
          {t("Principal")}
        </a>
        <a
          href="#/stack"
          aria-current={page === "stack" ? "page" : undefined}
          className={`${base} ${page === "stack" ? "border-fg bg-fg text-page" : "border-line-strong text-fg hover:border-ember-400 hover:text-ember-400"}`}
        >
          {t("Stack")}
        </a>
        <a
          href="#/proyectos"
          aria-current={page === "proyectos" ? "page" : undefined}
          className={`${base} ${page === "proyectos" ? "border-fg bg-fg text-page" : "border-line-strong text-fg hover:border-ember-400 hover:text-ember-400"}`}
        >
          {t("Proyectos")}
        </a>
        <a href={cvUrl} download className={`${base} border-line text-fg/75 hover:border-ember-400 hover:text-ember-400`}>
          {t("Descargar CV")} <span aria-hidden="true">↓</span>
        </a>
        <LangSwitch />
      </div>
    </nav>
    </div>
  );
}
