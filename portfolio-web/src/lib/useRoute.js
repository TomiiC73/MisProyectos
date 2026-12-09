import { useEffect, useState } from "react";

// Router por hash, apto para exportar el sitio como estático (sin reglas de servidor):
//   #/stack                 = vista del stack
//   #/proyectos             = mapa de proyectos
//   #/proyecto/<id>         = página de un proyecto (con /demo salta a su demostración)
//   cualquier otro hash     = portada (y, si es el id de una sección, ancla a esa sección).
// "#stack" y "#proyectos" (sin barra) siguen funcionando: eran anclas de la versión anterior.
function parse() {
  const hash = window.location.hash;
  const m = hash.match(/^#\/proyecto\/([\w-]+)(\/demo)?/);
  if (m) return { page: "project", id: m[1], demo: !!m[2], anchor: "" };
  const limpio = hash.replace(/^#\/?/, "");
  if (limpio === "stack") return { page: "stack", id: "", demo: false, anchor: "" };
  if (limpio === "proyectos") return { page: "proyectos", id: "", demo: false, anchor: "" };
  return { page: "home", id: "", demo: false, anchor: limpio };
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
