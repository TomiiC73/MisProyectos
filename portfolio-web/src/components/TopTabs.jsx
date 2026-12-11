import LangSwitch from "./LangSwitch";
import { motion } from "framer-motion";
import { Highlight } from "@animate-ui/react/primitives/effects/highlight";
import { pincelada } from "./ui/brush";
import { useT, useLang } from "../lib/i18n";

// CV tal cual. En español se baja la versión en español; en inglés y portugués, la versión en inglés.
export function useCvUrl() {
  const { lang } = useLang();
  return `${import.meta.env.BASE_URL}cv/${lang === "es" ? "CV-Tomas_Carrio-ES" : "Resume-Tomas_Carrio-EN"}.pdf`;
}

// Enlace de cada vista; el nombre de la clave es el `page` del router.
export const HREF = { home: "#/", stack: "#/stack", proyectos: "#/proyectos", certificaciones: "#/certificaciones" };

const TABS = [
  [HREF.home, "Principal"],
  [HREF.stack, "Stack"],
  [HREF.proyectos, "Proyectos"],
  [HREF.certificaciones, "Cursos/Certificaciones"],
];

// Barra de arriba (solo escritorio; en celular está BottomTabs): queda fija al hacer scroll. Las secciones cambian de vista.
// Va pegada al borde derecho, sin el margen de `.wrap`. "Principal" es la portada (nombre y perfil profesional).
// La pincelada se desliza hasta la pestaña activa (Animate UI, "highlight").
export default function TopTabs({ page }) {
  const t = useT();
  return (
    <div className="sticky top-0 z-40 hidden border-b border-line bg-page/90 backdrop-blur-md lg:block">
      <div className="flex items-center justify-end gap-x-6 px-4 py-2.5">
        {/* layoutRoot: la barra queda fija al hacer scroll, así que la pincelada se mide contra ella y no contra la página. */}
        <motion.nav layoutRoot aria-label={t("Secciones")} className="flex gap-x-2 p-2 xl:gap-x-6">
          <Highlight value={HREF[page] ?? null} className="pincelada" style={pincelada(TABS.findIndex(([href]) => href === HREF[page]))}>
            {TABS.map(([href, nombre]) => (
              <a
                key={href}
                href={href}
                data-value={href}
                aria-current={HREF[page] === href ? "page" : undefined}
                className="flex min-h-11 items-center whitespace-nowrap px-3 text-base text-fg transition-colors duration-300 hover:text-ember-400 data-[active=true]:font-bold data-[active=true]:text-[#1c1710] xl:text-lg"
              >
                {t(nombre)}
              </a>
            ))}
          </Highlight>
        </motion.nav>
        <LangSwitch />
      </div>
    </div>
  );
}
