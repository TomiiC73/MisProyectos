import { useCallback, useMemo, useState, type FormEvent } from "react";
import { comoProblema } from "../api/cliente";
import type { FiltrosVehiculos } from "../api/recursos";
import { CATEGORIAS, ESTADOS_VEHICULO, type Vehiculo } from "../api/tipos";
import { useSesion } from "../auth/Sesion";
import { BotonScope, Campo, Cargando, Estado, SinScope, Vacio } from "../componentes/Comunes";
import { Confirmar, Modal } from "../componentes/Modal";
import { Paginador } from "../componentes/Paginador";
import { AvisoProblema } from "../componentes/Problema";
import { aIso, etiqueta, mostrarPesos } from "../formato";
import { usePedido, type FallaApi } from "../usePedido";
import { SelectorFechaHora } from "../componentes/SelectorFecha";

const SUCURSALES = ["Córdoba Centro", "Aeropuerto", "Nueva Córdoba"];
const FILTROS_VACIOS = { categoria: "", sucursal: "", estado: "", desde: "", hasta: "" };

export function Vehiculos() {
  const { api, tiene } = useSesion();
  const [borrador, setBorrador] = useState(FILTROS_VACIOS);
  const [filtros, setFiltros] = useState<FiltrosVehiculos>({});
  const [editando, setEditando] = useState<Vehiculo | "nuevo" | null>(null);
  const [dandoDeBaja, setDandoDeBaja] = useState<Vehiculo | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(10);

  const pedido = useCallback(
    () => api.listarVehiculosPagina({ ...filtros, pagina, tamanio }),
    [api, filtros, pagina, tamanio],
  );
  const { datos, falla, cargando, recargar } = usePedido(tiene("read:vehiculos") ? pedido : null);

  if (!tiene("read:vehiculos")) return <SinScope scope="read:vehiculos" />;

  const aplicar = (e: FormEvent) => {
    e.preventDefault();
    setPagina(1);
    setFiltros({
      categoria: borrador.categoria,
      sucursal: borrador.sucursal,
      estado: borrador.estado,
      disponibleDesde: aIso(borrador.desde),
      disponibleHasta: aIso(borrador.hasta),
    });
  };

  const limpiar = () => {
    setBorrador(FILTROS_VACIOS);
    setPagina(1);
    setFiltros({});
  };

  const alGuardar = (v: Vehiculo, nuevo: boolean) => {
    setEditando(null);
    setAviso(nuevo ? `Vehículo ${v.patente} creado.` : `Vehículo ${v.patente} actualizado.`);
    void recargar();
  };

  return (
    <>
      <div className="encabezado">
        <h1>Vehículos</h1>
        <BotonScope scope="write:vehiculos" className="boton boton-primario" onClick={() => setEditando("nuevo")}>
          Nuevo vehículo
        </BotonScope>
      </div>

      <form className="filtros tarjeta" onSubmit={aplicar}>
        <Campo etiqueta="Categoría">
          <select value={borrador.categoria} onChange={(e) => setBorrador({ ...borrador, categoria: e.target.value })}>
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {etiqueta(c)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Sucursal">
          <select value={borrador.sucursal} onChange={(e) => setBorrador({ ...borrador, sucursal: e.target.value })}>
            <option value="">Todas</option>
            {SUCURSALES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Estado">
          <select value={borrador.estado} onChange={(e) => setBorrador({ ...borrador, estado: e.target.value })}>
            <option value="">Todos</option>
            {ESTADOS_VEHICULO.map((c) => (
              <option key={c} value={c}>
                {etiqueta(c)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Disponible desde">
          <SelectorFechaHora
            limpiable
            etiqueta="Disponible desde"
            valor={borrador.desde}
            onCambiar={(valor) => setBorrador({ ...borrador, desde: valor })}
          />
        </Campo>
        <Campo etiqueta="Disponible hasta">
          <SelectorFechaHora
            limpiable
            etiqueta="Disponible hasta"
            minimo={borrador.desde ? borrador.desde.slice(0, 10) : undefined}
            valor={borrador.hasta}
            onCambiar={(valor) => setBorrador({ ...borrador, hasta: valor })}
          />
        </Campo>
        <div className="filtros-acciones">
          <button className="boton boton-primario" type="submit">
            Filtrar
          </button>
          <button className="boton" type="button" onClick={limpiar}>
            Limpiar
          </button>
        </div>
      </form>

      {aviso && (
        <div className="aviso aviso-ok" role="status">
          {aviso}
          <button className="boton-icono" onClick={() => setAviso(null)} aria-label="Cerrar">
            ×
          </button>
        </div>
      )}
      {falla && <AvisoProblema {...falla} />}
      {cargando && !datos && <Cargando />}

      {datos && datos.items.length === 0 && <Vacio>No hay vehículos con esos filtros.</Vacio>}
      {datos && datos.items.length > 0 && (
        <div className="tabla-contenedor">
          <table className="tabla" aria-busy={cargando}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patente</th>
                <th>Vehículo</th>
                <th>Categoría</th>
                <th>Sucursal</th>
                <th className="numero">Tarifa diaria</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datos.items.map((v) => (
                <tr key={v.id}>
                  <td data-label="ID">{v.id}</td>
                  <td data-label="Patente">
                    <code className="patente">{v.patente}</code>
                  </td>
                  <td data-label="Vehículo">
                    {v.marca} {v.modelo} <span className="texto-suave">{v.anio}</span>
                  </td>
                  <td data-label="Categoría">{etiqueta(v.categoria)}</td>
                  <td data-label="Sucursal">{v.sucursal}</td>
                  <td data-label="Tarifa diaria" className="numero">{mostrarPesos(v.tarifaDiaria)}</td>
                  <td data-label="Estado">
                    <Estado valor={v.estado} />
                  </td>
                  <td className="acciones-fila">
                    <BotonScope
                      scope="write:vehiculos"
                      className="boton boton-chico"
                      onClick={() => setEditando(v)}
                      disabled={v.estado === "BAJA"}
                    >
                      Editar
                    </BotonScope>
                    <BotonScope
                      scope="write:vehiculos"
                      className="boton boton-chico boton-peligro"
                      onClick={() => setDandoDeBaja(v)}
                      disabled={v.estado === "BAJA"}
                    >
                      Dar de baja
                    </BotonScope>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginador
            datos={datos}
            onPagina={setPagina}
            onTamanio={(t) => {
              setTamanio(t);
              setPagina(1);
            }}
          />
        </div>
      )}

      {editando && (
        <FormularioVehiculo
          vehiculo={editando === "nuevo" ? null : editando}
          onCerrar={() => setEditando(null)}
          onGuardado={alGuardar}
        />
      )}
      {dandoDeBaja && (
        <BajaVehiculo
          vehiculo={dandoDeBaja}
          onCerrar={() => setDandoDeBaja(null)}
          onHecho={() => {
            setAviso(`Vehículo ${dandoDeBaja.patente} dado de baja.`);
            setDandoDeBaja(null);
            void recargar();
          }}
        />
      )}
    </>
  );
}

function BajaVehiculo({ vehiculo, onCerrar, onHecho }: { vehiculo: Vehiculo; onCerrar: () => void; onHecho: () => void }) {
  const { api } = useSesion();
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaApi | null>(null);
  const aceptar = async () => {
    setOcupado(true);
    try {
      await api.darDeBajaVehiculo(vehiculo.id);
      onHecho();
    } catch (e) {
      setFalla(comoProblema(e));
      setOcupado(false);
    }
  };
  return (
    <Confirmar
      titulo="Dar de baja"
      mensaje={
        <>
          ¿Dar de baja el {vehiculo.marca} {vehiculo.modelo} patente <code>{vehiculo.patente}</code>? No se puede
          deshacer y no se podrá reservar más.
        </>
      }
      textoAccion="Dar de baja"
      peligro
      ocupado={ocupado}
      onAceptar={aceptar}
      onCerrar={onCerrar}
    >
      {falla && <AvisoProblema {...falla} />}
    </Confirmar>
  );
}

export function FormularioVehiculo({
  vehiculo,
  onCerrar,
  onGuardado,
}: {
  vehiculo: Vehiculo | null;
  onCerrar: () => void;
  onGuardado: (v: Vehiculo, nuevo: boolean) => void;
}) {
  const { api } = useSesion();
  const [datos, setDatos] = useState({
    patente: vehiculo?.patente ?? "",
    marca: vehiculo?.marca ?? "",
    modelo: vehiculo?.modelo ?? "",
    anio: String(vehiculo?.anio ?? new Date().getFullYear()),
    categoria: vehiculo?.categoria ?? "COMPACTO",
    tarifaDiaria: String(vehiculo?.tarifaDiaria ?? ""),
    sucursal: vehiculo?.sucursal ?? "",
    estado: vehiculo?.estado === "EN_MANTENIMIENTO" ? "EN_MANTENIMIENTO" : "DISPONIBLE",
  });
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaApi | null>(null);

  const erroresPorCampo = useMemo(() => {
    const m: Record<string, string> = {};
    for (const e of falla?.problema.errores ?? []) m[e.campo] = e.mensaje;
    return m;
  }, [falla]);

  const cambiar = (campo: keyof typeof datos) => (e: { target: { value: string } }) =>
    setDatos({ ...datos, [campo]: e.target.value });

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setFalla(null);
    const comun = {
      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),
      anio: Number(datos.anio),
      categoria: datos.categoria as Vehiculo["categoria"],
      tarifaDiaria: Number(datos.tarifaDiaria),
      sucursal: datos.sucursal.trim(),
    };
    try {
      const v = vehiculo
        ? await api.modificarVehiculo(vehiculo.id, {
            ...comun,
            estado: datos.estado as "DISPONIBLE" | "EN_MANTENIMIENTO",
          })
        : await api.crearVehiculo({ ...comun, patente: datos.patente.trim().toUpperCase() });
      onGuardado(v, !vehiculo);
    } catch (error) {
      setFalla(comoProblema(error));
      setOcupado(false);
    }
  };

  return (
    <Modal titulo={vehiculo ? `Editar ${vehiculo.patente}` : "Nuevo vehículo"} lateral onCerrar={onCerrar}>
      <form className="formulario grilla-2" onSubmit={enviar}>
        {!vehiculo && (
          <Campo etiqueta="Patente" error={erroresPorCampo.patente}>
            <input
              name="patente"
              value={datos.patente}
              onChange={cambiar("patente")}
              placeholder="AB123CD o ABC123"
              required
              autoFocus
            />
          </Campo>
        )}
        <Campo etiqueta="Marca" error={erroresPorCampo.marca}>
          <input name="marca" value={datos.marca} onChange={cambiar("marca")} required />
        </Campo>
        <Campo etiqueta="Modelo" error={erroresPorCampo.modelo}>
          <input name="modelo" value={datos.modelo} onChange={cambiar("modelo")} required />
        </Campo>
        <Campo etiqueta="Año" error={erroresPorCampo.anio}>
          <input name="anio" type="number" min={1990} max={2100} value={datos.anio} onChange={cambiar("anio")} required />
        </Campo>
        <Campo etiqueta="Categoría" error={erroresPorCampo.categoria}>
          <select name="categoria" value={datos.categoria} onChange={cambiar("categoria")}>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {etiqueta(c)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Tarifa diaria ($)" error={erroresPorCampo.tarifaDiaria}>
          <input
            name="tarifaDiaria"
            type="number"
            min={1}
            value={datos.tarifaDiaria}
            onChange={cambiar("tarifaDiaria")}
            required
          />
        </Campo>
        <Campo etiqueta="Sucursal" error={erroresPorCampo.sucursal}>
          <select name="sucursal" value={datos.sucursal} onChange={cambiar("sucursal")} required>
            <option value="">Elegí una sucursal</option>
            {SUCURSALES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Campo>
        {vehiculo && (
          <Campo etiqueta="Estado" error={erroresPorCampo.estado}>
            <select name="estado" value={datos.estado} onChange={cambiar("estado")}>
              <option value="DISPONIBLE">Disponible</option>
              <option value="EN_MANTENIMIENTO">En mantenimiento</option>
            </select>
          </Campo>
        )}
        {falla && (
          <div className="ancho-completo">
            <AvisoProblema {...falla} />
          </div>
        )}
        <div className="acciones-formulario ancho-completo">
          <button type="button" className="boton" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className="boton boton-primario" disabled={ocupado}>
            {ocupado ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
