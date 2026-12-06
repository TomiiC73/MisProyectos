import { Link } from "react-router-dom";
import { Logo } from "../ilustraciones/Iconos";

const SUCURSALES = ["Córdoba Centro", "Aeropuerto", "Nueva Córdoba"];
const FLOTA = ["Económicos", "Compactos", "SUV", "Utilitarios"];

/** Pie comercial: solo se muestra en el inicio público. */
export function PieNegocio() {
  return (
    <footer className="pie-negocio">
      <div className="pie-negocio-interior">
        <div className="pie-negocio-marca">
          <Link to="/" className="marca" aria-label="doctaCar, inicio">
            <Logo alto={42} sobreAzul />
            <span>doctaCar</span>
          </Link>
          <p>Alquiler de autos en Córdoba: elegí, reservá y salí a la ruta en minutos.</p>
        </div>
        <nav aria-label="Sucursales">
          <h2>Sucursales</h2>
          <ul>
            {SUCURSALES.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Flota">
          <h2>Nuestra flota</h2>
          <ul>
            {FLOTA.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="pie-negocio-legal">© 2026 doctaCar · Proyecto académico TPI IAEW, UTN FRC</p>
    </footer>
  );
}
