import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { comoProblema } from "../api/cliente";
import { useSesion } from "../auth/Sesion";
import { Icono } from "../ilustraciones/Iconos";
import { destinoSeguro } from "../formato";

type Vista = "ingresar" | "registrarse";

const VACIO = { nombre: "", apellido: "", dni: "", email: "", password: "", repetir: "" };

export function Ingreso() {
  const { modo, cargando, ingresar, registrar } = useSesion();
  const [vista, setVista] = useState<Vista>("ingresar");
  const [datos, setDatos] = useState(VACIO);
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parametros] = useSearchParams();
  const navegar = useNavigate();

  const volver = destinoSeguro(parametros.get("volver"));

  if (modo) return <Navigate to={volver} replace />;

  const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) =>
    setDatos({ ...datos, [campo]: e.target.value });

  const elegir = (v: Vista) => {
    setVista(v);
    setError(null);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (vista === "registrarse" && datos.password !== datos.repetir) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      if (vista === "ingresar") await ingresar(datos.email, datos.password);
      else {
        await registrar({
          nombre: datos.nombre,
          apellido: datos.apellido,
          dni: datos.dni,
          email: datos.email,
          password: datos.password,
        });
      }
      navegar(volver, { replace: true });
    } catch (fallo) {
      const { problema } = comoProblema(fallo);
      setError(problema.errores?.[0]?.mensaje ?? problema.detail);
    } finally {
      setEnviando(false);
    }
  };

  const errorAuth0 =
    parametros.get("error") === "auth0"
      ? "No pudimos ingresar con Auth0. Necesitás una cuenta de doctaCar con el mismo email verificado."
      : null;
  const aviso = error ?? errorAuth0;

  return (
    <div className="acceso">
      <aside className="acceso-marca">
        <h1>
          Gestión inteligente
          <br />
          de flotas
        </h1>
        <p>Reservá, administrá y optimizá la flota de vehículos de manera simple y segura.</p>
      </aside>

      <div className="acceso-panel">
        <section className="acceso-tarjeta">
          <h2>{vista === "ingresar" ? "Bienvenido" : "Crear cuenta"}</h2>
          <p className={vista === "ingresar" ? "texto-suave" : undefined}>
            {vista === "ingresar" ? (
              "Iniciá sesión para reservar y administrar la flota."
            ) : (
              <>
                Es una demo: <strong>no uses datos reales</strong>, tampoco tu DNI.
              </>
            )}
          </p>
          <div className="acceso-pestanas" role="tablist">
            <button type="button" role="tab" aria-selected={vista === "ingresar"} onClick={() => elegir("ingresar")}>
              Ingresar
            </button>
            <button type="button" role="tab" aria-selected={vista === "registrarse"} onClick={() => elegir("registrarse")}>
              Crear cuenta
            </button>
          </div>

          <form onSubmit={enviar}>
            {vista === "registrarse" && (
              <div className="acceso-fila">
                <label className="acceso-campo">
                  <span>Nombre</span>
                  <input name="nombre" autoComplete="given-name" value={datos.nombre} onChange={cambiar("nombre")} required />
                </label>
                <label className="acceso-campo">
                  <span>Apellido</span>
                  <input name="apellido" autoComplete="family-name" value={datos.apellido} onChange={cambiar("apellido")} required />
                </label>
              </div>
            )}
            <div className={vista === "registrarse" ? "acceso-fila" : undefined}>
            {vista === "registrarse" && (
              <label className="acceso-campo">
                <span>DNI</span>
                <input name="dni" inputMode="numeric" pattern="[0-9]{7,8}" title="7 u 8 dígitos" value={datos.dni} onChange={cambiar("dni")} required />
              </label>
            )}
            <label className="acceso-campo">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" placeholder="tu@correo.com" value={datos.email} onChange={cambiar("email")} required />
            </label>
            </div>
            <div className={vista === "registrarse" ? "acceso-fila" : undefined}>
            <label className="acceso-campo">
              <span>Contraseña</span>
              <div className="acceso-clave">
                <input
                  name="password"
                  type={verClave ? "text" : "password"}
                  autoComplete={vista === "ingresar" ? "current-password" : "new-password"}
                  placeholder={vista === "ingresar" ? "Tu contraseña" : "Al menos 10 caracteres"}
                  minLength={vista === "ingresar" ? undefined : 10}
                  value={datos.password}
                  onChange={cambiar("password")}
                  required
                />
                <button
                  type="button"
                  className="acceso-ver-clave"
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                  title={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={verClave}
                  onClick={() => setVerClave(!verClave)}
                >
                  {verClave ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
                </button>
              </div>
            </label>
            {vista === "registrarse" && (
              <label className="acceso-campo">
                <span>Repetir contraseña</span>
                <input
                  name="repetir"
                  type={verClave ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repetí tu contraseña"
                  value={datos.repetir}
                  onChange={cambiar("repetir")}
                  required
                />
              </label>
            )}
            </div>
            <p className="acceso-error" role="alert">
              {aviso}
            </p>
            <button className="boton boton-primario acceso-enviar" type="submit" disabled={enviando || cargando}>
              {vista === "ingresar" && !enviando && <Icono nombre="persona" tamano={20} />}
              {enviando ? "Un momento…" : vista === "ingresar" ? "Ingresar" : "Crear cuenta"}
            </button>
          </form>

          <div className="acceso-separador">
            <span>o también podés</span>
          </div>
          <a className="boton boton-contorno acceso-auth0" href="/api/v1/auth/auth0/inicio">
            <ShieldCheck size={19} strokeWidth={1.9} aria-hidden="true" /> Ingresar con Auth0
          </a>
        </section>
      </div>
    </div>
  );
}
