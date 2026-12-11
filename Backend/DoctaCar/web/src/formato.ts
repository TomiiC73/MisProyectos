const fechaHora = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export function mostrarFecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : fechaHora.format(d);
}

/** DNI con separador de miles: 30.111.222. */
export function mostrarDni(dni: string): string {
  return dni.replace(/\B(?=(\d{3})+$)/g, ".");
}

/** Un DNI escrito con puntos se busca sin ellos, como está guardado. */
export function limpiarDni(texto: string): string {
  const limpio = texto.trim();
  return /^[\d.]+$/.test(limpio) ? limpio.replace(/\./g, "") : limpio;
}

export function mostrarPesos(monto: number): string {
  return pesos.format(monto);
}

/** De un <input type="datetime-local"> (hora local) a ISO 8601 con zona, como pide la API. */
export function aIso(local: string): string {
  return local ? new Date(local).toISOString() : "";
}

/** De ISO 8601 al valor de un <input type="datetime-local">. */
export function aLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Fecha local dentro de `dias` días, a las `hora` en punto, lista para un datetime-local. */
export function dentroDe(dias: number, hora = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(hora, 0, 0, 0);
  return aLocal(d.toISOString());
}

export const ETIQUETAS: Record<string, string> = {
  ECONOMICO: "Económico",
  COMPACTO: "Compacto",
  SUV: "SUV",
  UTILITARIO: "Utilitario",
  DISPONIBLE: "Disponible",
  EN_MANTENIMIENTO: "En mantenimiento",
  BAJA: "Baja",
  PENDIENTE: "Pendiente",
  CONFIRMADA: "Confirmada",
  RECHAZADA: "Rechazada",
  CANCELADA: "Cancelada",
  VEHICULO_NO_DISPONIBLE: "Vehículo no disponible",
  CLIENTE_BLOQUEADO: "Cliente bloqueado",
  LICENCIA_VENCIDA: "Licencia vencida",
};

export const etiqueta = (valor: string) => ETIQUETAS[valor] ?? valor;

/** Ruta interna para volver después de ingresar o de cargar la licencia. Nunca otro sitio. */
export function destinoSeguro(valor: string | null): string {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) return "/";
  return valor;
}
