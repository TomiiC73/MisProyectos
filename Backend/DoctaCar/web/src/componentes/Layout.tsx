import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useSesion } from "../auth/Sesion";
import { Fondo3D } from "../ilustraciones/Fondo3D";
import { Icono, Logo } from "../ilustraciones/Iconos";
import { MenuPerfil } from "./MenuPerfil";
import { PieNegocio } from "./PieNegocio";

const SECCIONES = [
  { a: "/reservas", texto: "Reservas", sesion: true },
  { a: "/vehiculos", texto: "Vehículos", operador: true },
  { a: "/contratos", texto: "Contratos", operador: true },
  { a: "/disponibilidad", texto: "Disponibilidad", operador: true },
];

const OTROS_TITULOS: Record<string, string> = { "/ingresar": "Ingresar", "/sesion": "Mi cuenta" };

function tituloDe(ruta: string) {
  if (ruta === "/") return "doctaCar · Alquiler de autos en Córdoba";
  const seccion = SECCIONES.find((s) => ruta === s.a || (s.a === "/contratos" && ruta.startsWith("/contratos/")));
  return `${seccion?.texto ?? OTROS_TITULOS[ruta] ?? "Página no encontrada"} · doctaCar`;
}

export function Layout() {
  const sesion = useSesion();
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = tituloDe(pathname);
  }, [pathname]);
  const secciones = SECCIONES.filter(
    (s) => (!s.sesion || sesion.modo) && (!s.operador || sesion.esOperador),
  );

  return (
    <div className="app">
      <Fondo3D ruta={pathname} />
      <header className="barra">
        <div className="barra-interior">
          <Link to="/" className="marca" aria-label="doctaCar, inicio">
            <Logo alto={54} />
            <span>doctaCar</span>
          </Link>
          <nav className="navegacion" aria-label="Principal">
            {secciones.map((s) => (
              <NavLink key={s.a} to={s.a} className={({ isActive }) => (isActive ? "activa" : undefined)}>
                {s.texto}
              </NavLink>
            ))}
          </nav>
          <div className="barra-derecha">
            {sesion.modo ? (
              <MenuPerfil />
            ) : (
              <Link to="/ingresar" className="boton boton-contorno">
                <Icono nombre="persona" tamano={18} /> Ingresar
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className={pathname === "/" ? "contenido contenido-inicio" : pathname === "/ingresar" ? "contenido contenido-acceso" : "contenido"}>
        <Outlet />
      </main>
      {pathname === "/" && <PieNegocio />}
    </div>
  );
}
