// Las cinco líneas. El color nunca es la única señal: cada una tiene nombre y patrón de trazo.
// Los colores son variables CSS (subte.css) para tener una versión clara y otra oscura con buen contraste.
const v = (id) => ({ color: `var(--l-${id})`, texto: `var(--l-${id}-t)` });

export const lineas = [
  { id: "backend", nombre: "Backend y Full Stack", corto: "Backend", patron: "solid", dash: null, ...v("backend") },
  { id: "devsecops", nombre: "DevSecOps", corto: "DevSecOps", patron: "dashed", dash: "20 9", ...v("devsecops") },
  { id: "ciber", nombre: "Ciberseguridad", corto: "Seguridad", patron: "dotted", dash: "2 9", ...v("ciber") },
  { id: "ia", nombre: "IA aplicada", corto: "IA", patron: "double", dash: null, ...v("ia") },
  { id: "auto", nombre: "Automatización", corto: "Automatización", patron: "dashdot", dash: "20 6 3 6", ...v("auto") },
];
export const linea = (id) => lineas.find((l) => l.id === id);

// Posición de cada estación en el mapa (columna) y fila de cada línea.
export const COLUMNA = {
  bonvino: 1, agencias: 2, doctacar: 3, "todo-docker": 4, pipeline: 5, "hackerbank-fido2": 6,
  "escape-room": 7, "hackerbank-vulnerable": 8, "prompt-injection": 9, "deteccion-objetos": 10,
  "pln-toxicidad": 11, "va-monedas": 12, "dino-rl": 13, "n8n-aeropuertos": 14, "n8n-trivia": 15,
};
export const FILA = { backend: 0, devsecops: 1, ciber: 2, ia: 3, auto: 4 };
