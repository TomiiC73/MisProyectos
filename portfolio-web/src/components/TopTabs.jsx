import LangSwitch from "./LangSwitch";
import { SketchyNav } from "./ui/SketchyNav";
import { useT, useLang } from "../lib/i18n";

// CV tal cual. En español se baja la versión en español; en inglés y portugués, la versión en inglés.
export function useCvUrl() {
  const { lang } = useLang();
  return `${import.meta.env.BASE_URL}cv/${lang === "es" ? "CV-Tomas_Carrio-ES" : "Resume-Tomas_Carrio-EN"}.pdf`;
}

// Enlace de cada vista; el nombre de la clave es el `page` del router.
export const HREF = { home: "#/", stack: "#/stack", proyectos: "#/proyectos", certificaciones: "#/certificaciones" };

// Barra de arriba (solo escritorio; en celular está BottomTabs): queda fija al hacer scroll. Las secciones cambian de vista y el CV se descarga.
// "Principal" es la portada (nombre y perfil profesional).
export default function TopTabs({ page }) {
  const t = useT();
  const cvUrl = useCvUrl();
  return (
    <div className="sticky top-0 z-40 hidden border-b border-line bg-page/90 backdrop-blur-md lg:block">
      <div className="wrap flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-2 sm:gap-y-2 sm:py-2.5">
        <SketchyNav
          label={t("Secciones")}
          activeTab={HREF[page]}
          items={[
            { name: t("Principal"), href: HREF.home },
            { name: t("Stack"), href: HREF.stack },
            { name: t("Proyectos"), href: HREF.proyectos },
            { name: t("Cursos/Certificaciones"), href: HREF.certificaciones },
          ]}
        />
        <a
          href={cvUrl}
          download
          className="label inline-flex min-h-11 items-center gap-2 rounded-[3px] border border-line px-5 text-fg/75 transition-colors duration-300 hover:border-ember-400 hover:text-ember-400"
        >
          {t("Descargar CV")} <span aria-hidden="true">↓</span>
        </a>
        <LangSwitch />
      </div>
    </div>
  );
}
