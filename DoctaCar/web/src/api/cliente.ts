import type { Problema } from "./tipos";

/** Error de la API. Si la respuesta era problem+json, trae el problema completo. */
export class ErrorApi extends Error {
  readonly problema: Problema;
  readonly correlationId: string;

  constructor(problema: Problema, correlationId: string) {
    super(problema.detail || problema.title);
    this.problema = problema;
    this.correlationId = correlationId;
  }
}

interface Opciones {
  metodo?: "GET" | "POST" | "PUT" | "DELETE";
  cuerpo?: unknown;
  consulta?: Record<string, string | number | undefined | null>;
  headers?: Record<string, string>;
  reintento?: boolean;
  alResponder?: (headers: Headers) => void;
}

function nuevoCorrelationId(): string {
  return crypto.randomUUID?.() ?? `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

function armarUrl(ruta: string, consulta?: Opciones["consulta"]): string {
  const params = new URLSearchParams();
  for (const [clave, v] of Object.entries(consulta ?? {})) {
    if (v !== undefined && v !== null && v !== "") params.set(clave, String(v));
  }
  const qs = params.toString();
  return `${ruta}${qs ? `?${qs}` : ""}`;
}

export interface Pagina<T> {
  items: T[];
  total: number;
  pagina: number;
  paginas: number;
  tamanio: number;
}

/** Listado paginado: el cuerpo trae las filas y los headers, los números que calculó el backend. */
export async function pedirPagina<T>(ruta: string, consulta: Opciones["consulta"]): Promise<Pagina<T>> {
  let headers = new Headers();
  const items = await pedir<T[]>(ruta, {
    consulta,
    alResponder: (h) => {
      headers = h;
    },
  });
  const numero = (nombre: string, porDefecto: number) => Number(headers.get(nombre) ?? porDefecto);
  return {
    items,
    total: numero("X-Total-Count", items.length),
    pagina: numero("X-Pagina", 1),
    paginas: numero("X-Total-Paginas", 1),
    tamanio: numero("X-Tamanio-Pagina", items.length),
  };
}

/** Estas rutas no renuevan la sesión si responden 401. */
const RUTAS_SIN_RENOVACION = /^\/api\/v1\/auth\/(ingreso|registro|refresco|salida)$/;

let renovacion: Promise<boolean> | null = null;

/** Una sola renovación a la vez: el refresh token es de un solo uso. */
function renovarSesion(): Promise<boolean> {
  renovacion ??= fetch("/api/v1/auth/refresco", { method: "POST", headers: { "X-CSRF-Protection": "1" } })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      renovacion = null;
    });
  return renovacion;
}

/** Las cookies de sesión son HttpOnly y las manda el navegador. Lanza ErrorApi si falla. */
export async function pedir<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const correlationId = nuevoCorrelationId();
  const headers: Record<string, string> = {
    Accept: "application/json, application/problem+json",
    "X-Correlation-ID": correlationId,
    ...opciones.headers,
  };
  if (opciones.cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (opciones.metodo && opciones.metodo !== "GET") headers["X-CSRF-Protection"] = "1";

  let respuesta: Response;
  try {
    respuesta = await fetch(armarUrl(ruta, opciones.consulta), {
      method: opciones.metodo ?? "GET",
      headers,
      body: opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(
      {
        type: "sin-conexion",
        title: "Sin conexión",
        status: 0,
        detail: "No pudimos conectarnos con el servidor. Revisá tu conexión.",
      },
      correlationId,
    );
  }

  if (respuesta.status === 401 && !opciones.reintento && !RUTAS_SIN_RENOVACION.test(ruta) && (await renovarSesion())) {
    return pedir<T>(ruta, { ...opciones, reintento: true });
  }

  opciones.alResponder?.(respuesta.headers);
  const idRespuesta = respuesta.headers.get("X-Correlation-ID") ?? correlationId;
  if (respuesta.status === 204) return undefined as T;

  const tipo = respuesta.headers.get("Content-Type") ?? "";
  const cuerpo: unknown = tipo.includes("json") ? await respuesta.json().catch(() => null) : await respuesta.text();

  if (!respuesta.ok) {
    const p = (cuerpo && typeof cuerpo === "object" ? cuerpo : {}) as Partial<Problema>;
    throw new ErrorApi(
      {
        type: p.type ?? "http",
        title: p.title ?? "Algo salió mal",
        status: p.status ?? respuesta.status,
        detail: p.detail ?? "No pudimos completar la operación.",
        errores: p.errores,
      },
      idRespuesta,
    );
  }
  return cuerpo as T;
}

/** Normaliza cualquier error a un Problema para mostrarlo. */
export function comoProblema(error: unknown): { problema: Problema; correlationId?: string } {
  if (error instanceof ErrorApi) return { problema: error.problema, correlationId: error.correlationId };
  return { problema: {
      type: "error-inesperado",
      title: "Algo salió mal",
      status: 0,
      detail: "Ocurrió un error inesperado.",
    }, };
}
