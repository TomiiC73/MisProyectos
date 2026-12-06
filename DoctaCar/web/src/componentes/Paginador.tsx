import type { Pagina } from "../api/cliente";

/** Controles del paginado. Los números los calcula el backend. */
export function Paginador({
  datos,
  opciones = [10, 25, 50, 100],
  onPagina,
  onTamanio,
}: {
  datos: Pagina<unknown>;
  opciones?: number[];
  onPagina: (pagina: number) => void;
  onTamanio: (tamanio: number) => void;
}) {
  const { pagina, paginas, tamanio, total, items } = datos;
  const desde = total === 0 ? 0 : (pagina - 1) * tamanio + 1;
  return (
    <nav className="paginador" aria-label="Paginado">
      <label>
        <span>Mostrar</span>
        <select value={tamanio} onChange={(e) => onTamanio(Number(e.target.value))}>
          {opciones.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <span className="paginador-rango">
        {desde}–{desde + Math.max(items.length - 1, 0)} de {total}
      </span>
      <div>
        <button className="boton" type="button" disabled={pagina <= 1} onClick={() => onPagina(pagina - 1)}>
          Anterior
        </button>
        <span>
          Página {pagina} de {paginas}
        </span>
        <button className="boton" type="button" disabled={pagina >= paginas} onClick={() => onPagina(pagina + 1)}>
          Siguiente
        </button>
      </div>
    </nav>
  );
}
