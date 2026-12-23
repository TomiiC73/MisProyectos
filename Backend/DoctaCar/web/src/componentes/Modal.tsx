import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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
  const ventana = useRef<HTMLDivElement>(null);
  // Se lee al renderizar: en el efecto, un campo con autoFocus ya habría tomado el foco.
  const origen = useRef(document.activeElement);
  const inicial = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const volverA = origen.current;
    const dialogo = ventana.current;
    const activo = document.activeElement;
    // Si un campo se enfocó solo, se respeta; si no, el foco va a la ventana.
    inicial.current ??= activo instanceof HTMLElement && dialogo?.contains(activo) ? activo : dialogo;
    inicial.current?.focus();
    return () => {
      if (volverA instanceof HTMLElement) volverA.focus();
    };
  }, []);

  // Al pasar del formulario al resultado, el botón enfocado desaparece y el foco se pierde.
  useEffect(() => {
    if (!ventana.current?.contains(document.activeElement)) ventana.current?.focus();
  }, [titulo]);

  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key !== "Tab" || !ventana.current) return;
      // Con una ventana sobre otra, solo la de arriba retiene el foco.
      if (Array.from(document.querySelectorAll('[aria-modal="true"]')).pop() !== ventana.current) return;
      // El calendario flotante se dibuja en el body: mientras tenga el foco, no se lo saca.
      const panel = document.activeElement?.closest('[role="dialog"]');
      if (panel && panel !== ventana.current) return;
      const campos = Array.from(ventana.current.querySelectorAll<HTMLElement>(ENFOCABLES)).filter((c) => c.getClientRects().length > 0);
      const primero = campos[0];
      const ultimo = campos[campos.length - 1];
      const activo = document.activeElement;
      const afuera = !ventana.current.contains(activo) || activo === ventana.current;
      if (!primero || !ultimo) e.preventDefault();
      else if (e.shiftKey && (afuera || activo === primero)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (afuera || activo === ultimo)) {
        e.preventDefault();
        primero.focus();
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  // En el body: el navbar de vidrio crea su propio contexto de apilamiento.
  return createPortal(
    <div className={lateral ? "modal-fondo modal-fondo-lateral" : "modal-fondo"} onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div
        ref={ventana}
        tabIndex={-1}
        className={`${lateral ? "modal modal-lateral" : "modal"}${clase ? ` ${clase}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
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
