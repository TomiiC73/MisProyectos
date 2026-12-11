import { Link, useLocation } from "react-router-dom";
import type { Problema } from "../api/tipos";
import { useSesion } from "../auth/Sesion";

const AYUDA: Record<string, string> = {
  "no-autenticado": "Tu sesión terminó. Ingresá de nuevo para seguir.",
  "sin-permiso": "Tu cuenta no tiene permiso para hacer esto.",
};

/** Nombres que entiende una persona para los campos que informa la API. */
const CAMPOS: Record<string, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  dni: "DNI",
  clienteDni: "DNI",
  email: "Email",
  password: "Contraseña",
  licenciaVencimiento: "Licencia",
  inicio: "Retiro",
  fin: "Devolución",
  vehiculoId: "Vehículo",
  patente: "Patente",
  marca: "Marca",
  modelo: "Modelo",
  anio: "Año",
  categoria: "Categoría",
  tarifaDiaria: "Tarifa diaria",
  sucursal: "Sucursal",
  estado: "Estado",
};

/** Lo que falla por la licencia se resuelve en Mi cuenta. */
function esDeLicencia(problema: Problema): boolean {
  if (problema.type === "licencia-requerida" || problema.type === "licencia-vencida") return true;
  return problema.type === "verificacion-rechazada" && /licencia/i.test(problema.detail ?? "");
}

/** Botón o ayuda para resolver lo que impide seguir, según quién está en el panel. */
function Solucion({ problema }: { problema: Problema }) {
  const { cuenta } = useSesion();
  const { pathname } = useLocation();
  if (problema.type === "no-autenticado") {
    return (
      <Link className="boton boton-primario" to={`/ingresar?volver=${encodeURIComponent(pathname)}`}>
        Ingresar
      </Link>
    );
  }
  if (!esDeLicencia(problema)) return null;
  if (!cuenta?.clienteDni) {
    return <p className="texto-suave">El cliente tiene que cargar o actualizar su licencia desde Mi cuenta.</p>;
  }
  return (
    <Link className="boton boton-primario" to={`/sesion?volver=${encodeURIComponent(pathname)}#licencia`}>
      {problema.type === "licencia-requerida" ? "Cargar mi licencia" : "Actualizar mi licencia"}
    </Link>
  );
}

/**
 * Muestra un error RFC 9457 en lenguaje claro: título, qué pasó y cómo resolverlo. Los códigos
 * HTTP, los `type` y el correlation ID no se muestran: quedan en la respuesta y en los logs.
 */
export function AvisoProblema({
  problema,
  onCerrar,
}: {
  problema: Problema;
  correlationId?: string;
  onCerrar?: () => void;
}) {
  const errores = problema.errores ?? [];
  return (
    <div className="aviso aviso-error" role="alert">
      <div className="aviso-cabecera">
        <strong>{problema.title}</strong>
        {onCerrar && (
          <button className="boton-icono" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        )}
      </div>
      <p>{problema.detail}</p>
      {errores.length > 0 && (
        <ul className="lista-errores">
          {errores.map((e, i) => (
            <li key={i}>
              {CAMPOS[e.campo] ? `${CAMPOS[e.campo]}: ` : ""}
              {e.mensaje}
            </li>
          ))}
        </ul>
      )}
      {AYUDA[problema.type] && <p className="texto-suave">{AYUDA[problema.type]}</p>}
      <Solucion problema={problema} />
    </div>
  );
}
