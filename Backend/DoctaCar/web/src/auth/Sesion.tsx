/** Sesión del panel. Los tokens viven en cookies HttpOnly: acá solo están los datos de la cuenta. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { crearApi, type Api } from "../api/recursos";
import type { Cuenta, Registro } from "../api/tipos";
import type { Scope } from "../config";

export interface Sesion {
  cuenta: Cuenta | null;
  modo: Cuenta["rol"] | null;
  cargando: boolean;
  usuario: string;
  esOperador: boolean;
  tiene: (scope: Scope) => boolean;
  api: Api;
  ingresar: (email: string, password: string) => Promise<void>;
  registrar: (datos: Registro) => Promise<void>;
  guardarLicencia: (vencimiento: string) => Promise<void>;
  salir: () => Promise<void>;
}

const ContextoSesion = createContext<Sesion | null>(null);
const api = crearApi();

export function SesionProvider({ children }: { children: ReactNode }) {
  const [cuenta, setCuenta] = useState<Cuenta | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .yo()
      .then(setCuenta)
      .catch(() => setCuenta(null))
      .finally(() => setCargando(false));
  }, []);

  const ingresar = useCallback(async (email: string, password: string) => {
    setCuenta(await api.ingresar(email, password));
  }, []);
  const registrar = useCallback(async (datos: Registro) => {
    setCuenta(await api.registrar(datos));
  }, []);
  const guardarLicencia = useCallback(async (vencimiento: string) => {
    setCuenta(await api.guardarLicencia(vencimiento));
  }, []);
  const salir = useCallback(async () => {
    await api.salir().catch(() => undefined);
    setCuenta(null);
  }, []);

  const valor = useMemo<Sesion>(
    () => ({
      cuenta,
      modo: cuenta?.rol ?? null,
      cargando,
      usuario: cuenta?.nombre ?? "",
      esOperador: cuenta?.rol === "OPERADOR",
      tiene: (scope) => Boolean(cuenta?.scopes.includes(scope)),
      api,
      ingresar,
      registrar,
      guardarLicencia,
      salir,
    }),
    [cuenta, cargando, ingresar, registrar, guardarLicencia, salir],
  );

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion(): Sesion {
  const sesion = useContext(ContextoSesion);
  if (!sesion) throw new Error("useSesion tiene que usarse dentro de SesionProvider.");
  return sesion;
}
