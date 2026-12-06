import { Car, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Vehiculo } from "../api/tipos";

const texto = (v: Vehiculo) => `${v.marca} ${v.modelo} · ${v.patente}`;

/**
 * Buscador de vehículos con sugerencias. `buscar` decide de dónde salen: toda la flota para el
 * operador (LIKE en el backend) o solo los vehículos de las reservas del cliente.
 */
export function BuscadorVehiculo({
  valor,
  elegido,
  buscar,
  onCambiar,
}: {
  valor: string;
  elegido: Vehiculo | null;
  buscar: (texto: string) => Promise<Vehiculo[]>;
  onCambiar: (id: string) => void;
}) {
  const [consulta, setConsulta] = useState(elegido ? texto(elegido) : "");
  const [opciones, setOpciones] = useState<Vehiculo[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const lista = useId();

  // Si el filtro se limpia o cambia desde afuera, el texto acompaña.
  useEffect(() => {
    if (!valor) setConsulta("");
    else if (elegido) setConsulta(texto(elegido));
  }, [valor, elegido]);

  useEffect(() => {
    if (!abierto) return;
    let vigente = true;
    setBuscando(true);
    const espera = window.setTimeout(() => {
      buscar(consulta.trim())
        .then((encontrados) => vigente && setOpciones(encontrados))
        .catch(() => vigente && setOpciones([]))
        .finally(() => vigente && setBuscando(false));
    }, 250);
    return () => {
      vigente = false;
      window.clearTimeout(espera);
    };
  }, [buscar, consulta, abierto]);

  useEffect(() => {
    if (!abierto) return;
    const alTocar = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("mousedown", alTocar);
    return () => document.removeEventListener("mousedown", alTocar);
  }, [abierto]);

  const elegir = (v: Vehiculo) => {
    onCambiar(String(v.id));
    setConsulta(texto(v));
    setAbierto(false);
  };

  return (
    <div className="buscador-vehiculo" ref={contenedor}>
      <Search size={17} aria-hidden className="buscador-vehiculo-icono" />
      <input
        role="combobox"
        aria-expanded={abierto}
        aria-controls={lista}
        aria-autocomplete="list"
        aria-label="Vehículo"
        placeholder="Buscá por modelo o patente"
        value={consulta}
        onFocus={() => setAbierto(true)}
        onChange={(e) => {
          setConsulta(e.target.value);
          setActiva(0);
          setAbierto(true);
          if (valor) onCambiar("");
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setAbierto(true);
            setActiva((i) => Math.min(i + 1, opciones.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiva((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter" && abierto && opciones[activa]) {
            e.preventDefault();
            elegir(opciones[activa]);
          } else if (e.key === "Escape") {
            setAbierto(false);
          }
        }}
      />
      {(consulta || valor) && (
        <button
          type="button"
          className="buscador-vehiculo-borrar"
          aria-label="Borrar vehículo"
          onClick={() => {
            setConsulta("");
            onCambiar("");
          }}
        >
          <X size={15} aria-hidden />
        </button>
      )}
      {abierto && (
        <ul className="buscador-vehiculo-lista" id={lista} role="listbox">
          {opciones.map((v, i) => (
            <li
              key={v.id}
              role="option"
              aria-selected={i === activa}
              className={i === activa ? "activa" : undefined}
              onMouseEnter={() => setActiva(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                elegir(v);
              }}
            >
              <Car size={18} aria-hidden />
              <span>
                <strong>
                  {v.marca} {v.modelo}
                </strong>
                <small>
                  {v.patente} · {v.sucursal}
                </small>
              </span>
            </li>
          ))}
          {!buscando && opciones.length === 0 && (
            <li className="buscador-vehiculo-vacio">
              {consulta.trim() ? "No encontramos vehículos con ese texto." : "No hay vehículos para elegir."}
            </li>
          )}
          {buscando && opciones.length === 0 && <li className="buscador-vehiculo-vacio">Buscando…</li>}
        </ul>
      )}
    </div>
  );
}
