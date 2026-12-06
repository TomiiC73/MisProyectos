/** URL del WebSocket: mismo origen que el panel, con ws:// o wss://. */
export function urlWebSocket(ruta: string): string {
  return window.location.origin.replace(/^http/, "ws") + ruta;
}

export const SCOPES = [
  "read:vehiculos",
  "write:vehiculos",
  "read:reservas",
  "write:reservas",
  "confirm:reservas",
] as const;

export type Scope = (typeof SCOPES)[number];
