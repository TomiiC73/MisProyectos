import { Search } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { comoProblema } from "../api/cliente";
import type { Contrato, Reserva, Vehiculo } from "../api/tipos";
import { useSesion } from "../auth/Sesion";
import { Cargando, Estado, SinScope } from "../componentes/Comunes";
import { Confirmar } from "../componentes/Modal";
import { Paginador } from "../componentes/Paginador";
import { AvisoProblema } from "../componentes/Problema";
import { etiqueta, limpiarDni, mostrarDni, mostrarFecha, mostrarPesos } from "../formato";
import { AutoIlustracion } from "../ilustraciones/Auto";
import { Icono, type NombreIcono } from "../ilustraciones/Iconos";
import { usePedido, type FallaApi } from "../usePedido";

const SEGUNDOS_POR_DIA = 86_400_000;

function Titulo({ icono, children }: { icono: NombreIcono; children: ReactNode }) {
  return (
    <h2 className="contrato-titulo">
      <span>
        <Icono nombre={icono} tamano={24} />
      </span>
      {children}
    </h2>
  );
}

function Momento({ etiqueta, iso }: { etiqueta: string; iso: string }) {
  const [fecha, hora] = mostrarFecha(iso).split(", ");
  return (
    <div className="contrato-momento">
      <small>{etiqueta}</small>
      <strong>{fecha}</strong>
      <span>{hora}</span>
    </div>
  );
}

function ListaContratos() {
  const { api } = useSesion();
  const navegar = useNavigate();
  const [texto, setTexto] = useState("");
  const [buscar, setBuscar] = useState("");
  const [estado, setEstado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(10);

  // La búsqueda va al backend cuando se deja de escribir.
  useEffect(() => {
    const espera = window.setTimeout(() => {
      setBuscar(limpiarDni(texto));
      setPagina(1);
    }, 300);
    return () => window.clearTimeout(espera);
  }, [texto]);

  const pedido = useCallback(
    () => api.listarContratos({ texto: buscar, estado, pagina, tamanio }),
    [api, buscar, estado, pagina, tamanio],
  );
  const { datos, falla, cargando } = usePedido(pedido);

  return (
    <>
      <header className="flota-titulo">
        <h1>Contratos</h1>
        <p>Buscá por cliente, DNI, patente, vehículo o número de contrato.</p>
      </header>
      <form className="filtros-contratos tarjeta" onSubmit={(e) => e.preventDefault()}>
        <label className="buscador-flota">
          <Search size={18} aria-hidden="true" />
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ana Gómez, 30111222, AE123BC, Cronos…" aria-label="Buscar contrato" />
        </label>
        <select
          value={estado}
          onChange={(e) => {
            setEstado(e.target.value);
            setPagina(1);
          }}
          aria-label="Estado"
        >
          <option value="">Todos los estados</option>
          <option value="CONFIRMADA">{etiqueta("CONFIRMADA")}</option>
          <option value="CANCELADA">{etiqueta("CANCELADA")}</option>
        </select>
      </form>
      {falla && <AvisoProblema {...falla} />}
      {cargando && !datos && <Cargando />}
      {datos && datos.items.length === 0 && <div className="vacio">No hay contratos con esa búsqueda.</div>}
      {datos && datos.items.length > 0 && (
        <div className="tabla-contenedor">
          <table className="tabla" aria-busy={cargando}>
            <thead>
              <tr>
                <th>Contrato</th>
                <th>Cliente</th>
                <th>Vehículo</th>
                <th>Período</th>
                <th className="numero">Monto</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {datos.items.map((c) => (
                <tr key={c.id} className="fila-enlace" onClick={() => navegar(`/contratos/${c.id}`)}>
                  <td data-label="Contrato">
                    <Link to={`/contratos/${c.id}`} onClick={(e) => e.stopPropagation()}>
                      {c.numero}
                    </Link>
                  </td>
                  <td data-label="Cliente">
                    {c.clienteNombre}
                    <div className="texto-suave">DNI {mostrarDni(c.clienteDni)}</div>
                  </td>
                  <td data-label="Vehículo">
                    {c.vehiculoNombre}
                    <div className="texto-suave">{c.patente}</div>
                  </td>
                  <td data-label="Período">
                    {mostrarFecha(c.inicio)}
                    <div className="texto-suave">hasta {mostrarFecha(c.fin)}</div>
                  </td>
                  <td data-label="Monto" className="numero">{mostrarPesos(c.montoTotal)}</td>
                  <td data-label="Estado">
                    <Estado valor={c.estadoReserva} />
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
    </>
  );
}

export function ContratoPagina() {
  const { id } = useParams();
  const { api, tiene, esOperador } = useSesion();
  const [cancelando, setCancelando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallaCancelar, setFallaCancelar] = useState<FallaApi | null>(null);
  const numero = Number(id);

  const pedido = useCallback(async () => {
    const contrato = await api.obtenerContrato(numero);
    const reserva = await api.obtenerReserva(contrato.reservaId);
    const vehiculo = await api.obtenerVehiculo(reserva.vehiculoId).catch(() => null);
    return { contrato, reserva, vehiculo };
  }, [api, numero]);
  const valido = Number.isInteger(numero) && numero > 0;
  const { datos, falla, cargando, recargar } = usePedido(valido && tiene("read:reservas") ? pedido : null);

  if (!tiene("read:reservas")) return <SinScope scope="read:reservas" />;
  if (!id) return <ListaContratos />;

  const cancelar = async () => {
    if (!datos) return;
    setOcupado(true);
    setFallaCancelar(null);
    try {
      await api.cancelarReserva(datos.reserva.id);
      setCancelando(false);
      await recargar();
    } catch (e) {
      setFallaCancelar(comoProblema(e));
      setCancelando(false);
    } finally {
      setOcupado(false);
    }
  };

  const volver = esOperador ? { a: "/contratos", texto: "Volver a contratos" } : { a: "/reservas", texto: "Volver a mis reservas" };

  return (
    <div className="pagina-contrato">
      <Link className="contrato-volver" to={volver.a}>
        ← {volver.texto}
      </Link>
      {falla && <AvisoProblema {...falla} />}
      {fallaCancelar && <AvisoProblema {...fallaCancelar} />}
      {cargando && !datos && <Cargando />}
      {datos && (
        <Detalle
          {...datos}
          alImprimir={() => window.print()}
          alCancelar={() => setCancelando(true)}
        />
      )}
      {cancelando && datos && (
        <Confirmar
          titulo={`Cancelar ${datos.contrato.numero}`}
          mensaje="Se cancela la reserva y el vehículo vuelve a quedar disponible. Esta acción no se puede deshacer."
          textoAccion="Cancelar contrato"
          peligro
          ocupado={ocupado}
          onAceptar={() => void cancelar()}
          onCerrar={() => setCancelando(false)}
        />
      )}
    </div>
  );
}

interface Datos {
  contrato: Contrato;
  reserva: Reserva;
  vehiculo: Vehiculo | null;
}

function Detalle({
  contrato,
  reserva,
  vehiculo,
  alImprimir,
  alCancelar,
}: Datos & { alImprimir: () => void; alCancelar: () => void }) {
  const dias = Math.max(1, Math.ceil((Date.parse(reserva.fin) - Date.parse(reserva.inicio)) / SEGUNDOS_POR_DIA));
  const cancelable = reserva.estado === "CONFIRMADA" && Date.parse(reserva.inicio) > Date.now();
  return (
    <>
      <header className="contrato-cabecera">
        <div>
          <h1>
            Contrato {contrato.numero} <Estado valor={reserva.estado} />
          </h1>
          <p>Información del contrato de alquiler y su reserva asociada.</p>
        </div>
        <div className="contrato-acciones">
          <button className="boton" onClick={alImprimir}>
            <Icono nombre="documento" tamano={20} /> Imprimir
          </button>
          {cancelable && (
            <button className="boton boton-peligro" onClick={alCancelar}>
              Cancelar contrato
            </button>
          )}
        </div>
      </header>

      <div className="contrato-resumen">
        <section className="tarjeta">
          <Titulo icono="documento">Contrato de alquiler</Titulo>
          <dl className="datos">
            <dt>Número</dt>
            <dd>{contrato.numero}</dd>
            <dt>Emitido</dt>
            <dd>{mostrarFecha(contrato.emitidoEn)}</dd>
            <dt>Monto total</dt>
            <dd className="contrato-monto">{mostrarPesos(contrato.montoTotal)}</dd>
          </dl>
        </section>
        <section className="tarjeta">
          <Titulo icono="calendario">Reserva {reserva.id}</Titulo>
          <dl className="datos">
            <dt>Estado</dt>
            <dd>
              <Estado valor={reserva.estado} />
            </dd>
            <dt>Cliente (DNI)</dt>
            <dd>{mostrarDni(reserva.clienteDni)}</dd>
            <dt>Cliente notificado</dt>
            <dd>{reserva.notificadaEn ? mostrarFecha(reserva.notificadaEn) : "Pendiente"}</dd>
          </dl>
        </section>
        <section className="tarjeta contrato-vehiculo">
          <Titulo icono="auto">Vehículo</Titulo>
          {vehiculo ? (
            <div>
              <dl className="datos">
                <dt>Patente</dt>
                <dd>
                  <code className="patente">{vehiculo.patente}</code>
                </dd>
                <dt>Modelo</dt>
                <dd>
                  {vehiculo.marca} {vehiculo.modelo} ({vehiculo.anio})
                </dd>
                <dt>Sucursal</dt>
                <dd>{vehiculo.sucursal}</dd>
                <dt>Tarifa diaria</dt>
                <dd>{mostrarPesos(vehiculo.tarifaDiaria)}</dd>
              </dl>
              <AutoIlustracion vehiculo={vehiculo} />
            </div>
          ) : (
            <p>Vehículo #{reserva.vehiculoId}</p>
          )}
        </section>
      </div>

      <section className="contrato-recorrido" aria-label="Período y monto">
        <div className="contrato-periodo">
          <Titulo icono="reloj">Período de la reserva</Titulo>
          <div className="contrato-tramo">
            <Momento etiqueta="Retiro" iso={reserva.inicio} />
            <div className="contrato-ruta">
              <span>
                {dias} {dias === 1 ? "día" : "días"}
              </span>
            </div>
            <Momento etiqueta="Devolución" iso={reserva.fin} />
          </div>
        </div>
        <div className="contrato-importe">
          <Titulo icono="etiqueta">Monto del contrato</Titulo>
          <div>
            <p>
              <small>Tarifa diaria</small>
              <strong>{mostrarPesos(contrato.montoTotal / dias)}</strong>
            </p>
            <p>
              <small>Cantidad de días</small>
              <strong>{dias}</strong>
            </p>
            <p className="contrato-total">
              <small>Total</small>
              <strong>{mostrarPesos(contrato.montoTotal)}</strong>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
