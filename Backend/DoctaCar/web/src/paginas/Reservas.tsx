import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { comoProblema } from "../api/cliente";
import type { FiltrosReservas } from "../api/recursos";
import { ESTADOS_RESERVA, type Confirmacion, type Reserva, type Vehiculo } from "../api/tipos";
import { useSesion } from "../auth/Sesion";
import { BotonScope, Campo, Cargando, Estado, SinScope, Vacio } from "../componentes/Comunes";
import { Confirmar, Modal } from "../componentes/Modal";
import { Paginador } from "../componentes/Paginador";
import { AvisoProblema } from "../componentes/Problema";
import { aIso, aLocal, dentroDe, etiqueta, limpiarDni, mostrarDni, mostrarFecha, mostrarPesos } from "../formato";
import { MiniaturaVehiculo } from "../ilustraciones/MiniaturaVehiculo";
import { usePedido, type FallaApi } from "../usePedido";
import { SelectorFechaHora } from "../componentes/SelectorFecha";
import { BuscadorVehiculo } from "../componentes/BuscadorVehiculo";

const FILTROS_VACIOS = { estado: "", clienteDni: "", vehiculoId: "" };

export function Reservas() {
  const { api, tiene, esOperador } = useSesion();
  const [borrador, setBorrador] = useState(FILTROS_VACIOS);
  const [filtros, setFiltros] = useState<FiltrosReservas>({});
  const [editando, setEditando] = useState<Reserva | "nueva" | null>(null);
  const [cancelando, setCancelando] = useState<Reserva | null>(null);
  const [confirmando, setConfirmando] = useState<Reserva | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(10);

  const pedido = useCallback(
    () => api.listarReservasPagina({ ...filtros, pagina, tamanio }),
    [api, filtros, pagina, tamanio],
  );
  const { datos, falla, cargando, recargar } = usePedido(tiene("read:reservas") ? pedido : null);

  // Los vehículos son opcionales: si el token tiene read:vehiculos, mostramos patente y modelo.
  const pedidoVehiculos = useCallback(() => api.listarVehiculos(), [api]);
  const { datos: vehiculos } = usePedido(tiene("read:vehiculos") ? pedidoVehiculos : null);
  const porId = useMemo(() => new Map((vehiculos ?? []).map((v) => [v.id, v])), [vehiculos]);

  // El operador busca en toda la flota (LIKE en el backend); el cliente, solo entre los vehículos de sus reservas.
  const buscarVehiculo = useCallback(
    async (texto: string) => {
      if (esOperador) return (await api.listarVehiculosPagina({ texto: texto || undefined, pagina: 1, tamanio: 8 })).items;
      const propias = await api.listarReservasPagina({ pagina: 1, tamanio: 100 });
      const ids = [...new Set(propias.items.map((r) => r.vehiculoId))];
      const buscado = texto.toLowerCase();
      return ids
        .map((id) => porId.get(id))
        .filter((v): v is Vehiculo => Boolean(v))
        .filter((v) => `${v.marca} ${v.modelo} ${v.patente}`.toLowerCase().includes(buscado));
    },
    [api, esOperador, porId],
  );

  if (!tiene("read:reservas")) return <SinScope scope="read:reservas" />;

  const aplicar = (e: FormEvent) => {
    e.preventDefault();
    setPagina(1);
    setFiltros({ estado: borrador.estado, clienteDni: limpiarDni(borrador.clienteDni), vehiculoId: borrador.vehiculoId });
  };

  return (
    <>
      <div className="encabezado">
        <h1>{esOperador ? "Reservas" : "Mis reservas"}</h1>
        <BotonScope scope="write:reservas" className="boton boton-primario" onClick={() => setEditando("nueva")}>
          Nueva reserva
        </BotonScope>
      </div>

      <form className="filtros tarjeta" onSubmit={aplicar}>
        <Campo etiqueta="Estado">
          <select value={borrador.estado} onChange={(e) => setBorrador({ ...borrador, estado: e.target.value })}>
            <option value="">Todos</option>
            {ESTADOS_RESERVA.map((c) => (
              <option key={c} value={c}>
                {etiqueta(c)}
              </option>
            ))}
          </select>
        </Campo>
        {esOperador && <Campo etiqueta="DNI del cliente">
          <input
            value={borrador.clienteDni}
            onChange={(e) => setBorrador({ ...borrador, clienteDni: e.target.value })}
            inputMode="numeric"
            placeholder="7 u 8 dígitos"
          />
        </Campo>}
        <Campo etiqueta="Vehículo">
          {vehiculos ? (
            <BuscadorVehiculo
              valor={borrador.vehiculoId}
              elegido={porId.get(Number(borrador.vehiculoId)) ?? null}
              buscar={buscarVehiculo}
              onCambiar={(id) => setBorrador({ ...borrador, vehiculoId: id })}
            />
          ) : (
            <input
              type="number"
              min={1}
              value={borrador.vehiculoId}
              onChange={(e) => setBorrador({ ...borrador, vehiculoId: e.target.value })}
              placeholder="ID"
            />
          )}
        </Campo>
        <div className="filtros-acciones">
          <button className="boton boton-primario" type="submit">
            Filtrar
          </button>
          <button
            className="boton"
            type="button"
            onClick={() => {
              setBorrador(FILTROS_VACIOS);
              setPagina(1);
              setFiltros({});
            }}
          >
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
      {datos && datos.items.length === 0 && <Vacio><img className="ilustracion-3d" src="/imagenes/reservas-3d.png" alt="" loading="lazy" />No hay reservas con esos filtros.</Vacio>}
      {datos && datos.items.length > 0 && (
        <div className="tabla-contenedor">
          <table className="tabla" aria-busy={cargando}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Vehículo</th>
                {esOperador && <th>Cliente (DNI)</th>}
                <th>Inicio</th>
                <th>Fin</th>
                <th className="numero">Precio</th>
                <th>Estado</th>
                <th>Contrato</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datos.items.map((r) => (
                <FilaReserva
                  verCliente={esOperador}
                  key={r.id}
                  reserva={r}
                  vehiculo={porId.get(r.vehiculoId)}
                  onEditar={() => setEditando(r)}
                  onCancelar={() => setCancelando(r)}
                  onConfirmar={() => setConfirmando(r)}
                />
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
        <FormularioReserva
          reserva={editando === "nueva" ? null : editando}
          vehiculos={vehiculos}
          onCerrar={() => setEditando(null)}
          onGuardada={(r, nueva) => {
            setEditando(null);
            setAviso(nueva ? `Reserva ${r.id} creada en estado PENDIENTE.` : `Reserva ${r.id} actualizada.`);
            void recargar();
          }}
        />
      )}
      {cancelando && (
        <CancelarReserva
          reserva={cancelando}
          onCerrar={() => setCancelando(null)}
          onHecho={() => {
            setAviso(`Reserva ${cancelando.id} cancelada.`);
            setCancelando(null);
            void recargar();
          }}
        />
      )}
      {confirmando && (
        <ConfirmarReserva
          reserva={confirmando}
          vehiculo={porId.get(confirmando.vehiculoId)}
          onCerrar={() => {
            setConfirmando(null);
            void recargar();
          }}
        />
      )}
    </>
  );
}

function FilaReserva({
  reserva: r,
  vehiculo,
  verCliente,
  onEditar,
  onCancelar,
  onConfirmar,
}: {
  reserva: Reserva;
  vehiculo?: Vehiculo;
  verCliente: boolean;
  onEditar: () => void;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  const pendiente = r.estado === "PENDIENTE";
  const cancelable = pendiente || (r.estado === "CONFIRMADA" && Date.parse(r.inicio) > Date.now());
  return (
    <tr data-reserva={r.id}>
      <td data-label="ID">{r.id}</td>
      <td data-label="Vehículo">
        {vehiculo ? (
          <div className="reserva-vehiculo">
            <MiniaturaVehiculo vehiculo={vehiculo} />
            <div className="reserva-vehiculo-datos">
              <code className="patente">{vehiculo.patente}</code>
              <span className="texto-suave">{vehiculo.marca} {vehiculo.modelo}</span>
            </div>
          </div>
        ) : (
          `#${r.vehiculoId}`
        )}
      </td>
      {verCliente && <td data-label="Cliente (DNI)">{mostrarDni(r.clienteDni)}</td>}
      <td data-label="Inicio">{mostrarFecha(r.inicio)}</td>
      <td data-label="Fin">{mostrarFecha(r.fin)}</td>
      <td data-label="Precio" className="numero">{mostrarPesos(r.precio)}</td>
      <td data-label="Estado">
        <Estado valor={r.estado} />
        {r.motivoRechazo && <div className="texto-suave">{etiqueta(r.motivoRechazo)}</div>}
      </td>
      <td data-label="Contrato">{r.contratoId ? <Link to={`/contratos/${r.contratoId}`}>Ver contrato</Link> : "—"}</td>
      <td className="acciones-fila">
        {pendiente && (
          <BotonScope scope="confirm:reservas" className="boton boton-chico boton-primario" onClick={onConfirmar}>
            Confirmar
          </BotonScope>
        )}
        {pendiente && (
          <BotonScope scope="write:reservas" className="boton boton-chico" onClick={onEditar}>
            Editar
          </BotonScope>
        )}
        {cancelable && (
          <BotonScope scope="write:reservas" className="boton boton-chico boton-peligro" onClick={onCancelar}>
            Cancelar
          </BotonScope>
        )}
      </td>
    </tr>
  );
}

function FormularioReserva({
  reserva,
  vehiculos,
  onCerrar,
  onGuardada,
}: {
  reserva: Reserva | null;
  vehiculos: Vehiculo[] | null;
  onCerrar: () => void;
  onGuardada: (r: Reserva, nueva: boolean) => void;
}) {
  const { api, cuenta, esOperador } = useSesion();
  const [datos, setDatos] = useState({
    vehiculoId: String(reserva?.vehiculoId ?? ""),
    clienteDni: reserva?.clienteDni ?? cuenta?.clienteDni ?? "",
    inicio: reserva ? aLocal(reserva.inicio) : dentroDe(1),
    fin: reserva ? aLocal(reserva.fin) : dentroDe(3),
  });
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaApi | null>(null);
  const errores = useMemo(() => {
    const m: Record<string, string> = {};
    for (const e of falla?.problema.errores ?? []) m[e.campo] = e.mensaje;
    return m;
  }, [falla]);

  const reservables = (vehiculos ?? []).filter((v) => v.estado !== "BAJA");

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setFalla(null);
    const cuerpo = {
      vehiculoId: Number(datos.vehiculoId),
      clienteDni: datos.clienteDni.trim(),
      inicio: aIso(datos.inicio),
      fin: aIso(datos.fin),
    };
    try {
      const r = reserva ? await api.modificarReserva(reserva.id, cuerpo) : await api.crearReserva(cuerpo);
      onGuardada(r, !reserva);
    } catch (error) {
      setFalla(comoProblema(error));
      setOcupado(false);
    }
  };

  return (
    <Modal titulo={reserva ? `Editar reserva ${reserva.id}` : "Nueva reserva"} lateral onCerrar={onCerrar}>
      <form className="formulario grilla-2" onSubmit={enviar}>
        <Campo etiqueta="Vehículo" error={errores.vehiculoId}>
          {vehiculos ? (
            <select
              name="vehiculoId"
              value={datos.vehiculoId}
              onChange={(e) => setDatos({ ...datos, vehiculoId: e.target.value })}
              required
            >
              <option value="">Elegí un vehículo</option>
              {reservables.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.patente} · {v.marca} {v.modelo} · {mostrarPesos(v.tarifaDiaria)}/día
                  {v.estado !== "DISPONIBLE" ? ` (${etiqueta(v.estado)})` : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              name="vehiculoId"
              type="number"
              min={1}
              value={datos.vehiculoId}
              onChange={(e) => setDatos({ ...datos, vehiculoId: e.target.value })}
              placeholder="ID del vehículo"
              required
            />
          )}
        </Campo>
        {esOperador && <Campo etiqueta="DNI del cliente" error={errores.clienteDni}>
          <input
            name="clienteDni"
            value={datos.clienteDni}
            onChange={(e) => setDatos({ ...datos, clienteDni: e.target.value })}
            inputMode="numeric"
            pattern="[0-9]{7,8}"
            title="7 u 8 dígitos"
            placeholder="7 u 8 dígitos"
            required
          />
        </Campo>}
        <Campo etiqueta="Inicio" error={errores.inicio}>
          <SelectorFechaHora
            nombre="inicio"
            etiqueta="Inicio"
            valor={datos.inicio}
            onCambiar={(valor) => setDatos({ ...datos, inicio: valor })}
            requerido
          />
        </Campo>
        <Campo etiqueta="Fin" error={errores.fin}>
          <SelectorFechaHora
            nombre="fin"
            etiqueta="Fin"
            minimo={datos.inicio ? datos.inicio.slice(0, 10) : undefined}
            valor={datos.fin}
            onCambiar={(valor) => setDatos({ ...datos, fin: valor })}
            requerido
          />
        </Campo>
        {falla && (
          <div className="ancho-completo">
            <AvisoProblema {...falla} />
          </div>
        )}
        <div className="acciones-formulario ancho-completo">
          <button type="button" className="boton" onClick={onCerrar}>
            Volver
          </button>
          <button type="submit" className="boton boton-primario" disabled={ocupado}>
            {ocupado ? "Guardando…" : reserva ? "Guardar cambios" : "Crear reserva"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CancelarReserva({ reserva, onCerrar, onHecho }: { reserva: Reserva; onCerrar: () => void; onHecho: () => void }) {
  const { api } = useSesion();
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaApi | null>(null);
  return (
    <Confirmar
      titulo="Cancelar reserva"
      mensaje={
        <>
          ¿Cancelar la reserva {reserva.id} del cliente {mostrarDni(reserva.clienteDni)}?
          {reserva.estado === "CONFIRMADA" && " Está confirmada: el vehículo queda libre para esas fechas."}
        </>
      }
      textoAccion="Cancelar reserva"
      peligro
      ocupado={ocupado}
      onCerrar={onCerrar}
      onAceptar={async () => {
        setOcupado(true);
        try {
          await api.cancelarReserva(reserva.id);
          onHecho();
        } catch (e) {
          setFalla(comoProblema(e));
          setOcupado(false);
        }
      }}
    >
      {falla && <AvisoProblema {...falla} />}
    </Confirmar>
  );
}

/** Transacción de confirmación: muestra el contrato generado o el error RFC 9457. */
function ConfirmarReserva({ reserva, vehiculo, onCerrar }: { reserva: Reserva; vehiculo?: Vehiculo; onCerrar: () => void }) {
  const { api } = useSesion();
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<Confirmacion | null>(null);
  const [falla, setFalla] = useState<FallaApi | null>(null);

  const confirmar = async () => {
    setOcupado(true);
    try {
      setResultado(await api.confirmarReserva(reserva.id));
    } catch (e) {
      setFalla(comoProblema(e));
    } finally {
      setOcupado(false);
    }
  };

  if (resultado) {
    const c = resultado.contrato;
    return (
      <Modal titulo="Reserva confirmada" onCerrar={onCerrar}>
        <div className="aviso aviso-ok">
          La reserva {resultado.reserva.id} quedó <strong>CONFIRMADA</strong> y se generó el contrato.
        </div>
        <dl className="datos">
          <dt>Contrato</dt>
          <dd>
            <code>{c.numero}</code>
          </dd>
          <dt>Monto total</dt>
          <dd>{mostrarPesos(c.montoTotal)}</dd>
          <dt>Emitido</dt>
          <dd>{mostrarFecha(c.emitidoEn)}</dd>
        </dl>
        <div className="acciones-formulario">
          <Link className="boton" to={`/contratos/${c.id}`}>
            Ver contrato
          </Link>
          <button className="boton boton-primario" onClick={onCerrar}>
            Listo
          </button>
        </div>
      </Modal>
    );
  }

  if (falla) {
    return (
      <Modal titulo="No se pudo confirmar" onCerrar={onCerrar}>
        <AvisoProblema {...falla} />
        {falla.problema.status === 409 || falla.problema.status === 422 ? (
          <p className="texto-suave">La reserva quedó rechazada y el motivo figura en su detalle.</p>
        ) : null}
        <div className="acciones-formulario">
          <button className="boton boton-primario" onClick={onCerrar}>
            Cerrar
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Confirmar
      titulo="Confirmar reserva"
      mensaje={
        <>
          Se valida la disponibilidad, se bloquea el vehículo
          {vehiculo ? (
            <>
              {" "}
              <code>{vehiculo.patente}</code>
            </>
          ) : null}
          , se verifica al cliente {mostrarDni(reserva.clienteDni)} y se genera el contrato por {mostrarPesos(reserva.precio)}.
        </>
      }
      textoAccion="Confirmar"
      ocupado={ocupado}
      onAceptar={confirmar}
      onCerrar={onCerrar}
    />
  );
}
