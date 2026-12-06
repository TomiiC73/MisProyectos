import type { Vehiculo } from "../api/tipos";
import { fotoVehiculo } from "./fotoVehiculo";

export function AutoIlustracion({ vehiculo }: { vehiculo: Vehiculo }) {
  return <img className="foto-auto" src={fotoVehiculo(vehiculo)} alt={`Imagen de referencia: ${vehiculo.marca} ${vehiculo.modelo}`} loading="lazy" decoding="async" />;
}
