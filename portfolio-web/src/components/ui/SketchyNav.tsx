// Navegación dibujada a mano (uilora, "sketchy-nav"), adaptada a este sitio: los enlaces navegan,
// la pestaña activa la decide la ruta y los colores siguen el tema claro/oscuro.
import Pincelada from "./Pincelada";

type NavItem = {
    name: string;
    href: string;
};

interface NavProps {
    items: NavItem[];
    className?: string;
    activeTab?: string; // href de la vista actual
    label?: string;
}

export const SketchyNav = ({ items, className = "", activeTab, label }: NavProps) => {
    return (
        <nav aria-label={label} className={`flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-6 sm:gap-y-2 sm:p-2 ${className}`}>
            {items.map((item, i) => {
                const isActive = activeTab === item.href;
                return (
                    <a
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`relative inline-flex min-h-11 items-center px-2 sm:px-3 text-base sm:text-lg transition-colors ${isActive ? "font-bold text-[#1c1710]" : "text-fg hover:text-ember-400"}`}
                    >
                        <span className="relative z-10">{item.name}</span>

                        {isActive && <Pincelada variante={i} />}
                    </a>
                )
            })}
        </nav>
    );
};