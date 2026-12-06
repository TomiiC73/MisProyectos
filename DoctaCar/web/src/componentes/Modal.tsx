import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Centrado por defecto. Con `lateral` entra desde la derecha: es para los formularios grandes. */
export function Modal({
  titulo,
  lateral,
  clase,
  onCerrar,
  children,
}: {
  titulo: string;
  lateral?: boolean;
  /** Clase extra para un modal con estilo propio. */
  clase?: string;
  onCerrar: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  // En el body: el navbar de vidrio crea su propio contexto de apilamiento.
  return createPortal(
    <div className={lateral ? "modal-fondo modal-fondo-lateral" : "modal-fondo"} onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className={`${lateral ? "modal modal-lateral" : "modal"}${clase ? ` ${clase}` : ""}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-cabecera">
          <h2>{titulo}</h2>
          <button className="boton-icono" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Confirmar({
  titulo,
  mensaje,
  textoAccion,
  textoVolver = "Volver",
  clase,
  peligro,
  ocupado,
  onAceptar,
  onCerrar,
  children,
}: {
  titulo: string;
  mensaje?: ReactNode;
  textoAccion: string;
  textoVolver?: string;
  clase?: string;
  peligro?: boolean;
  ocupado?: boolean;
  onAceptar: () => void;
  onCerrar: () => void;
  children?: ReactNode;
}) {
  return (
    <Modal titulo={titulo} clase={clase} onCerrar={onCerrar}>
      {mensaje && <p>{mensaje}</p>}
      {children}
      <div className="acciones-formulario">
        <button className="boton" onClick={onCerrar} disabled={ocupado}>
          {textoVolver}
        </button>
        <button className={peligro ? "boton boton-peligro" : "boton boton-primario"} onClick={onAceptar} disabled={ocupado}>
          {ocupado ? "Procesando…" : textoAccion}
        </button>
      </div>
    </Modal>
  );
}
