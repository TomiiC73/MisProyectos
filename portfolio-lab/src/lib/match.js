// Cruza el texto de una búsqueda laboral con las tecnologías del perfil.
// Todo ocurre en el navegador: el texto no se envía ni se guarda. Solo informa coincidencias:
// no puntúa, no promete y no juzga lo que el texto pide y no está en la lista.

const LIMITE = 20000; // caracteres; suficiente para cualquier aviso y acota el costo

export function normalizar(s) {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

// "java" no debe encontrarse dentro de "javascript": se exige borde de palabra a ambos lados.
// Los caracteres + # se tratan como parte de la palabra (c++, c#).
function regexDe(alias) {
  return new RegExp(`(^|[^a-z0-9+#])${escapar(normalizar(alias).trim())}(?![a-z0-9+#])`);
}

/** @returns {{nombre:string, area:string, proyectos:string[], alias:string}[]} */
export function coincidencias(texto, tecnologias) {
  const t = normalizar(texto).slice(0, LIMITE);
  if (!t.trim()) return [];
  const halladas = [];
  for (const tec of tecnologias) {
    const alias = tec.alias.find((a) => a.trim() && regexDe(a).test(t));
    if (alias) halladas.push({ nombre: tec.nombre, area: tec.area, proyectos: tec.proyectos, alias });
  }
  return halladas;
}

/**
 * Ordena las estaciones (proyectos) por cuántos requisitos del texto cubren.
 * Desempate: caso completo primero, después el orden original.
 */
export function recorrido(halladas, proyectos) {
  const por = new Map();
  for (const h of halladas) {
    for (const id of h.proyectos) {
      if (!por.has(id)) por.set(id, []);
      por.get(id).push(h.nombre);
    }
  }
  const estaciones = proyectos
    .map((p, orden) => ({ id: p.id, aciertos: por.get(p.id) ?? [], destacado: !!p.destacado, orden }))
    .filter((e) => e.aciertos.length > 0)
    .sort((a, b) => b.aciertos.length - a.aciertos.length || Number(b.destacado) - Number(a.destacado) || a.orden - b.orden)
    .map(({ id, aciertos }) => ({ id, aciertos }));
  return {
    estaciones,
    cubiertas: halladas.filter((h) => h.proyectos.length > 0).map((h) => h.nombre),
    // En el CV, sin un proyecto público que lo respalde.
    sinProyecto: halladas.filter((h) => h.proyectos.length === 0).map((h) => h.nombre),
  };
}
