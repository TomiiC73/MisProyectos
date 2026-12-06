import type { Vehiculo } from "../api/tipos";

const MODELOS: Record<string, string> = {
  "fiat cronos": "miniatura-fiat-cronos",
  "volkswagen taos": "miniatura-volkswagen-taos",
  "chevrolet onix": "miniatura-chevrolet-onix",
  "renault kangoo": "miniatura-renault-kangoo",
};
const CATEGORIAS = {
  ECONOMICO: "miniatura-chevrolet-onix",
  COMPACTO: "miniatura-fiat-cronos",
  SUV: "miniatura-volkswagen-taos",
  UTILITARIO: "miniatura-renault-kangoo",
};

/** Una misma foto por vehículo en el catálogo y las reservas. */
export function fotoVehiculo(vehiculo: Vehiculo): string {
  const modelo = `${vehiculo.marca} ${vehiculo.modelo}`.toLowerCase().trim().replace(/\s+/g, " ");
  return `/imagenes/${MODELOS[modelo] ?? CATEGORIAS[vehiculo.categoria]}.png`;
}
