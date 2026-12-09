// Las cinco líneas. El color nunca es la única señal: cada una tiene nombre y patrón de trazo.
// `texto` es el color del rótulo sobre el fondo de la línea (se verifica por script en la verificación final).
export const lineas = [
  { id: "backend", nombre: "Backend y Full Stack", corto: "Backend", color: "#D0021B", texto: "#FFFFFF", patron: "solid", dash: null },
  { id: "devsecops", nombre: "DevSecOps", corto: "DevSecOps", color: "#C98300", texto: "#111418", patron: "dashed", dash: "20 9" },
  { id: "ciber", nombre: "Ciberseguridad", corto: "Seguridad", color: "#00875A", texto: "#FFFFFF", patron: "dotted", dash: "2 9" },
  { id: "ia", nombre: "IA aplicada", corto: "IA", color: "#0057B8", texto: "#FFFFFF", patron: "double", dash: null },
  { id: "auto", nombre: "Automatización", corto: "Automatización", color: "#7B2D8E", texto: "#FFFFFF", patron: "dashdot", dash: "20 6 3 6" },
];
export const linea = (id) => lineas.find((l) => l.id === id);

// Posición de cada estación en el mapa (columna) y fila de cada línea.
export const COLUMNA = {
  bonvino: 1, agencias: 2, doctacar: 3, "todo-docker": 4, pipeline: 5, "hackerbank-fido2": 6,
  "escape-room": 7, "hackerbank-vulnerable": 8, "prompt-injection": 9, "deteccion-objetos": 10,
  "pln-toxicidad": 11, "va-monedas": 12, "dino-rl": 13, "n8n-aeropuertos": 14, "n8n-trivia": 15,
};
export const FILA = { backend: 0, devsecops: 1, ciber: 2, ia: 3, auto: 4 };
