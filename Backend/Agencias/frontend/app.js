"use strict";
// Cliente de la API de Agencias. Todas las rutas pasan por el API Gateway (/api, mismo origen).
const $ = (id) => document.getElementById(id);
const tokenInput = $("token");
tokenInput.value = sessionStorage.getItem("agencias.token") || "";
tokenInput.addEventListener("input", () => sessionStorage.setItem("agencias.token", tokenInput.value.trim()));

async function api(path, { method = "GET", body, query } = {}) {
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
  $("aviso-demo").hidden = !(tk && rechazado);
  if (tk && rechazado) {
    $("aviso-demo").textContent = "Modo demostración: el backend rechazó el token (" + res.status + "). Lo que ves son datos ficticios simulados en el navegador.";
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

function show(out, value, bad) {
  out.hidden = false;
  out.classList.toggle("bad", !!bad);
  out.textContent = typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

async function guard(btn, fn) {
  btn.disabled = true;
  try { await fn(); } finally { btn.disabled = false; }
}

function celda(texto) { const td = document.createElement("td"); td.textContent = texto ?? ""; return td; }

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
    const wrap = document.createElement("div"); wrap.className = "scroll";
    const t = document.createElement("table");
    t.innerHTML = "<thead><tr><th>Patente</th><th>Interesado</th><th>Empleado</th><th>Inicio</th></tr></thead>";
    const tb = document.createElement("tbody");
    data.forEach((p) => {
      const tr = document.createElement("tr");
      tr.append(celda(p.patente), celda(p.nombreInteresado + " " + p.apellidoInteresado),
        celda(p.nombreEmpleado + " " + p.apellidoEmpleado), celda(p.fechaHoraInicio));
      tb.append(tr);
    });
    t.append(tb); wrap.append(t); box.append(wrap);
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
      show(o, data); cargarCurso();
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
      show(o, data); cargarCurso();
    } catch (err) { show(o, err.message, true); }
  });
});

let rep = "incidentes";
document.querySelectorAll("[data-rep]").forEach((b) => b.addEventListener("click", () => {
  rep = b.dataset.rep;
  document.querySelectorAll("[data-rep]").forEach((x) => x.classList.toggle("on", x === b));
  $("rep-extra").hidden = rep !== "detalle";
}));
$("f-rep").addEventListener("submit", (e) => {
  e.preventDefault();
  guard(e.submitter, async () => {
    const o = $("o-rep");
    try {
      const path = rep === "incidentes" ? "/api/reportes/incidentes"
        : "/api/reportes/detalle-pruebas/" + encodeURIComponent($("repVehiculo").value || "0");
      const { status, data } = await api(path);
      show(o, status === 204 ? "Sin resultados." : data);
    } catch (err) { show(o, err.message, true); }
  });
});

tokenInput.addEventListener("change", () => { $("aviso-demo").hidden = true; cargarCurso(); });

estado();
cargarCurso();
