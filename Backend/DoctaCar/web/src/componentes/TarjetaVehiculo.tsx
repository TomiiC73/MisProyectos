import { Briefcase, CalendarCheck, Car, Gauge, Heart, MapPin, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Categoria, Vehiculo } from "../api/tipos";
import { etiqueta } from "../formato";
import { AutoIlustracion } from "../ilustraciones/Auto";
import { Icono, type NombreIcono } from "../ilustraciones/Iconos";

export const DETALLES: Record<Categoria, { pasajeros: number; baul: string }> = {
  ECONOMICO: { pasajeros: 5, baul: "Chico" },
  COMPACTO: { pasajeros: 5, baul: "Mediano" },
  SUV: { pasajeros: 5, baul: "Amplio" },
  UTILITARIO: { pasajeros: 2, baul: "Carga" },
};

function Dato({ icono: Dibujo, valor, texto }: { icono: LucideIcon; valor: ReactNode; texto: string }) {
  return (
    <div className="ficha-dato">
      <Dibujo size={19} strokeWidth={1.8} aria-hidden="true" />
      <dd>{valor}</dd>
      <dt>{texto}</dt>
    </div>
  );
}

export interface InsigniaVehiculo {
  texto: string;
  icono: NombreIcono;
  clase: string;
}

export function TarjetaVehiculo({
  vehiculo: v,
  precio,
  insignia,
  elegido,
  favorito,
  onElegir,
  onFavorito,
}: {
  vehiculo: Vehiculo;
  precio: string;
  insignia: InsigniaVehiculo | null;
  elegido: boolean;
  favorito: boolean;
  onElegir: () => void;
  onFavorito: () => void;
}) {
  const { pasajeros, baul } = DETALLES[v.categoria];
  return (
    <article className={elegido ? "tarjeta-auto elegida" : "tarjeta-auto"} data-vehiculo={v.id}>
      <div className="tarjeta-auto-imagen">
        <AutoIlustracion vehiculo={v} />
        {insignia && (
          <span className={`insignia ${insignia.clase}`}>
            <Icono nombre={insignia.icono} tamano={15} /> {insignia.texto}
          </span>
        )}
        <button
          className={favorito ? "favorito activo" : "favorito"}
          type="button"
          aria-pressed={favorito}
          aria-label={`${favorito ? "Quitar de" : "Agregar a"} favoritos: ${v.marca} ${v.modelo}`}
          onClick={onFavorito}
        >
          <Heart size={19} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>
      <div className="tarjeta-auto-cuerpo">
        <div className="tarjeta-auto-titulo">
          <h3>
            {v.marca} {v.modelo}
          </h3>
          <span className="anio">{v.anio}</span>
        </div>
        <dl className="ficha-auto">
          <Dato icono={Car} valor={etiqueta(v.categoria)} texto="Categoría" />
          <Dato icono={Users} valor={pasajeros} texto="Pasajeros" />
          <Dato icono={Briefcase} valor={baul} texto="Baúl" />
        </dl>
        <div className="sucursal-auto">
          <MapPin size={24} strokeWidth={1.9} aria-hidden="true" />
          <p>
            <strong>{v.sucursal}</strong>
            <small>Sucursal de entrega</small>
          </p>
        </div>
        <div className="tarjeta-auto-pie">
          <div className="precio">
            <strong>{precio}</strong> <span>/ día</span>
          </div>
          <button className="boton boton-primario" type="button" onClick={onElegir}>
            {elegido ? "Elegido" : "Reservar"} <Icono nombre="flecha" tamano={16} />
          </button>
        </div>
        <ul className="beneficios-auto">
          <li>
            <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" /> Seguro incluido
          </li>
          <li>
            <Gauge size={18} strokeWidth={1.8} aria-hidden="true" /> Kilometraje libre
          </li>
          <li>
            <CalendarCheck size={18} strokeWidth={1.8} aria-hidden="true" /> Cancelación flexible
          </li>
        </ul>
      </div>
    </article>
  );
}
