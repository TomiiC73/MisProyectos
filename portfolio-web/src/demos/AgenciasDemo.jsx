import { useState } from "react";
import { Chip, Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

// Rutas y campos tomados de los controllers y DTO de Agencias/.
const API = {
  "Pruebas de manejo": [
    ["POST", "/api/pruebas/crear-prueba", "Crear una prueba", ["vehiculoId", "interesadoId", "empleadoId"]],
    ["GET", "/api/pruebas/en-curso", "Listar las pruebas en curso"],
    ["PUT", "/api/pruebas/finalizar", "Finalizar una prueba"],
    ["GET", "/api/pruebas/nros-telefono", "Teléfonos de interesados"],
    ["GET", "/api/pruebas/saludo", "Saludo (sin autenticación en la demo local)"],
  ],
  Posiciones: [
    ["POST", "/api/posiciones/verificar", "Verificar un punto"],
    ["PATCH", "/api/posiciones/agregar", "Registrar una posición"],
  ],
  Reportes: [
    ["GET", "/api/reportes/incidentes", "Incidentes"],
    ["GET", "/api/reportes/distancia", "Kilómetros recorridos"],
    ["GET", "/api/reportes/detalle-pruebas/{idVehiculo}", "Detalle de pruebas de un vehículo"],
  ],
  Notificaciones: [
    ["POST", "/api/notificaciones/crear", "Crear una notificación", ["mensaje", "legajo"]],
    ["POST", "/api/notificaciones/crear-promocion", "Notificaciones de promoción"],
  ],
};

export default function AgenciasDemo() {
  const t = useT();
  const [grupo, setGrupo] = useState("Pruebas de manejo");
  const [sel, setSel] = useState(0);
  const [metodo, ruta, que, campos] = API[grupo][sel];
  return (
    <Panel>
      <div className="flex flex-wrap gap-2">
        {Object.keys(API).map((g) => (
          <Chip key={g} active={g === grupo} onClick={() => { setGrupo(g); setSel(0); }}>{t(g)}</Chip>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ul className="space-y-1">
          {API[grupo].map((e, i) => (
            <li key={e[1] + e[0]}>
              <button type="button" onClick={() => setSel(i)} aria-pressed={i === sel} className={`flex w-full gap-3 rounded-md border px-3 py-2.5 text-left text-[13.5px] ${i === sel ? "border-ember-400 bg-raised" : "border-line hover:border-line-strong"}`}>
                <strong className="w-14 shrink-0 text-lagoon-400">{e[0]}</strong>
                <span className="break-all text-fg">{e[1]}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="rounded-md border border-line bg-raised p-5" aria-live="polite">
          <p className="text-xl font-bold text-fg">{t(que)}</p>
          <p className="mt-2 break-all text-[16px] text-fg/65">{metodo} {ruta}</p>
          {campos && (
            <>
              <p className="label mt-5 text-fg/70">{t("Campos del cuerpo")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {campos.map((c) => <li key={c} className="rounded-[3px] border border-line-strong px-2.5 py-1 text-[15.5px] text-fg">{c}</li>)}
              </ul>
            </>
          )}
        </div>
      </div>
      <Note>Explorador de la API: no envía requests (las rutas protegidas requieren un token de Keycloak).</Note>
    </Panel>
  );
}
