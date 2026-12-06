import { useEffect, useRef, useState } from "react";
import type { AvisoDisponibilidad } from "./api/tipos";
import { urlWebSocket } from "./config";

export type EstadoConexion = "conectando" | "conectado" | "reconectando" | "rechazado";

/**
 * Se conecta a /ws/disponibilidad y reconecta solo, con espera creciente (1 s a 30 s).
 * La sesión va en la cookie, que el navegador manda al abrir la conexión.
 */
export function useDisponibilidad(alRecibir: (a: AvisoDisponibilidad) => void) {
  const [estado, setEstado] = useState<EstadoConexion>("conectando");
  const [detalle, setDetalle] = useState<string>("");
  const [intentos, setIntentos] = useState(0);
  const receptor = useRef(alRecibir);
  receptor.current = alRecibir;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let espera: number | undefined;
    let cerrado = false;
    let fallos = 0;

    const programar = (motivo: string) => {
      if (cerrado) return;
      const ms = Math.min(30000, 1000 * 2 ** fallos);
      fallos += 1;
      setIntentos(fallos);
      setDetalle(`${motivo} Reintento en ${Math.round(ms / 1000)} s.`);
      espera = window.setTimeout(conectar, ms);
    };

    async function conectar() {
      if (cerrado) return;
      setEstado(fallos ? "reconectando" : "conectando");
      ws = new WebSocket(urlWebSocket("/ws/disponibilidad"));
      ws.onopen = () => {
        fallos = 0;
        setIntentos(0);
        setEstado("conectado");
        setDetalle("");
      };
      ws.onmessage = (m) => {
        try {
          receptor.current(JSON.parse(m.data) as AvisoDisponibilidad);
        } catch {
          // Mensaje que no es JSON: se ignora.
        }
      };
      ws.onclose = (e) => {
        ws = null;
        if (cerrado) return;
        if (e.code === 1008) {
          setEstado("rechazado");
          programar(`La API rechazó la conexión: ${e.reason || "sesión vencida o sin permiso"}.`);
        } else {
          setEstado("reconectando");
          programar("Se cortó la conexión.");
        }
      };
    }

    void conectar();
    return () => {
      cerrado = true;
      window.clearTimeout(espera);
      ws?.close(1000);
    };
  }, []);

  return { estado, detalle, intentos };
}
