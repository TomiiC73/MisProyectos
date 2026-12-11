import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSesion } from "../auth/Sesion";
import { mostrarDni } from "../formato";
import { Confirmar } from "./Modal";

/** Perfil y cierre de sesión en un solo menú del navbar. Salir pide confirmación. */
export function MenuPerfil() {
  const { usuario, esOperador, cuenta, salir } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const navegar = useNavigate();
  const iniciales = usuario
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase())
    .join("");

  useEffect(() => {
    if (!abierto) return;
    const alTocarAfuera = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", alTocarAfuera);
    document.addEventListener("keydown", alPresionar);
    return () => {
      document.removeEventListener("mousedown", alTocarAfuera);
      document.removeEventListener("keydown", alPresionar);
    };
  }, [abierto]);

  const cerrarSesion = async () => {
    setSaliendo(true);
    await salir();
    setSaliendo(false);
    setConfirmando(false);
    navegar("/", { replace: true });
  };

  return (
    <div className="perfil" ref={contenedor}>
      <button
        type="button"
        className="perfil-boton"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <span className="perfil-avatar" aria-hidden>
          {iniciales || <UserRound size={16} />}
        </span>
        <span className="perfil-nombre">{usuario}</span>
        <ChevronDown size={16} aria-hidden className="perfil-flecha" />
      </button>
      {abierto && (
        <div className="perfil-menu" role="menu">
          <div className="perfil-menu-cabecera">
            <strong>{usuario}</strong>
            {esOperador ? (
              <small>Operador</small>
            ) : (
              cuenta?.clienteDni && <small>DNI {mostrarDni(cuenta.clienteDni)}</small>
            )}
          </div>
          <Link to="/sesion" role="menuitem" className="perfil-opcion" onClick={() => setAbierto(false)}>
            <UserRound size={18} aria-hidden /> Mi cuenta
          </Link>
          <button
            type="button"
            role="menuitem"
            className="perfil-opcion perfil-opcion-salir"
            onClick={() => {
              setAbierto(false);
              setConfirmando(true);
            }}
          >
            <LogOut size={18} aria-hidden /> Cerrar sesión
          </button>
        </div>
      )}
      {confirmando && (
        <Confirmar
          titulo="Cerrar sesión"
          mensaje="¿Querés cerrar tu sesión? Para volver a reservar vas a tener que ingresar de nuevo."
          textoAccion="Cerrar sesión"
          peligro
          ocupado={saliendo}
          onAceptar={() => void cerrarSesion()}
          onCerrar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}
