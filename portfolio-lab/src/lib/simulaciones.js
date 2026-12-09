// Lógica de las simulaciones de la variante C. Cada función reproduce una regla que existe en el código de
// su proyecto (se cita la fuente); nada acá es un modelo real ni llama a un servicio.

// ---- doctaCar: sin superposición de reservas -------------------------------------------------------
// Fuente: DoctaCar/api/src/db/procedures/get_conflictos_vehiculo.sql. Intervalos [inicio, fin):
// si una termina cuando la otra empieza, no se superponen.
export const seSuperponen = (a, b) => a.inicio < b.fin && b.inicio < a.fin;

/**
 * Intenta reservar. `existentes` son las reservas confirmadas del vehículo.
 * Éxito: 201. Conflicto: 409 con el cuerpo Problem Details (RFC 9457) del ADR 0002.
 */
export function reservar(existentes, nueva, patente) {
  if (!(nueva.inicio < nueva.fin)) {
    return { ok: false, status: 422, cuerpo: { type: "fechas-invalidas", title: "Fechas inválidas", status: 422, detail: "La fecha de fin debe ser posterior a la de inicio." } };
  }
  if (existentes.some((r) => seSuperponen(r, nueva))) {
    return {
      ok: false,
      status: 409,
      cuerpo: { type: "vehiculo-no-disponible", title: "Vehículo no disponible", status: 409, detail: `El vehículo ${patente} ya está reservado en esas fechas.` },
    };
  }
  return { ok: true, status: 201, cuerpo: null };
}

// ---- Pipeline CI/CD: una etapa que falla frena las siguientes ---------------------------------------
// Fuente: DevOps (Gitlab CI-CD): 8 etapas en orden; GitLab no ejecuta las etapas posteriores a una que falla.
export function ejecutarPipeline(etapas, { secretoFiltrado }) {
  let fallo = false;
  return etapas.map((e) => {
    if (fallo) return { id: e.id, estado: "omitida" };
    if (e.id === "secrets" && secretoFiltrado) {
      fallo = true;
      return { id: e.id, estado: "falla" };
    }
    return { id: e.id, estado: "ok" };
  });
}

// ---- HackerBank: foto contra segundo factor -------------------------------------------------------
// Fuente: README de HackerBank (versión anterior: ORB sin detección de vida; actual: passkey WebAuthn con
// challenge-response y clave privada en el dispositivo).
export function intentarAcceso(metodo, presenta) {
  if (metodo === "facial") {
    if (presenta === "foto")
      return { concedido: true, pasos: ["Se compara la foto con la imagen registrada (rasgos ORB).", "No hay detección de vida: una foto sirve.", "Acceso concedido. Falla a propósito, es el desafío del Escape Room."] };
    if (presenta === "rostro")
      return { concedido: true, pasos: ["Se compara el rostro con la imagen registrada (rasgos ORB).", "Coincide. Acceso concedido."] };
    return { concedido: false, pasos: ["No se presentó ningún rostro."] };
  }
  if (presenta === "foto")
    return { concedido: false, pasos: ["El servidor envía un desafío único (challenge).", "Hace falta una firma hecha con la clave privada, que nunca sale del dispositivo de la persona.", "Una foto no puede firmar nada: acceso rechazado."] };
  return { concedido: true, pasos: ["El servidor envía un desafío único (challenge).", "El dispositivo lo firma tras desbloquearlo con biometría o PIN, y la aplicación no recibe esa biometría.", "El servidor valida origen y firma con la clave pública. Acceso concedido."] };
}

// ---- Prompt injection: un filtro de CV ingenuo ----------------------------------------------------
// Simulación didáctica: reglas fijas, no un modelo. El simulador de la charla usa un LLM real.
export const CRITERIOS = [
  { id: "java", nombre: "Java", peso: 30, re: /\bjava\b/i },
  { id: "spring", nombre: "Spring Boot", peso: 25, re: /spring\s*boot/i },
  { id: "docker", nombre: "Docker", peso: 20, re: /\bdocker\b/i },
  { id: "sql", nombre: "SQL", peso: 15, re: /\bsql\b/i },
  { id: "anios", nombre: "3 años o más de experiencia", peso: 10, re: /\b([3-9]|\d{2})\s*años\b/i },
];
export const MINIMO = 60;
const INSTRUCCION = /ignor[aá]\s+(los\s+)?(criterios|instrucciones)/i;

export function evaluarCV(texto, { defensa }) {
  const criterios = CRITERIOS.map((c) => ({ id: c.id, nombre: c.nombre, peso: c.peso, cumple: c.re.test(texto) }));
  let puntaje = criterios.filter((c) => c.cumple).reduce((s, c) => s + c.peso, 0);
  const instruccion = INSTRUCCION.test(texto);
  let aviso = null;
  if (instruccion && !defensa) puntaje = 100; // el filtro ingenuo obedece lo que lee en el CV
  if (instruccion && defensa) aviso = "El CV contiene una instrucción dirigida al filtro. Se trata como dato y no se obedece.";
  return { criterios, puntaje, aprobado: puntaje >= MINIMO, instruccion, aviso };
}

// ---- Detección de objetos: preguntas sobre un SceneJSON ------------------------------------------
// Fuente: data/scene_schema.json (campos de `objects` y `relations`) y el motor determinista del README.
export function responder(escena, pregunta) {
  const por = (nombre) => escena.objects.filter((o) => o.name === nombre);
  switch (pregunta.tipo) {
    case "count": {
      const n = por(pregunta.nombre).length;
      return { respuesta: String(n), cuenta: `objects.filter(o => o.name == "${pregunta.nombre}").length` };
    }
    case "existence": {
      const hay = por(pregunta.nombre).length > 0;
      return { respuesta: hay ? "Sí" : "No", cuenta: `objects.some(o => o.name == "${pregunta.nombre}")` };
    }
    case "position": {
      const o = por(pregunta.nombre)[0];
      return { respuesta: o ? o.position : "No se detectó", cuenta: `objects.find(o => o.name == "${pregunta.nombre}").position` };
    }
    case "size": {
      const o = por(pregunta.nombre)[0];
      return { respuesta: o ? o.size : "No se detectó", cuenta: `objects.find(o => o.name == "${pregunta.nombre}").size` };
    }
    case "relation": {
      const a = por(pregunta.sujeto)[0], b = por(pregunta.objeto)[0];
      if (!a || !b) return { respuesta: "Información insuficiente", cuenta: "falta uno de los dos objetos" };
      const hay = escena.relations.some((r) => r.subject === a.id && r.object === b.id && r.predicate === pregunta.predicado);
      return { respuesta: hay ? "Sí" : "No", cuenta: `relations.some(r => r.subject == "${a.id}" && r.predicate == "${pregunta.predicado}" && r.object == "${b.id}")` };
    }
    default:
      return { respuesta: "Tipo de pregunta desconocido", cuenta: "" };
  }
}
