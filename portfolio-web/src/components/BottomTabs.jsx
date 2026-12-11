import { Award, Folder, House, Layers } from "lucide-react";
import Pincelada from "./ui/Pincelada";
import { HREF } from "./TopTabs";
import { useT } from "../lib/i18n";

const TABS = [
  { page: "home", nombre: "Principal", Icono: House },
  { page: "stack", nombre: "Stack", Icono: Layers },
  { page: "proyectos", nombre: "Proyectos", Icono: Folder },
  { page: "certificaciones", nombre: "Cursos", Icono: Award },
];

// Barra de secciones en celular y tablet, fija abajo, al alcance del pulgar. En escritorio la reemplaza
// la barra de arriba (TopTabs). Dentro de un proyecto queda marcada "Proyectos".
export default function BottomTabs({ page }) {
  const t = useT();
  const actual = page === "project" ? "proyectos" : page;

  // Tocar la pestaña en la que ya se está vuelve arriba, como en una app.
  const subir = (href) => () => {
    if (window.location.hash === href || (href === HREF.home && !window.location.hash)) window.scrollTo(0, 0);
  };

  return (
    <nav
      data-behind-menu
      aria-label={t("Secciones")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-page/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid h-16 grid-cols-4">
        {TABS.map(({ page: destino, nombre, Icono }, i) => {
          const activa = destino === actual;
          return (
            <li key={destino} className="flex items-center justify-center px-1">
              <a
                href={HREF[destino]}
                onClick={subir(HREF[destino])}
                aria-current={activa ? "page" : undefined}
                className={`relative isolate flex min-h-12 w-full max-w-24 flex-col items-center justify-center gap-1 text-[12px] leading-none ${activa ? "font-bold text-[#1c1710]" : "text-fg/75"}`}
              >
                {activa && <Pincelada variante={i} />}
                <Icono aria-hidden="true" className="h-5 w-5" strokeWidth={activa ? 2.2 : 1.7} />
                {t(nombre)}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
