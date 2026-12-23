"use strict";
// Modo demostración: SOLO del lado del navegador. Con el botón "Ver demo", o cuando el
// backend rechaza el token (401/403), se responde con datos ficticios en memoria para recorrer la aplicación.
// No autentica a nadie ni modifica la base: el backend sigue validando como siempre.
const demo = (() => {
  let siguiente = 4;
  const nombres = { 1: ["Ana", "Ejemplo"], 2: ["Bruno", "Muestra"], 3: ["Carla", "Prueba"] };
  const persona = (id) => nombres[id] || ["Interesado", "#" + id];
  // Hora local, como la manda el backend (toISOString da UTC)
  const ahora = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); };
  const pruebas = [
    { id: 1, vehiculoId: 1, patente: "DEMO001", interesadoId: 1, empleado: ["Empleado", "Demo"], inicio: "2026-01-15T10:00:00", fin: "2026-01-15T10:40:00", comentarios: "Sin observaciones." },
    { id: 2, vehiculoId: 2, patente: "DEMO002", interesadoId: 2, empleado: ["Empleado", "Demo"], inicio: "2026-01-16T11:30:00", fin: null, comentarios: null },
    { id: 3, vehiculoId: 3, patente: "DEMO003", interesadoId: 3, empleado: ["Empleado", "Demo"], inicio: "2026-01-16T12:15:00", fin: null, comentarios: null },
  ];
  const fila = (p) => {
    const [nombreInteresado, apellidoInteresado] = persona(p.interesadoId);
    return { patente: p.patente, nombreInteresado, apellidoInteresado, nombreEmpleado: p.empleado[0], apellidoEmpleado: p.empleado[1], fechaHoraInicio: p.inicio };
  };
  const fallo = (texto) => { throw new Error(texto); };

  return (path, { body, query } = {}) => {
    if (path === "/api/pruebas/en-curso") {
      const data = pruebas.filter((p) => !p.fin).map((p) => ({ id: p.id, ...fila(p) }));
      return { status: data.length ? 200 : 204, data };
    }
    if (path === "/api/pruebas/crear-prueba") {
      if (pruebas.some((p) => !p.fin && p.vehiculoId === body.vehiculoId)) fallo("El vehículo ya está en una prueba en curso (409).");
      const p = { id: siguiente++, vehiculoId: body.vehiculoId, patente: "DEMO" + String(body.vehiculoId).padStart(3, "0"),
        interesadoId: body.interesadoId, empleado: ["Empleado", "#" + body.empleadoId], inicio: ahora(), fin: null, comentarios: null };
      pruebas.push(p);
      return { status: 201, data: { id: p.id, ...fila(p) } };
    }
    if (path === "/api/pruebas/finalizar") {
      const p = pruebas.find((x) => x.id === Number(query.idPrueba));
      if (!p) fallo("No encontrado.");
      if (p.fin) fallo("La prueba ya estaba finalizada (409).");
      p.fin = ahora(); p.comentarios = query.comentarios;
      return { status: 200, data: { id: p.id, ...fila(p), fechaHoraFin: p.fin, comentarios: p.comentarios } };
    }
    if (path === "/api/reportes/incidentes") {
      const { patente, nombreInteresado, apellidoInteresado, nombreEmpleado, apellidoEmpleado } = fila(pruebas[0]);
      return { status: 200, data: [{ patente, interesadoNombre: nombreInteresado, interesadoApellido: apellidoInteresado,
        nombreEmpleado, apellidoEmpleado, fechaHoraIncidente: "2026-01-15T10:20:00", descripcionIncidente: "El vehículo salió del radio permitido." }] };
    }
    if (path.startsWith("/api/reportes/detalle-pruebas/")) {
      const id = Number(path.split("/").pop());
      return { status: 200, data: pruebas.filter((p) => p.vehiculoId === id).map((p) => ({ pruebaId: p.id, ...fila(p), fechaHoraFin: p.fin, comentarios: p.comentarios })) };
    }
    return fallo("No encontrado.");
  };
})();
