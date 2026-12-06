import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Briefcase, LayoutGrid, List, MapPin, Plus, RefreshCw, Search, Users } from "lucide-react";
import type { Pagina } from "../api/cliente";
import { CATEGORIAS, ESTADOS_VEHICULO, type AvisoDisponibilidad, type ResumenFlota, type Vehiculo } from "../api/tipos";
import { useSesion } from "../auth/Sesion";
import { Cargando, Estado, SinScope } from "../componentes/Comunes";
import { Paginador } from "../componentes/Paginador";
import { AvisoProblema } from "../componentes/Problema";
import { DETALLES } from "../componentes/TarjetaVehiculo";
import { etiqueta, mostrarFecha } from "../formato";
import { AutoIlustracion } from "../ilustraciones/Auto";
import { useDisponibilidad, type EstadoConexion } from "../useDisponibilidad";
import { usePedido } from "../usePedido";
import { FormularioVehiculo } from "./Vehiculos";

interface Ocupacion {
  reservaId: number;
  inicio: string;
  fin: string;
}

interface Entrada {
  id: number;
  hora: Date;
  aviso: AvisoDisponibilidad;
}

const TEXTO_CONEXION: Record<EstadoConexion, string> = {
  conectando: "Conectando…",
  conectado: "Conectado",
  reconectando: "Reconectando…",
  rechazado: "Rechazado",
};

const SUCURSALES = ["Córdoba Centro", "Aeropuerto", "Nueva Córdoba"];
const FILTROS_VACIOS = { texto: "", estado: "", categoria: "", sucursal: "" };
const CONSULTA_INICIAL = { ...FILTROS_VACIOS, orden: "disponibilidad", pagina: 1, tamanio: 12 };
const TAMANIOS = [12, 24, 48];

type Consulta = typeof CONSULTA_INICIAL;

let siguienteId = 1;

export function Disponibilidad() {
  const { api, tiene } = useSesion();
  const puede = tiene("read:vehiculos");

  const [consulta, setConsulta] = useState(CONSULTA_INICIAL);
  const pedidoListado = useCallback(() => api.listarVehiculosPagina(consulta), [api, consulta]);
  const { datos: listado, falla, cargando, recargar } = usePedido(puede ? pedidoListado : null);

  const pedidoEstado = useCallback(async () => {
    const resumen = await api.obtenerEstadoFlota();
    // Con read:reservas arrancamos con las reservas confirmadas que todavía no terminaron.
    const confirmadas = tiene("read:reservas")
      ? await api.listarReservas({ estado: "CONFIRMADA" }).catch(() => [])
      : [];
    return { resumen, confirmadas };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);
  const { datos: estado, recargar: recargarEstado } = usePedido(puede ? pedidoEstado : null);

  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [ocupaciones, setOcupaciones] = useState<Record<number, Ocupacion[]>>({});
  const [feed, setFeed] = useState<Entrada[]>([]);
  const [resaltado, setResaltado] = useState<Record<number, "ocupado" | "liberado" | "estado">>({});

  useEffect(() => {
    if (listado) setVehiculos(listado.items);
  }, [listado]);

  useEffect(() => {
    if (!estado) return;
    const ahora = new Date().toISOString();
    const inicial: Record<number, Ocupacion[]> = {};
    for (const r of estado.confirmadas) {
      if (new Date(r.fin).toISOString() < ahora) continue;
      (inicial[r.vehiculoId] ??= []).push({ reservaId: r.id, inicio: r.inicio, fin: r.fin });
    }
    setOcupaciones(inicial);
  }, [estado]);

  const resaltar = (vehiculoId: number, tipo: "ocupado" | "liberado" | "estado") => {
    setResaltado((r) => ({ ...r, [vehiculoId]: tipo }));
    window.setTimeout(
      () =>
        setResaltado((r) => {
          const { [vehiculoId]: _quitado, ...resto } = r;
          void _quitado;
          return resto;
        }),
      2500,
    );
  };

  const alRecibir = useCallback((aviso: AvisoDisponibilidad) => {
    setFeed((f) => [{ id: siguienteId++, hora: new Date(), aviso }, ...f].slice(0, 50));
    if (aviso.evento === "vehiculo.ocupado") {
      setOcupaciones((o) => ({
        ...o,
        [aviso.vehiculoId]: [
          ...(o[aviso.vehiculoId] ?? []).filter((x) => x.reservaId !== aviso.reservaId),
          { reservaId: aviso.reservaId, inicio: aviso.inicio, fin: aviso.fin },
        ],
      }));
      resaltar(aviso.vehiculoId, "ocupado");
    } else if (aviso.evento === "vehiculo.liberado") {
      setOcupaciones((o) => ({
        ...o,
        [aviso.vehiculoId]: (o[aviso.vehiculoId] ?? []).filter((x) => x.reservaId !== aviso.reservaId),
      }));
      resaltar(aviso.vehiculoId, "liberado");
    } else if (aviso.evento === "vehiculo.estado") {
      setVehiculos((vs) => vs.map((v) => (v.id === aviso.vehiculoId ? { ...v, estado: aviso.estado } : v)));
      resaltar(aviso.vehiculoId, "estado");
      void recargarEstado();
    }
  }, [recargarEstado]);

  if (!puede) return <SinScope scope="read:vehiculos" />;
  return (
    <Panel
      {...{ vehiculos, listado, ocupaciones, feed, resaltado, falla, cargando, alRecibir, consulta, setConsulta }}
      resumen={estado?.resumen ?? null}
      recargar={() => {
        void recargar();
        void recargarEstado();
      }}
    />
  );
}

function Indicador({ clase, titulo, valor }: { clase: "disponibles" | "mantenimiento" | "baja" | "total"; titulo: string; valor: number }) {
  return (
    <article className={`indicador-flota indicador-flota-${clase}`}>
      <span>
        <img src={`/imagenes/estados-3d/${clase}.png`} alt="" width={48} height={48} />
      </span>
      <div>
        <h2>{titulo}</h2>
        <strong>{valor}</strong>
      </div>
    </article>
  );
}

function Anillo({ disponibles, mantenimiento, baja }: { disponibles: number; mantenimiento: number; baja: number }) {
  const total = disponibles + mantenimiento + baja || 1;
  const p = (n: number) => Math.round((n / total) * 100);
  const fin = (disponibles / total) * 100;
  const medio = fin + (mantenimiento / total) * 100;
  return (
    <div className="anillo-flota">
      <div
        className="anillo"
        role="img"
        aria-label={`${p(disponibles)}% de la flota disponible`}
        style={{ background: `conic-gradient(var(--ok) 0 ${fin}%, var(--acento) ${fin}% ${medio}%, var(--peligro) ${medio}% 100%)` }}
      >
        <div>
          <strong>{p(disponibles)}%</strong>
          <small>Disponibles</small>
        </div>
      </div>
      <ul>
        <li className="ley-disponible">
          Disponibles <b>{disponibles}</b>
        </li>
        <li className="ley-mantenimiento">
          En mantenimiento <b>{mantenimiento}</b>
        </li>
        <li className="ley-baja">
          De baja <b>{baja}</b>
        </li>
      </ul>
    </div>
  );
}

/** Separado para abrir el WebSocket solo si la sesión tiene read:vehiculos. */
function Panel({
  vehiculos,
  listado,
  resumen,
  consulta,
  setConsulta,
  ocupaciones,
  feed,
  resaltado,
  falla,
  cargando,
  alRecibir,
  recargar,
}: {
  vehiculos: Vehiculo[];
  listado: Pagina<Vehiculo> | null;
  resumen: ResumenFlota | null;
  consulta: Consulta;
  setConsulta: Dispatch<SetStateAction<Consulta>>;
  ocupaciones: Record<number, Ocupacion[]>;
  feed: Entrada[];
  resaltado: Record<number, string>;
  falla: ReturnType<typeof usePedido>["falla"];
  cargando: boolean;
  alRecibir: (a: AvisoDisponibilidad) => void;
  recargar: () => void;
}) {
  const conexion = useDisponibilidad(alRecibir);
  const { tiene } = useSesion();
  const [texto, setTexto] = useState("");
  const [vista, setVista] = useState<"grilla" | "lista">("grilla");
  const [agregando, setAgregando] = useState(false);
  const patentes = new Map(vehiculos.map((v) => [v.id, v.patente]));

  const filtrar = useCallback(
    (cambios: Partial<Consulta>) => setConsulta((c) => ({ ...c, ...cambios, pagina: 1 })),
    [setConsulta],
  );

  // La búsqueda va al backend cuando se deja de escribir.
  useEffect(() => {
    const espera = window.setTimeout(() => {
      setConsulta((c) => (c.texto === texto ? c : { ...c, texto, pagina: 1 }));
    }, 300);
    return () => window.clearTimeout(espera);
  }, [texto, setConsulta]);

  const cambiar = (campo: keyof typeof FILTROS_VACIOS) => (e: { target: { value: string } }) =>
    filtrar({ [campo]: e.target.value });

  const disponibles = resumen?.disponibles ?? 0;
  const mantenimiento = resumen?.enMantenimiento ?? 0;
  const baja = resumen?.deBaja ?? 0;
  const total = resumen?.total ?? 0;

  return (
    <div className="pagina-flota">
      <header className="flota-titulo">
        <h1>Disponibilidad y flota</h1>
        <p>Estado actual de todos los vehículos en tiempo real.</p>
      </header>
      {conexion.detalle && <div className="aviso aviso-info">{conexion.detalle}</div>}
      {falla && <AvisoProblema {...falla} />}

      <section className="indicadores-flota" aria-label="Resumen de la flota">
        <Indicador clase="disponibles" titulo="Disponibles" valor={disponibles} />
        <Indicador clase="mantenimiento" titulo="En mantenimiento" valor={mantenimiento} />
        <Indicador clase="baja" titulo="De baja" valor={baja} />
        <Indicador clase="total" titulo="Total de vehículos" valor={total} />
        <Anillo disponibles={disponibles} mantenimiento={mantenimiento} baja={baja} />
      </section>

      <form className="filtros-flota tarjeta" onSubmit={(e) => e.preventDefault()}>
        <label className="buscador-flota">
          <Search size={18} aria-hidden="true" />
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Modelo, patente o categoría" aria-label="Buscar vehículo" />
        </label>
        <select value={consulta.estado} onChange={cambiar("estado")} aria-label="Estado">
          <option value="">Todos los estados</option>
          {ESTADOS_VEHICULO.map((e) => (
            <option key={e} value={e}>
              {etiqueta(e)}
            </option>
          ))}
        </select>
        <select value={consulta.categoria} onChange={cambiar("categoria")} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {etiqueta(c)}
            </option>
          ))}
        </select>
        <select value={consulta.sucursal} onChange={cambiar("sucursal")} aria-label="Sucursal">
          <option value="">Todas las sucursales</option>
          {SUCURSALES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="boton" type="button" onClick={() => {
            setTexto("");
            filtrar(FILTROS_VACIOS);
          }}>
          <RefreshCw size={16} aria-hidden="true" /> Limpiar
        </button>
        {tiene("write:vehiculos") && (
          <button className="boton boton-primario" type="button" onClick={() => setAgregando(true)}>
            <Plus size={18} aria-hidden="true" /> Agregar vehículo
          </button>
        )}
      </form>

      <div className="disponibilidad">
        <section className="flota-listado">
          <header>
            <h2>
              {listado?.total ?? 0} {listado?.total === 1 ? "vehículo" : "vehículos"}
            </h2>
            <div className="vista-flota" role="group" aria-label="Vista">
              <button type="button" aria-label="Ver en grilla" aria-pressed={vista === "grilla"} onClick={() => setVista("grilla")}>
                <LayoutGrid size={17} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Ver en lista" aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>
                <List size={17} aria-hidden="true" />
              </button>
            </div>
            <label className="ordenar">
              <span>Ordenar por</span>
              <select value={consulta.orden} onChange={(e) => filtrar({ orden: e.target.value })}>
                <option value="disponibilidad">Disponibilidad</option>
                <option value="nombre">Nombre</option>
              </select>
            </label>
          </header>
          {cargando && vehiculos.length === 0 && <Cargando />}
          {listado && listado.total === 0 && <div className="vacio">No hay vehículos con esos filtros.</div>}
          <div className={vista === "grilla" ? "flota-grilla" : "flota-grilla flota-lista"}>
            {vehiculos.map((v) => {
              const ocup = ocupaciones[v.id] ?? [];
              const { pasajeros, baul } = DETALLES[v.categoria];
              return (
                <article
                  key={v.id}
                  data-vehiculo={v.id}
                  data-ocupado={ocup.length > 0}
                  className={resaltado[v.id] ? `flota-auto auto-resaltado auto-resaltado-${resaltado[v.id]}` : "flota-auto"}
                >
                  <Estado valor={v.estado} />
                  <div className="flota-auto-cuerpo">
                    <AutoIlustracion vehiculo={v} />
                    <div>
                      <h3>
                        {v.marca} {v.modelo}
                      </h3>
                      <p>
                        {v.anio} · {etiqueta(v.categoria)}
                      </p>
                      <code className="patente">{v.patente}</code>
                    </div>
                  </div>
                  <ul>
                    <li>
                      <Users size={15} aria-hidden="true" /> {pasajeros}
                    </li>
                    <li>
                      <Briefcase size={15} aria-hidden="true" /> {baul}
                    </li>
                    <li>
                      <MapPin size={15} aria-hidden="true" /> {v.sucursal}
                    </li>
                  </ul>
                  {ocup.length > 0 && (
                    <p className="flota-reservas">
                      {ocup.length} {ocup.length === 1 ? "reserva confirmada" : "reservas confirmadas"}, próxima:{" "}
                      {mostrarFecha(ocup[0].inicio)}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
          {listado && listado.total > 0 && (
            <Paginador
              datos={listado}
              opciones={TAMANIOS}
              onPagina={(pagina) => setConsulta((c) => ({ ...c, pagina }))}
              onTamanio={(tamanio) => filtrar({ tamanio })}
            />
          )}
        </section>

        <aside className="flota-lateral">
          <section className="feed">
            <header>
              <h2>Eventos en tiempo real</h2>
              <span className={`conexion conexion-${conexion.estado}`} data-estado={conexion.estado}>
                <span className="punto" aria-hidden /> {TEXTO_CONEXION[conexion.estado]}
              </span>
            </header>
            {feed.length === 0 && <p className="texto-suave">Todavía no llegaron eventos. Confirmá una reserva para ver uno.</p>}
            <ol aria-live="polite">
              {feed.map((e) => (
                <li key={e.id} className={`evento evento-${e.aviso.evento.replace(".", "-")}`}>
                  <time>{e.hora.toLocaleTimeString("es-AR")}</time>
                  <span>{describir(e.aviso, patentes)}</span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      {agregando && (
        <FormularioVehiculo
          vehiculo={null}
          onCerrar={() => setAgregando(false)}
          onGuardado={() => {
            setAgregando(false);
            recargar();
          }}
        />
      )}
    </div>
  );
}

function describir(a: AvisoDisponibilidad, patentes: Map<number, string>): string {
  switch (a.evento) {
    case "conectado":
      return a.mensaje;
    case "vehiculo.ocupado":
      return `${a.patente} ocupado por la reserva ${a.reservaId} (${mostrarFecha(a.inicio)} → ${mostrarFecha(a.fin)}).`;
    case "vehiculo.liberado":
      return `${patentes.get(a.vehiculoId) ?? `Vehículo ${a.vehiculoId}`} liberado: se canceló la reserva ${a.reservaId}.`;
    case "vehiculo.estado":
      return `${a.patente} pasó a ${etiqueta(a.estado)}.`;
  }
}
