import type { Vehiculo } from "../api/tipos";
import { fotoVehiculo } from "./fotoVehiculo";

export function MiniaturaVehiculo({ vehiculo }: { vehiculo: Vehiculo }) {
  return <img className="miniatura-vehiculo" src={fotoVehiculo(vehiculo)} alt="" title={`${vehiculo.marca} ${vehiculo.modelo}`} width={88} height={56} loading="lazy" decoding="async" />;
}
