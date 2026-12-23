import type { ReactNode } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { useSesion } from "./auth/Sesion";
import { Layout } from "./componentes/Layout";
import { ContratoPagina } from "./paginas/ContratoPagina";
import { Disponibilidad } from "./paginas/Disponibilidad";
import { Ingreso } from "./paginas/Ingreso";
import { Inicio } from "./paginas/Inicio";
import { Reservas } from "./paginas/Reservas";
import { SesionPagina } from "./paginas/SesionPagina";
import { Vehiculos } from "./paginas/Vehiculos";

/** Las pantallas de operación son solo para operadores: un cliente vuelve al inicio. */
function ConSesion({ children, operador }: { children: ReactNode; operador?: boolean }) {
  const { modo, cargando, esOperador } = useSesion();
  if (cargando) return null;
  if (!modo) return <Navigate to="/ingresar" replace />;
  return !operador || esOperador ? <>{children}</> : <Navigate to="/" replace />;
}

function NoEncontrada() {
  return (
    <div className="vacio">
      <h1>No encontramos esta página</h1>
      <p>La dirección no existe o cambió de lugar.</p>
      <Link to="/" className="boton boton-primario">
        Volver al inicio
      </Link>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="ingresar" element={<Ingreso />} />
        <Route index element={<Inicio />} />
        <Route path="vehiculos" element={<ConSesion operador><Vehiculos /></ConSesion>} />
        <Route path="reservas" element={<ConSesion><Reservas /></ConSesion>} />
        <Route path="contratos" element={<ConSesion operador><ContratoPagina /></ConSesion>} />
        <Route path="contratos/:id" element={<ConSesion><ContratoPagina /></ConSesion>} />
        <Route path="disponibilidad" element={<ConSesion operador><Disponibilidad /></ConSesion>} />
        <Route path="sesion" element={<ConSesion><SesionPagina /></ConSesion>} />
        <Route path="flota" element={<Navigate to="/disponibilidad" replace />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
