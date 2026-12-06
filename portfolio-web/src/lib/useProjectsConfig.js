import { useEffect, useState } from "react";

// Lee ./projects.config.json en runtime (no se compila dentro del bundle):
// asi, al desplegar, se cambia solo ese archivo. Si falla la carga, no se
// muestra ningun boton (nunca un enlace roto).
export function useProjectsConfig() {
  const [config, setConfig] = useState({});
  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}projects.config.json`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((j) => alive && setConfig(j.projects ?? {}))
      .catch(() => alive && setConfig({}));
    return () => {
      alive = false;
    };
  }, []);
  return config;
}

export function linksFor(config, id) {
  const c = config[id] ?? {};
  return {
    demo: c.demoEnabled && c.demoUrl ? c.demoUrl : null,
    repo: c.repoUrl || null,
  };
}
