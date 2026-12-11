import { useEffect, useState } from "react";
import { Container, Highlight, Provider, useSidebar } from "@animate-ui/react/primitives/sidebar";
import { Collapsible } from "@animate-ui/react/primitives/base-ui/collapsible";
import { Menu } from "@animate-ui/react/primitives/base-ui/menu";
import { Tooltip } from "@animate-ui/react/primitives/base-ui/tooltip";
import { Award, BrainCircuit, ChevronRight, ChevronsUpDown, Download, Folder, GitBranch, House, Layers, Mail, PanelLeft, Server, ShieldCheck, Workflow } from "lucide-react";
import Logo from "./Logo";
import LangSwitch from "./LangSwitch";
import ThemeToggle from "./ThemeToggle";
import { HREF, useCvUrl } from "./TopTabs";
import { GithubLogo, LinkedinLogo } from "./ContactIcons";
import { projects } from "../projects";
import { buscar, grupos } from "../data/estaciones";
import { profile } from "../data/profile";
import { useT } from "../lib/i18n";

// Barra lateral (Animate UI, "sidebar"). En escritorio se pliega a íconos; en celular y tablet el
// mismo contenido va en el cajón que abre NavBar.
const SECCIONES = [
  { page: "home", href: HREF.home, nombre: "Principal", Icono: House },
  { page: "stack", href: HREF.stack, nombre: "Stack", Icono: Layers },
  { page: "proyectos", href: HREF.proyectos, nombre: "Proyectos", Icono: Folder },
  { page: "certificaciones", href: HREF.certificaciones, nombre: "Cursos/Certificaciones", Icono: Award },
  { page: "", href: "#contacto", nombre: "Contacto", Icono: Mail },
];
const ICONO_DE_GRUPO = { backend: Server, devsecops: GitBranch, ciber: ShieldCheck, ia: BrainCircuit, auto: Workflow };
const grupoDe = (id) => buscar(id)?.grupo;

// Desde este ancho la barra abierta empuja la página; por debajo se abre por encima, porque los
// diagramas necesitan todo el ancho. Coincide con la media query de .contenido en index.css.
const EMPUJA = "(min-width: 1536px)";

export function MarcoConBarra({ children, ...props }) {
  // Arranca abierta donde hay lugar, salvo que se la haya cerrado antes (cookie que escribe la primitiva).
  const [inicial] = useState(() => window.matchMedia(EMPUJA).matches && !document.cookie.includes("sidebar_state=false"));
  return (
    <Provider defaultOpen={inicial}>
      <Barra {...props} />
      <Contenido>{children}</Contenido>
    </Provider>
  );
}

function Contenido({ children }) {
  const { open } = useSidebar();
  return (
    <div data-behind-menu data-barra={open ? "abierta" : "plegada"} className="contenido">
      {children}
    </div>
  );
}

function Barra(props) {
  const t = useT();
  const { open, setOpen, toggleSidebar } = useSidebar();

  // Abierta por encima de la página, se cierra con Escape o al hacer clic afuera.
  useEffect(() => {
    if (!open) return;
    const cerrar = (e) => {
      if (window.matchMedia(EMPUJA).matches) return;
      if (e.type === "keydown" ? e.key === "Escape" : !e.target.closest("[data-barra-lateral], [data-menu-barra]")) setOpen(false);
    };
    window.addEventListener("keydown", cerrar);
    window.addEventListener("pointerdown", cerrar);
    return () => {
      window.removeEventListener("keydown", cerrar);
      window.removeEventListener("pointerdown", cerrar);
    };
  }, [open, setOpen]);

  return (
    <Container
      role="complementary"
      aria-label={t("Barra lateral")}
      data-barra-lateral
      data-behind-menu
      data-collapsible={open ? "" : "icon"}
      className={`group fixed inset-y-0 left-0 z-50 hidden border-r border-line bg-page/95 backdrop-blur-md lg:flex ${open ? "w-[17rem] max-[1535px]:shadow-2xl" : "w-16"}`}
    >
      <ContenidoDeBarra {...props} plegada={!open} onDesplegar={() => setOpen(true)} onPlegar={toggleSidebar} onNavegar={() => !window.matchMedia(EMPUJA).matches && setOpen(false)} />
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        data-sidebar="rail"
        onClick={toggleSidebar}
        className="absolute inset-y-0 -right-2 w-4 cursor-ew-resize after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-ember-400"
      />
    </Container>
  );
}

const BOTON =
  "flex h-11 w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-lg px-3 text-left text-[15px] text-fg/85 hover:bg-fg/10 hover:text-fg focus-visible:outline-offset-[-2px] group-data-[collapsible=icon]:w-11 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0";

// Con la barra plegada solo se ve el ícono: el nombre aparece en un globito al costado.
function ConNombre({ nombre, plegada, render, children }) {
  return (
    <Tooltip.Root disabled={!plegada}>
      <Tooltip.Trigger delay={150} data-sidebar="menu-button" render={render}>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={10} className="z-[80]">
          <Tooltip.Popup className="origin-(--transform-origin) rounded-md bg-fg px-3 py-1.5 text-sm font-semibold text-page">{nombre}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function ContenidoDeBarra({ page, id, plegada = false, onDesplegar, onPlegar, onNavegar, cerrar }) {
  const t = useT();
  const grupoActual = page === "project" ? grupoDe(id) : undefined;
  const [abierto, setAbierto] = useState(grupoActual);
  const [anterior, setAnterior] = useState(grupoActual);
  if (grupoActual !== anterior) {
    setAnterior(grupoActual);
    if (grupoActual) setAbierto(grupoActual);
  }

  return (
    <Highlight data-lenis-prevent className="flex h-full w-full min-w-0 flex-col">
      <div className="flex shrink-0 items-center gap-2 px-2.5 pt-3 group-data-[collapsible=icon]:flex-col">
        <a href="#inicio" onClick={onNavegar} aria-label={t("{nombre}, inicio", { nombre: profile.shortName })} className="flex h-11 min-w-0 flex-1 items-center gap-3 px-1 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:px-0">
          <Logo />
          {!plegada && <span className="truncate text-[15px] font-semibold tracking-tight">{profile.shortName}</span>}
        </a>
        {onPlegar && (
          <button
            type="button"
            onClick={onPlegar}
            aria-expanded={!plegada}
            aria-label={plegada ? t("Desplegar la barra lateral") : t("Plegar la barra lateral")}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-fg/85 transition-colors hover:bg-fg/10 hover:text-fg"
          >
            <PanelLeft aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
          </button>
        )}
        {cerrar}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-2.5 py-4 [scrollbar-width:none]">
        <nav aria-label={t("Principal")}>
          <ul>
            {SECCIONES.map(({ page: destino, href, nombre, Icono }) => {
              const activa = destino === page || (destino === "proyectos" && page === "project");
              return (
                <li key={href} className="relative">
                  <ConNombre
                    nombre={t(nombre)}
                    plegada={plegada}
                    render={<a href={href} onClick={onNavegar} aria-label={t(nombre)} aria-current={destino === page ? "page" : activa || undefined} className={`${BOTON} ${activa ? "bg-ember-400/15 font-bold text-ember-400" : ""}`} />}
                  >
                    <Icono aria-hidden="true" strokeWidth={1.8} />
                    <span className="truncate">{t(nombre)}</span>
                  </ConNombre>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-5 border-t border-line pt-4">
          <p data-sidebar="group-label" className="label mb-1 px-3 text-fg/70 group-data-[collapsible=icon]:hidden">
            {t("Proyectos")}
          </p>
          <ul>
            {grupos.map((g) => {
              const Icono = ICONO_DE_GRUPO[g.id];
              const desplegado = !plegada && abierto === g.id;
              return (
                <li key={g.id} className="relative">
                  <Collapsible.Root
                    open={desplegado}
                    onOpenChange={(si) => {
                      // Plegada no hay lugar para la lista: el clic abre la barra con ese grupo desplegado.
                      if (plegada) onDesplegar();
                      setAbierto(plegada || si ? g.id : undefined);
                    }}
                  >
                    <ConNombre nombre={t(g.nombre)} plegada={plegada} render={<Collapsible.Trigger aria-label={t(g.nombre)} className={`${BOTON} ${g.id === grupoActual ? "font-bold text-ember-400" : ""}`} />}>
                      <Icono aria-hidden="true" strokeWidth={1.8} />
                      <span className="flex-1 truncate">{t(g.nombre)}</span>
                      <ChevronRight aria-hidden="true" className={`!h-4 !w-4 transition-transform duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)] ${desplegado ? "rotate-90" : ""}`} />
                    </ConNombre>
                    <Collapsible.Panel className="overflow-hidden">
                      <ul className="mb-2 ml-[1.35rem] border-l border-line py-1 pl-2">
                        {projects
                          .filter((p) => grupoDe(p.id) === g.id)
                          .map((p) => {
                            const activo = page === "project" && p.id === id;
                            return (
                              <li key={p.id} className="relative">
                                <a
                                  href={`#/proyecto/${p.id}`}
                                  onClick={onNavegar}
                                  title={t(p.short)}
                                  aria-current={activo ? "page" : undefined}
                                  data-sidebar="menu-sub-button"
                                  className={`flex min-h-9 items-center rounded-md px-3 text-[14px] hover:bg-fg/10 hover:text-fg focus-visible:outline-offset-[-2px] ${activo ? "font-bold text-ember-400" : "text-fg/75"}`}
                                >
                                  <span className="truncate">{t(p.short)}</span>
                                </a>
                              </li>
                            );
                          })}
                      </ul>
                    </Collapsible.Panel>
                  </Collapsible.Root>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="shrink-0 space-y-2 border-t border-line px-2.5 py-3">
        {cerrar ? <LangSwitch /> : <ThemeToggle compact={plegada} />}
        <MenuDeContacto plegada={plegada} />
      </div>
    </Highlight>
  );
}

const ITEM = "relative flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-[15px] text-fg/85 outline-none data-highlighted:bg-fg/10 data-highlighted:text-fg [&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:shrink-0";

function MenuDeContacto({ plegada }) {
  const t = useT();
  const cvUrl = useCvUrl();
  const { email, github, githubLabel, linkedin, linkedinLabel } = profile.contact;
  const nuevaPestana = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="relative">
      <Menu.Root modal={false}>
        <Menu.Trigger data-sidebar="menu-button" aria-label={t("Contacto y CV")} className="flex h-14 w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-lg px-1 text-left hover:bg-fg/10 group-data-[collapsible=icon]:w-11 data-popup-open:bg-fg/10">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-fg/10" aria-hidden="true">
            <Logo height={18} />
          </span>
          <span className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate text-[15px] font-semibold">{profile.shortName}</span>
            <span className="truncate text-[13px] text-fg/70">{email}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className="h-4 w-4 shrink-0" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side={plegada ? "right" : "top"} align={plegada ? "end" : "start"} sideOffset={8} className="isolate z-[80]">
            <Menu.Popup data-menu-barra className="min-w-64 origin-(--transform-origin) rounded-lg border border-line-strong bg-page p-1 text-fg shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)] outline-none">
              <Menu.LinkItem href={`mailto:${email}`} className={ITEM}>
                <Mail aria-hidden="true" strokeWidth={1.8} /> {t("¡Escribime!")}
              </Menu.LinkItem>
              <Menu.LinkItem href={github} {...nuevaPestana} className={ITEM}>
                <GithubLogo /> {githubLabel}
              </Menu.LinkItem>
              <Menu.LinkItem href={linkedin} {...nuevaPestana} className={ITEM}>
                <LinkedinLogo /> {linkedinLabel}
              </Menu.LinkItem>
              <Menu.Separator className="mx-1 my-1 h-px bg-line" />
              <Menu.LinkItem href={cvUrl} download className={ITEM}>
                <Download aria-hidden="true" strokeWidth={1.8} /> {t("Descargar CV")}
              </Menu.LinkItem>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
