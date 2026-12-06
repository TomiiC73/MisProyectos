import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useSesion } from "../auth/Sesion";
import type { Scope } from "../config";
import { etiqueta } from "../formato";

/** Botón que se deshabilita si la cuenta no tiene el scope, y lo explica en el tooltip. */
export function BotonScope({
  scope,
  children,
  className = "boton",
  ...resto
}: { scope: Scope; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { tiene } = useSesion();
  const permitido = tiene(scope);
  return (
    <button
      {...resto}
      className={className}
      disabled={!permitido || resto.disabled}
      title={permitido ? resto.title : "Tu cuenta no tiene permiso para esta acción"}
    >
      {children}
    </button>
  );
}

export function Estado({ valor }: { valor: string }) {
  return <span className={`estado estado-${valor.toLowerCase().replace(/_/g, "-")}`}>{etiqueta(valor)}</span>;
}

/** Sección que pide un permiso que la cuenta no tiene. El scope queda en el atributo, no en el texto. */
export function SinScope({ scope }: { scope: Scope }) {
  return (
    <div className="aviso aviso-info" data-scope={scope}>
      Tu cuenta no tiene permiso para ver esta sección.
    </div>
  );
}

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div className="cargando" role="status">
      <span className="spinner" aria-hidden /> {texto}
    </div>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <div className="vacio">{children}</div>;
}

export function Campo({ etiqueta: texto, error, children }: { etiqueta: string; error?: string; children: ReactNode }) {
  return (
    <label className={error ? "campo campo-con-error" : "campo"}>
      <span>{texto}</span>
      {children}
      {error && <small className="error-campo">{error}</small>}
    </label>
  );
}
