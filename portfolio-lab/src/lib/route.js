import { useEffect, useState } from "react";

// Ruta por hash: #/, #/a, #/b, #/c. Los parámetros van dentro del hash: #/a?t=30
function leer() {
  const crudo = window.location.hash.replace(/^#/, "") || "/";
  const [ruta, query = ""] = crudo.split("?");
  return { ruta: ruta || "/", params: new URLSearchParams(query) };
}

export function useRoute() {
  const [estado, setEstado] = useState(leer);
  useEffect(() => {
    const alCambiar = () => setEstado(leer());
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);
  return estado;
}

// Cambia un parámetro sin agregar una entrada al historial.
export function fijarParametro(clave, valor) {
  const { ruta, params } = leer();
  if (valor == null) params.delete(clave);
  else params.set(clave, valor);
  const q = params.toString();
  window.history.replaceState(null, "", `#${ruta}${q ? "?" + q : ""}`);
}

export const reducirMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Los enlaces internos no pueden usar #ancla (el hash es el router): se desplaza por JavaScript.
export function irA(id, { enfocar = true } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducirMovimiento() ? "auto" : "smooth", block: "start" });
  if (enfocar) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}
