export type Categoria = "ECONOMICO" | "COMPACTO" | "SUV" | "UTILITARIO";
export type EstadoVehiculo = "DISPONIBLE" | "EN_MANTENIMIENTO" | "BAJA";
export type EstadoReserva = "PENDIENTE" | "CONFIRMADA" | "RECHAZADA" | "CANCELADA";
export type MotivoRechazo = "VEHICULO_NO_DISPONIBLE" | "CLIENTE_BLOQUEADO" | "LICENCIA_VENCIDA";

export const CATEGORIAS: Categoria[] = ["ECONOMICO", "COMPACTO", "SUV", "UTILITARIO"];
export const ESTADOS_VEHICULO: EstadoVehiculo[] = ["DISPONIBLE", "EN_MANTENIMIENTO", "BAJA"];
export const ESTADOS_RESERVA: EstadoReserva[] = ["PENDIENTE", "CONFIRMADA", "RECHAZADA", "CANCELADA"];

export interface Vehiculo {
  id: number;
  patente: string;
  marca: string;
  modelo: string;
  anio: number;
  categoria: Categoria;
  tarifaDiaria: number;
  sucursal: string;
  estado: EstadoVehiculo;
}

export type VehiculoNuevo = Omit<Vehiculo, "id" | "estado">;
export type VehiculoModificado = Omit<Vehiculo, "id" | "patente" | "estado"> & {
  estado: Exclude<EstadoVehiculo, "BAJA">;
};

export interface Reserva {
  id: number;
  vehiculoId: number;
  clienteDni: string;
  inicio: string;
  fin: string;
  estado: EstadoReserva;
  precio: number;
  motivoRechazo: MotivoRechazo | null;
  contratoId: number | null;
  notificadaEn: string | null;
}

export interface ReservaNueva {
  vehiculoId: number;
  clienteDni: string;
  inicio: string;
  fin: string;
}

export interface Contrato {
  id: number;
  numero: string;
  reservaId: number;
  montoTotal: number;
  emitidoEn: string;
}

export interface ContratoResumen extends Contrato {
  clienteDni: string;
  vehiculoId: number;
  inicio: string;
  fin: string;
  estadoReserva: EstadoReserva;
  clienteNombre: string;
  patente: string;
  vehiculoNombre: string;
}

export interface Confirmacion {
  reserva: Reserva;
  contrato: Contrato;
}

export interface ResumenFlota {
  total: number;
  disponibles: number;
  enMantenimiento: number;
  deBaja: number;
}

/** Error en formato RFC 9457 (application/problem+json). */
export interface Problema {
  type: string;
  title: string;
  status: number;
  detail: string;
  errores?: { campo: string; mensaje: string }[];
}

/** Mensajes del WebSocket /ws/disponibilidad. */
export type AvisoDisponibilidad =
  | { evento: "conectado"; mensaje: string }
  | { evento: "vehiculo.ocupado"; reservaId: number; vehiculoId: number; patente: string; inicio: string; fin: string }
  | { evento: "vehiculo.liberado"; reservaId: number; vehiculoId: number; inicio: string; fin: string }
  | { evento: "vehiculo.estado"; vehiculoId: number; patente: string; estado: EstadoVehiculo };

export interface Cuenta {
  email: string;
  nombre: string;
  rol: "CLIENTE" | "OPERADOR";
  scopes: string[];
  clienteDni: string | null;
  licenciaVencimiento: string | null;
}

export interface Registro {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  password: string;
}
