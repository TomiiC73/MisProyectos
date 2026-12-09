import { lazy, Suspense, useEffect } from "react";
import { useRoute } from "./lib/route.js";
import Selector from "./Selector.jsx";
import "./switcher.css";

// Cada variante es un paquete aparte: quien abre una no descarga las otras.
const variantes = {
  "/a": { nombre: "A · El resaltador", Componente: lazy(() => import("./variants/resaltador/Resaltador.jsx")) },
  "/b": { nombre: "B · Mapa de subte", Componente: lazy(() => import("./variants/subte/Subte.jsx")) },
  "/c": { nombre: "C · La prueba", Componente: lazy(() => import("./variants/prueba/Prueba.jsx")) },
};

export default function App() {
  const { ruta, params } = useRoute();
  const v = variantes[ruta];

  useEffect(() => {
    document.title = v ? `Tomás Carrió · ${v.nombre}` : "Tomás Carrió · Portafolio, tres propuestas";
    window.scrollTo(0, 0);
  }, [ruta, v]);

  if (!v) return <Selector />;
  const { Componente } = v;
  return (
    <>
      <Suspense fallback={<p className="cargando" role="status">Cargando propuesta…</p>}>
        <Componente params={params} />
      </Suspense>
      <nav className="switcher" aria-label="Cambiar de propuesta">
        <a href="#/">Comparar</a>
        {Object.entries(variantes).map(([r, x]) => (
          <a key={r} href={`#${r}`} aria-current={r === ruta ? "page" : undefined}>
            {x.nombre.slice(0, 1)}
            <span className="sr-only">{x.nombre.slice(1)}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
