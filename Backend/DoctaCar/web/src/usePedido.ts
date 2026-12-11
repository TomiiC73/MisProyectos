import { useCallback, useEffect, useRef, useState } from "react";
import { comoProblema } from "./api/cliente";
import type { Problema } from "./api/tipos";

export interface FallaApi {
  problema: Problema;
  correlationId?: string;
}

/** Hook (los hooks de React tienen que empezar con "use"). Ejecuta un pedido al montar y cada vez que cambia `pedido`; expone datos, error y recargar. */
export function usePedido<T>(pedido: (() => Promise<T>) | null) {
  const [datos, setDatos] = useState<T | null>(null);
  const [falla, setFalla] = useState<FallaApi | null>(null);
  const [cargando, setCargando] = useState(false);
  const ultimo = useRef(0);

  const recargar = useCallback(async () => {
    if (!pedido) return;
    const numero = ++ultimo.current;
    setCargando(true);
    try {
      const r = await pedido();
      if (numero === ultimo.current) {
        setDatos(r);
        setFalla(null);
      }
    } catch (e) {
      if (numero === ultimo.current) setFalla(comoProblema(e));
    } finally {
      if (numero === ultimo.current) setCargando(false);
    }
  }, [pedido]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { datos, falla, cargando, recargar, setDatos };
}
