"use strict";
// Cliente de la API de Agencias. Todas las rutas pasan por el API Gateway (/api, mismo origen).
const $ = (id) => document.getElementById(id);
const tokenInput = $("token");
tokenInput.value = sessionStorage.getItem("agencias.token") || "";
tokenInput.addEventListener("input", () => sessionStorage.setItem("agencias.token", tokenInput.value.trim()));

// Demo elegida con el botón: responde el navegador, sin llamar al backend.
let enDemo = false;
function avisar(texto) { $("aviso-demo").hidden = !texto; $("aviso-demo").textContent = texto || ""; }

async function api(path, { method = "GET", body, query } = {}) {
  if (enDemo && !path.endsWith("/saludo")) return demo(path, { body, query });
  const url = new URL(path, location.origin);
  if (query) Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const tk = tokenInput.value.trim();
  if (tk && !path.endsWith("/saludo")) headers.Authorization = "Bearer " + tk;
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let data = text;
  try { data = text ? JSON.parse(text) : null; } catch { /* texto plano */ }
  const rechazado = res.status === 401 || res.status === 403;
  avisar();
  if (tk && rechazado) {
    avisar("Modo demostración: el backend rechazó el token (" + res.status + "). Lo que ves son datos ficticios simulados en el navegador.");
    return demo(path, { body, query });
  }
  if (!res.ok) {
    const why = res.status === 401 ? "No autenticado: falta un token válido."
      : res.status === 403 ? "Sin permiso: el token no tiene el rol requerido."
      : res.status === 404 ? "No encontrado." : "Error " + res.status + ".";
    const e = new Error(why); e.status = res.status; throw e;
  }
  return { status: res.status, data };
}

function show(out, texto, bad) {
  out.hidden = false;
  out.className = bad ? "out bad" : "out";
  out.textContent = texto;
}

async function guard(btn, fn) {
  btn.disabled = true;
  try { await fn(); } finally { btn.disabled = false; }
}

function celda(texto) { const td = document.createElement("td"); td.textContent = texto ?? ""; return td; }

// "2026-01-16T11:30:00" → "16/01/2026, 11:30"
function fecha(valor) {
  const d = new Date(valor);
  return !valor || isNaN(d) ? valor ?? "" : d.toLocaleString("es-AR",
    { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

// columnas: [título, función que saca el texto de cada fila]. accion agrega un botón al final de cada una.
function tabla(filas, columnas, accion) {
  const wrap = document.createElement("div"); wrap.className = "scroll";
  const t = document.createElement("table");
  const cabecera = t.createTHead().insertRow();
  [...columnas.map(([titulo]) => titulo), ...(accion ? ["Acción"] : [])].forEach((titulo) => {
    const th = document.createElement("th"); th.scope = "col"; th.textContent = titulo; cabecera.append(th);
  });
  const tb = t.createTBody();
  filas.forEach((f) => {
    const tr = tb.insertRow();
    tr.append(...columnas.map(([, valor]) => celda(valor(f))));
    if (accion) tr.insertCell().append(accion(f));
  });
  wrap.append(t);
  return wrap;
}

const interesado = (p) => p.nombreInteresado + " " + p.apellidoInteresado;
const empleado = (p) => p.nombreEmpleado + " " + p.apellidoEmpleado;

function botonFinalizar(p) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "ghost"; b.textContent = "Finalizar";
  b.setAttribute("aria-label", "Finalizar la prueba " + p.id);
  b.addEventListener("click", () => {
    $("idPrueba").value = p.id;
    $("o-fin").hidden = true;
    $("comentarios").focus();
  });
  return b;
}

async function cargarCurso() {
  const box = $("curso");
  box.innerHTML = "";
  const msg = document.createElement("p");
  msg.className = "empty"; msg.textContent = "Cargando…"; box.append(msg);
  try {
    const { status, data } = await api("/api/pruebas/en-curso");
    box.innerHTML = "";
    if (status === 204 || !Array.isArray(data) || data.length === 0) {
      msg.textContent = "No hay pruebas en curso."; box.append(msg); return;
    }
    box.append(tabla(data, [["Id", (p) => p.id], ["Patente", (p) => p.patente], ["Interesado", interesado],
      ["Empleado", empleado], ["Inicio", (p) => fecha(p.fechaHoraInicio)]], botonFinalizar));
  } catch (e) {
    box.innerHTML = ""; msg.className = "err"; msg.textContent = "No se pudo cargar: " + e.message; box.append(msg);
  }
}

async function estado() {
  const el = $("estado");
  try {
    const { data } = await api("/api/pruebas/saludo");
    el.textContent = "API conectada · " + String(data).slice(0, 40); el.className = "status ok";
  } catch { el.textContent = "API sin respuesta"; el.className = "status bad"; }
}

$("recargar").addEventListener("click", (e) => guard(e.target, cargarCurso));

$("f-crear").addEventListener("submit", (e) => {
  e.preventDefault();
  guard(e.submitter, async () => {
    const o = $("o-crear");
    try {
      const { data } = await api("/api/pruebas/crear-prueba", { method: "POST", body: {
        vehiculoId: Number($("vehiculoId").value), interesadoId: Number($("interesadoId").value), empleadoId: Number($("empleadoId").value) } });
      show(o, "Prueba " + data.id + " creada. Ya figura en la lista de pruebas en curso."); e.target.reset(); cargarCurso();
    } catch (err) { show(o, err.message, true); }
  });
});

$("f-fin").addEventListener("submit", (e) => {
  e.preventDefault();
  guard(e.submitter, async () => {
    const o = $("o-fin");
    try {
      const { data } = await api("/api/pruebas/finalizar", { method: "PUT",
        query: { idPrueba: $("idPrueba").value, comentarios: $("comentarios").value } });
      show(o, "Prueba " + data.id + " finalizada."); e.target.reset(); cargarCurso();
    } catch (err) { show(o, err.message, true); }
  });
});

const COLUMNAS = {
  incidentes: [["Fecha", (r) => fecha(r.fechaHoraIncidente)], ["Patente", (r) => r.patente],
    ["Interesado", (r) => r.interesadoNombre + " " + r.interesadoApellido], ["Empleado", empleado], ["Incidente", (r) => r.descripcionIncidente]],
  detalle: [["Prueba", (r) => r.pruebaId], ["Patente", (r) => r.patente], ["Interesado", interesado], ["Empleado", empleado],
    ["Inicio", (r) => fecha(r.fechaHoraInicio)], ["Fin", (r) => (r.fechaHoraFin ? fecha(r.fechaHoraFin) : "En curso")], ["Comentarios", (r) => r.comentarios]],
};
let rep = "incidentes";
document.querySelectorAll("[data-rep]").forEach((b) => b.addEventListener("click", () => {
  rep = b.dataset.rep;
  document.querySelectorAll("[data-rep]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
  $("rep-extra").hidden = rep !== "detalle";
  $("repVehiculo").required = rep === "detalle";
  $("o-rep").hidden = true;
}));
$("f-rep").addEventListener("submit", (e) => {
  e.preventDefault();
  guard(e.submitter, async () => {
    const o = $("o-rep"), columnas = COLUMNAS[rep];
    try {
      const path = rep === "incidentes" ? "/api/reportes/incidentes"
        : "/api/reportes/detalle-pruebas/" + encodeURIComponent($("repVehiculo").value);
      const { data } = await api(path);
      if (!Array.isArray(data) || data.length === 0) return show(o, "Sin resultados.");
      o.hidden = false; o.className = "resultado"; o.replaceChildren(tabla(data, columnas));
    } catch (err) { show(o, err.message, true); }
  });
});

function usarDemo(activar) {
  enDemo = activar;
  $("ver-demo").textContent = activar ? "Salir de la demo" : "Ver demo con datos ficticios";
  $("ver-demo").setAttribute("aria-pressed", activar);
  ["o-crear", "o-fin", "o-rep"].forEach((id) => { $(id).hidden = true; });
  avisar(activar && "Modo demostración: lo que ves son datos ficticios simulados en el navegador. No se guarda nada.");
  cargarCurso();
}
$("ver-demo").addEventListener("click", () => usarDemo(!enDemo));
tokenInput.addEventListener("change", () => usarDemo(false));

// ?demo: así se publica, sin backend. Arranca en la demo y sin las opciones de token.
if (new URLSearchParams(location.search).has("demo")) {
  document.querySelectorAll("#t-token ~ :not(#aviso-demo)").forEach((el) => { el.hidden = true; });
  $("estado").textContent = "Demo con datos ficticios";
  usarDemo(true);
} else {
  estado();
  cargarCurso();
}
