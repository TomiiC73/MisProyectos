const ELEMENTOS: Record<string, readonly string[]> = {
  ingresar: [],
  reservas: ["02-calendario", "06-ubicacion"],
  vehiculos: ["03-automovil", "07-volante", "08-neumatico"],
  contratos: ["05-contrato", "04-seguridad"],
  disponibilidad: ["10-gestion-flota", "09-mantenimiento", "08-neumatico"],
  // Mi cuenta es corta: la decoración quedaba encima de las tarjetas.
  sesion: [],
};
const POSICIONES = ["principal", "secundario", "terciario"];

/** Decoración por sección, detrás del contenido y sin interacción. */
export function Fondo3D({ ruta }: { ruta: string }) {
  const seccion = ruta.split("/")[1];
  const elementos = ELEMENTOS[seccion] ?? ELEMENTOS.vehiculos;
  return (
    <div className={`fondo-3d${ruta === "/" ? " fondo-3d-inicio" : ""}`} aria-hidden="true">
      {elementos.map((elemento, indice) => (
        <img key={elemento} className={`fondo-3d-${POSICIONES[indice]}`} src={`/imagenes/decoracion-3d/${elemento}.png`} alt="" decoding="async" />
      ))}
    </div>
  );
}
