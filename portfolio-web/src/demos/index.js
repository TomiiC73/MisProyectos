import { lazy } from "react";

// Demos web de los proyectos que no tienen interfaz propia (se cargan al abrirlos).
export const demos = {
  "deteccion-objetos": lazy(() => import("./DeteccionDemo")),
  "dino-rl": lazy(() => import("./DinoDemo")),
  "pln-toxicidad": lazy(() => import("./ToxicidadDemo")),
  "va-monedas": lazy(() => import("./MonedasDemo")),
  "n8n-aeropuertos": lazy(() => import("./AeropuertosDemo")),
  "n8n-trivia": lazy(() => import("./TriviaDemo")),
  pipeline: lazy(() => import("./PipelineDemo")),
  agencias: lazy(() => import("./AgenciasDemo")),
};
