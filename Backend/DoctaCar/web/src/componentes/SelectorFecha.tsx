import { es } from "date-fns/locale";
import { CalendarDays, ChevronDown, Clock, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

/** "2026-11-16" ↔ Date local, sin pasar por UTC. */
function aFecha(valor: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return undefined;
  const [anio, mes, dia] = valor.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function aTexto(fecha: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${p(fecha.getMonth() + 1)}-${p(fecha.getDate())}`;
}

const formatoFecha = new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
/** "lun, 16 nov 2026" → "Lun, 16 nov 2026": solo la primera letra en mayúscula. */
const mostrar = (fecha: Date) => formatoFecha.format(fecha).replace(/\.(?=\s|,|$)/g, "").replace(/^./, (c) => c.toUpperCase());

/** Panel flotante pegado a un botón: se ubica arriba o abajo según el espacio y se cierra con Escape o al tocar afuera. */
function Flotante({
  disparador,
  etiqueta,
  clase,
  onCerrar,
  children,
}: {
  disparador: RefObject<HTMLButtonElement>;
  etiqueta: string;
  clase?: string;
  onCerrar: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [posicion, setPosicion] = useState<{ top: number; left: number } | null>(null);

  const ubicar = useCallback(() => {
    const r = disparador.current?.getBoundingClientRect();
    if (!r) return;
    const alto = panel.current?.offsetHeight ?? 360;
    const ancho = panel.current?.offsetWidth ?? 320;
    const abajo = window.innerHeight - r.bottom;
    const top = abajo < alto + 12 && r.top > alto + 12 ? r.top - alto - 8 : r.bottom + 8;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - ancho - 8));
    setPosicion({ top, left });
  }, [disparador]);

  useLayoutEffect(() => ubicar(), [ubicar]);

  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      const objetivo = e.target as Node;
      if (!panel.current?.contains(objetivo) && !disparador.current?.contains(objetivo)) onCerrar();
    };
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCerrar();
        disparador.current?.focus();
      }
    };
    document.addEventListener("mousedown", alTocar);
    document.addEventListener("keydown", alPresionar);
    window.addEventListener("resize", ubicar);
    window.addEventListener("scroll", ubicar, true);
    return () => {
      document.removeEventListener("mousedown", alTocar);
      document.removeEventListener("keydown", alPresionar);
      window.removeEventListener("resize", ubicar);
      window.removeEventListener("scroll", ubicar, true);
    };
  }, [disparador, onCerrar, ubicar]);

  return createPortal(
    <div
      ref={panel}
      className={`selector-panel${clase ? ` ${clase}` : ""}`}
      role="dialog"
      aria-label={etiqueta}
      style={posicion ? { top: posicion.top, left: posicion.left } : { visibility: "hidden" }}
    >
      {children}
    </div>,
    document.body,
  );
}

function Disparador({
  referencia,
  abierto,
  icono,
  texto,
  vacio,
  etiqueta,
  onClick,
}: {
  referencia: RefObject<HTMLButtonElement>;
  abierto: boolean;
  icono: ReactNode;
  texto: string;
  vacio: boolean;
  etiqueta?: string;
  onClick: () => void;
}) {
  return (
    <button
      ref={referencia}
      type="button"
      className="selector-disparador"
      aria-haspopup="dialog"
      aria-expanded={abierto}
      aria-label={etiqueta ? `${etiqueta}: ${texto}` : undefined}
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
    >
      <span className="selector-icono" aria-hidden>
        {icono}
      </span>
      <span className={vacio ? "selector-texto selector-vacio" : "selector-texto"}>{texto}</span>
      <ChevronDown size={16} aria-hidden className="selector-flecha" />
    </button>
  );
}

/**
 * Selector de fecha con calendario (react-day-picker, en español). El valor es "AAAA-MM-DD", igual
 * que un input de tipo date, así que reemplaza a uno sin cambiar la lógica que lo usa.
 */
export function SelectorFecha({
  valor,
  onCambiar,
  minimo,
  nombre,
  requerido,
  invalido,
  limpiable,
  limpio,
  textoVacio = "Elegí una fecha",
  etiqueta,
}: {
  valor: string;
  onCambiar: (valor: string) => void;
  minimo?: string;
  nombre?: string;
  requerido?: boolean;
  invalido?: boolean;
  /** Muestra una cruz para borrar la fecha (filtros opcionales). */
  limpiable?: boolean;
  /** Sin borde propio: para usarlo dentro de una caja que ya lo tiene. */
  limpio?: boolean;
  textoVacio?: string;
  etiqueta?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const disparador = useRef<HTMLButtonElement>(null);
  const elegida = aFecha(valor);
  const desde = minimo ? aFecha(minimo) : undefined;
  const cerrar = useCallback(() => setAbierto(false), []);

  return (
    <div className={`selector${limpio ? " selector-limpio" : ""}${invalido ? " selector-invalido" : ""}`}>
      <Disparador
        referencia={disparador}
        abierto={abierto}
        icono={<CalendarDays size={18} />}
        texto={elegida ? mostrar(elegida) : textoVacio}
        vacio={!elegida}
        etiqueta={etiqueta}
        onClick={() => setAbierto(!abierto)}
      />
      {limpiable && valor && (
        <button type="button" className="selector-borrar" aria-label="Borrar fecha" onClick={() => onCambiar("")}>
          <X size={15} aria-hidden />
        </button>
      )}
      {/* Mantiene la validación nativa del formulario (required) y el name del campo. */}
      <input
        className="selector-oculto"
        tabIndex={-1}
        aria-hidden
        name={nombre}
        value={valor}
        required={requerido}
        onChange={() => undefined}
        onFocus={() => disparador.current?.focus()}
      />
      {abierto && (
        <Flotante disparador={disparador} etiqueta={etiqueta ?? "Elegí una fecha"} onCerrar={cerrar}>
          <DayPicker
            mode="single"
            locale={es}
            weekStartsOn={1}
            selected={elegida}
            defaultMonth={elegida ?? desde}
            startMonth={desde}
            disabled={desde ? { before: desde } : undefined}
            onSelect={(fecha) => {
              if (fecha) onCambiar(aTexto(fecha));
              setAbierto(false);
              disparador.current?.focus();
            }}
            autoFocus
          />
        </Flotante>
      )}
    </div>
  );
}

const HORARIOS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

/** Horario cada 30 minutos en una grilla. El valor es "HH:mm", como un input de tipo time. */
export function SelectorHora({
  valor,
  onCambiar,
  nombre,
  requerido,
  limpio,
  etiqueta,
}: {
  valor: string;
  onCambiar: (valor: string) => void;
  nombre?: string;
  requerido?: boolean;
  limpio?: boolean;
  etiqueta?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const disparador = useRef<HTMLButtonElement>(null);
  const grilla = useRef<HTMLDivElement>(null);
  const cerrar = useCallback(() => setAbierto(false), []);
  const opciones = valor && !HORARIOS.includes(valor) ? [...HORARIOS, valor].sort() : HORARIOS;

  // Al abrir, muestra el horario elegido (o la mañana) sin tener que bajar.
  useEffect(() => {
    if (!abierto) return;
    const objetivo = grilla.current?.querySelector<HTMLButtonElement>(`[data-hora="${valor || "08:00"}"]`);
    objetivo?.scrollIntoView({ block: "center" });
    objetivo?.focus({ preventScroll: true });
  }, [abierto, valor]);

  return (
    <div className={`selector selector-hora${limpio ? " selector-limpio" : ""}`}>
      <Disparador
        referencia={disparador}
        abierto={abierto}
        icono={<Clock size={18} />}
        texto={valor ? `${valor} hs` : "Horario"}
        vacio={!valor}
        etiqueta={etiqueta}
        onClick={() => setAbierto(!abierto)}
      />
      <input className="selector-oculto" tabIndex={-1} aria-hidden name={nombre} value={valor} required={requerido} onChange={() => undefined} />
      {abierto && (
        <Flotante disparador={disparador} etiqueta={etiqueta ?? "Elegí un horario"} clase="selector-panel-hora" onCerrar={cerrar}>
          <p className="selector-panel-titulo">Elegí un horario</p>
          <div className="selector-horas" ref={grilla}>
            {opciones.map((h) => (
              <button
                key={h}
                type="button"
                data-hora={h}
                className={h === valor ? "selector-hora-opcion elegida" : "selector-hora-opcion"}
                aria-pressed={h === valor}
                onClick={() => {
                  onCambiar(h);
                  setAbierto(false);
                  disparador.current?.focus();
                }}
              >
                {h}
              </button>
            ))}
          </div>
        </Flotante>
      )}
    </div>
  );
}

/** Reemplaza a un input datetime-local: el valor sigue siendo "AAAA-MM-DDTHH:mm" (o vacío). */
export function SelectorFechaHora({
  valor,
  onCambiar,
  minimo,
  nombre,
  requerido,
  limpiable,
  etiqueta,
}: {
  valor: string;
  onCambiar: (valor: string) => void;
  minimo?: string;
  nombre?: string;
  requerido?: boolean;
  limpiable?: boolean;
  etiqueta?: string;
}) {
  const [fecha = "", hora = ""] = valor ? valor.split("T") : [];
  const horaElegida = hora.slice(0, 5);
  return (
    <div className="selector-fecha-hora">
      <SelectorFecha
        valor={fecha}
        minimo={minimo}
        requerido={requerido}
        limpiable={limpiable}
        etiqueta={etiqueta}
        onCambiar={(f) => onCambiar(f ? `${f}T${horaElegida || "10:00"}` : "")}
      />
      <SelectorHora
        valor={horaElegida}
        requerido={requerido}
        etiqueta={etiqueta ? `${etiqueta}, horario` : undefined}
        onCambiar={(h) => onCambiar(`${fecha || aTexto(new Date())}T${h}`)}
      />
      {nombre && <input type="hidden" name={nombre} value={valor} />}
    </div>
  );
}
