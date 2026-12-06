import { useEffect, useState } from "react";

// Router por hash, apto para exportar el sitio como estático (sin reglas de
// servidor):  "#/proyecto/<id>" = página de un proyecto; cualquier otro hash
// = página principal (y, si es el id de una sección, ancla a esa sección).
function parse() {
  const hash = window.location.hash;
  const m = hash.match(/^#\/proyecto\/([\w-]+)/);
  if (m) return { page: "project", id: m[1], anchor: "" };
  return { page: "home", id: "", anchor: hash.replace(/^#\/?/, "") };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
