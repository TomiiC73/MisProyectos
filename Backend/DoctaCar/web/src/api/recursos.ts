/** Un método por endpoint de la API (contrato/openapi.yaml). */
import { pedir, pedirPagina } from "./cliente";
import type {
  Confirmacion,
  Cuenta,
  Registro,
  Contrato,
  ContratoResumen,
  Reserva,
  ReservaNueva,
  ResumenFlota,
  Vehiculo,
  VehiculoModificado,
  VehiculoNuevo,
} from "./tipos";

export interface FiltrosVehiculos {
  categoria?: string;
  sucursal?: string;
  estado?: string;
  disponibleDesde?: string;
  disponibleHasta?: string;
  texto?: string;
  orden?: string;
  pagina?: number;
  tamanio?: number;
}

export interface FiltrosReservas {
  estado?: string;
  clienteDni?: string;
  vehiculoId?: string;
  pagina?: number;
  tamanio?: number;
}

export function crearApi() {
  return {
    yo: () => pedir<Cuenta>("/api/v1/auth/yo"),
    ingresar: (email: string, password: string) =>
      pedir<Cuenta>("/api/v1/auth/ingreso", { metodo: "POST", cuerpo: { email, password } }),
    registrar: (datos: Registro) => pedir<Cuenta>("/api/v1/auth/registro", { metodo: "POST", cuerpo: datos }),
    salir: () => pedir<void>("/api/v1/auth/salida", { metodo: "POST" }),
    guardarLicencia: (licenciaVencimiento: string) =>
      pedir<Cuenta>("/api/v1/auth/licencia", { metodo: "PUT", cuerpo: { licenciaVencimiento } }),

    verCatalogo: (filtros: FiltrosVehiculos) => pedirPagina<Vehiculo>("/api/v1/catalogo", { ...filtros }),
    obtenerEstadoFlota: () => pedir<ResumenFlota>("/api/v1/flota/estado"),
    listarVehiculosPagina: (filtros: FiltrosVehiculos) => pedirPagina<Vehiculo>("/api/v1/vehiculos", { ...filtros }),
    listarReservasPagina: (filtros: FiltrosReservas) => pedirPagina<Reserva>("/api/v1/reservas", { ...filtros }),
    listarVehiculos: (filtros: FiltrosVehiculos = {}) =>
      pedir<Vehiculo[]>("/api/v1/vehiculos", { consulta: { ...filtros } }),
    obtenerVehiculo: (id: number) => pedir<Vehiculo>(`/api/v1/vehiculos/${id}`),
    crearVehiculo: (datos: VehiculoNuevo) =>
      pedir<Vehiculo>("/api/v1/vehiculos", { metodo: "POST", cuerpo: datos }),
    modificarVehiculo: (id: number, datos: VehiculoModificado) =>
      pedir<Vehiculo>(`/api/v1/vehiculos/${id}`, { metodo: "PUT", cuerpo: datos }),
    darDeBajaVehiculo: (id: number) => pedir<void>(`/api/v1/vehiculos/${id}`, { metodo: "DELETE" }),

    listarReservas: (filtros: FiltrosReservas = {}) =>
      pedir<Reserva[]>("/api/v1/reservas", { consulta: { ...filtros } }),
    obtenerReserva: (id: number) => pedir<Reserva>(`/api/v1/reservas/${id}`),
    crearReserva: (datos: ReservaNueva) =>
      pedir<Reserva>("/api/v1/reservas", { metodo: "POST", cuerpo: datos }),
    modificarReserva: (id: number, datos: ReservaNueva) =>
      pedir<Reserva>(`/api/v1/reservas/${id}`, { metodo: "PUT", cuerpo: datos }),
    cancelarReserva: (id: number) => pedir<void>(`/api/v1/reservas/${id}`, { metodo: "DELETE" }),
    confirmarReserva: (id: number) =>
      pedir<Confirmacion>(`/api/v1/reservas/${id}/confirmacion`, { metodo: "POST" }),

    listarContratos: (filtros: { texto?: string; estado?: string; pagina: number; tamanio: number }) =>
      pedirPagina<ContratoResumen>("/api/v1/contratos", filtros),
    obtenerContrato: (id: number) => pedir<Contrato>(`/api/v1/contratos/${id}`),
  };
}

export type Api = ReturnType<typeof crearApi>;
