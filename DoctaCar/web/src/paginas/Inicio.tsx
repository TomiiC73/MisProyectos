import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { comoProblema, type Pagina } from "../api/cliente";
import { CATEGORIAS, type Categoria, type Confirmacion, type Vehiculo } from "../api/tipos";
import { useSesion } from "../auth/Sesion";
import { Cargando } from "../componentes/Comunes";
import { Confirmar, Modal } from "../componentes/Modal";
import { AvisoProblema } from "../componentes/Problema";
import { Paginador } from "../componentes/Paginador";
import { TarjetaVehiculo, type InsigniaVehiculo } from "../componentes/TarjetaVehiculo";
import { etiqueta } from "../formato";
import { BannerAlquiler } from "../ilustraciones/Banner";
import { fotoVehiculo } from "../ilustraciones/fotoVehiculo";
import { Icono, type NombreIcono } from "../ilustraciones/Iconos";
import type { FallaApi } from "../usePedido";
import { SelectorFecha, SelectorHora } from "../componentes/SelectorFecha";

const TAMANIOS = [12, 24, 48];
const CLAVE_FAVORITOS = "doctacar.favoritos";

function leerFavoritos(): number[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) ?? "[]") as number[];
  } catch {
    return [];
  }
}

export const SUCURSALES = ["Córdoba Centro", "Aeropuerto", "Nueva Córdoba"];

const pesos = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const ars = (n: number) => `ARS ${pesos.format(n)}`;

interface Criterio {
  sucursal: string;
  retiroFecha: string;
  retiroHora: string;
  devolucionFecha: string;
  devolucionHora: string;
  categoria: "" | Categoria;
}

type Orden = "recomendados" | "precio-asc" | "precio-desc";

function fechaLocal(diasDesdeHoy: number): string {
  const d = new Date();
  d.setDate(d.getDate() + diasDesdeHoy);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const CRITERIO_INICIAL: Criterio = {
  sucursal: "",
  retiroFecha: fechaLocal(1),
  retiroHora: "10:00",
  devolucionFecha: fechaLocal(4),
  devolucionHora: "10:00",
  categoria: "",
};

const aDate = (fecha: string, hora: string) => new Date(`${fecha}T${hora || "00:00"}`);

/** Igual que la API: un día empezado se cobra entero. */
function diasEntre(inicio: Date, fin: Date): number {
  return Math.max(1, Math.ceil((fin.getTime() - inicio.getTime()) / 86_400_000));
}

const fechaLarga = new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const horaCorta = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
const mostrarRango = (d: Date) => `${fechaLarga.format(d)} – ${horaCorta.format(d)} hs`;

/** Insignias derivadas de datos reales de la API (tarifa, categoría, sucursal). */
function insignia(v: Vehiculo, masBarato: number | null): InsigniaVehiculo | null {
  if (v.id === masBarato) return { texto: "Más barato", icono: "etiqueta", clase: "insignia-verde" };
  if (v.categoria === "SUV") return { texto: "Ideal para viajes", icono: "auto", clase: "insignia-azul" };
  if (v.categoria === "UTILITARIO") return { texto: "Ideal para carga", icono: "auto", clase: "insignia-azul" };
  if (v.sucursal === "Aeropuerto") return { texto: "Retiro en aeropuerto", icono: "avion", clase: "insignia-amarilla" };
  return null;
}

export function Inicio() {
  const { api } = useSesion();
  const [borrador, setBorrador] = useState<Criterio>(CRITERIO_INICIAL);
  const [aplicado, setAplicado] = useState<Criterio>(CRITERIO_INICIAL);
  const [resultado, setResultado] = useState<Pagina<Vehiculo> | null>(null);
  const [falla, setFalla] = useState<FallaApi | null>(null);
  const [errorFechas, setErrorFechas] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [orden, setOrden] = useState<Orden>("recomendados");
  const [elegido, setElegido] = useState<Vehiculo | null>(null);
  const [favoritos, setFavoritos] = useState(leerFavoritos);
  const barra = useRef<HTMLFormElement>(null);

  const buscar = useCallback(
    async (c: Criterio, pagina = 1, tamanio = TAMANIOS[0], ordenar: Orden = "recomendados") => {
      const inicio = aDate(c.retiroFecha, c.retiroHora);
      const fin = aDate(c.devolucionFecha, c.devolucionHora);
      if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
        setErrorFechas("Completá las fechas y horas de retiro y devolución.");
        return;
      }
      if (inicio <= new Date()) {
        setErrorFechas("El horario de retiro ya pasó. Elegí una fecha y hora futuras.");
        return;
      }
      if (fin <= inicio) {
        setErrorFechas("La devolución tiene que ser posterior al retiro.");
        return;
      }
      setErrorFechas(null);
      setAplicado(c);
      setCargando(true);
      try {
        const datos = await api.verCatalogo({
          pagina,
          tamanio,
          orden: ordenar === "recomendados" ? undefined : ordenar,
          sucursal: c.sucursal,
          categoria: c.categoria,
          disponibleDesde: inicio.toISOString(),
          disponibleHasta: fin.toISOString(),
        });
        setResultado(datos);
        setFalla(null);
      } catch (e) {
        setFalla(comoProblema(e));
        setResultado(null);
      } finally {
        setCargando(false);
      }
    },
    [api],
  );

  // Primera búsqueda con los valores por defecto. El catálogo es público.
  useEffect(() => {
    void buscar(CRITERIO_INICIAL);
  }, [buscar]);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setElegido(null);
    void buscar(borrador, 1, tamanio, orden);
  };

  const elegirCategoria = (categoria: Criterio["categoria"]) => {
    const c = { ...borrador, categoria };
    setBorrador(c);
    setElegido(null);
    void buscar(c, 1, tamanio, orden);
  };

  const vehiculos = resultado?.items ?? null;
  const tamanio = resultado?.tamanio ?? TAMANIOS[0];
  const pagina = resultado?.pagina ?? 1;

  const alternarFavorito = (id: number) => {
    const nuevos = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    setFavoritos(nuevos);
    try {
      localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(nuevos));
    } catch {
      // Sin almacenamiento: los favoritos duran hasta recargar.
    }
  };

  const irAPagina = (p: number) => {
    void buscar(aplicado, p, tamanio, orden);
    window.scrollTo({ top: barra.current?.offsetTop ?? 0, behavior: "smooth" });
  };

  // Solo es cierto al ordenar por precio: las otras páginas no se conocen acá.
  const masBarato = orden === "precio-asc" && pagina === 1 ? (vehiculos?.[0]?.id ?? null) : null;

  const cambiar = (campo: keyof Criterio) => (e: { target: { value: string } }) =>
    setBorrador({ ...borrador, [campo]: e.target.value });

  return (
    <div className="inicio">
      <section className="hero">
        <div className="hero-ilustracion">
          <BannerAlquiler />
        </div>
        <div className="hero-texto">
          <h1>
            Movete por Córdoba
            <br />a tu manera
          </h1>
          <p>Autos confiables, un proceso simple y la libertad de descubrir más.</p>
        </div>
      </section>

      <form className="busqueda" ref={barra} onSubmit={enviar} aria-label="Buscar vehículos">
        <CampoBusqueda texto="Lugar de retiro" icono="pin">
          <select name="sucursal" value={borrador.sucursal} onChange={cambiar("sucursal")}>
            <option value="">Todas las sucursales</option>
            {SUCURSALES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </CampoBusqueda>
        <CampoBusqueda texto="Lugar de devolución" icono="pin" deshabilitado>
          <select disabled value="mismo" aria-label="Lugar de devolución">
            <option value="mismo">Mismo lugar de retiro</option>
          </select>
        </CampoBusqueda>
        <CampoBusqueda texto="Tipo de vehículo" icono="auto">
          <select name="categoria" value={borrador.categoria} onChange={cambiar("categoria")}>
            <option value="">Todos los tipos</option>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {etiqueta(c)}
              </option>
            ))}
          </select>
        </CampoBusqueda>
        <button className="boton boton-primario boton-buscar" type="submit" disabled={cargando}>
          <Icono nombre="buscar" /> Buscar vehículos
        </button>
        <CampoBusqueda texto="Fecha de retiro" icono="calendario" fecha>
          <SelectorFecha limpio nombre="retiroFecha" etiqueta="Fecha de retiro" minimo={fechaLocal(0)} valor={borrador.retiroFecha} onCambiar={(valor) => cambiar("retiroFecha")({ target: { value: valor } })} requerido />
        </CampoBusqueda>
        <CampoBusqueda texto="Hora de retiro" icono="reloj" chico>
          <SelectorHora limpio nombre="retiroHora" etiqueta="Hora de retiro" valor={borrador.retiroHora} onCambiar={(valor) => cambiar("retiroHora")({ target: { value: valor } })} requerido />
        </CampoBusqueda>
        <CampoBusqueda texto="Fecha de devolución" icono="calendario" fecha>
          <SelectorFecha
            limpio
            nombre="devolucionFecha"
            etiqueta="Fecha de devolución"
            minimo={borrador.retiroFecha || fechaLocal(0)}
            valor={borrador.devolucionFecha}
            onCambiar={(valor) => cambiar("devolucionFecha")({ target: { value: valor } })}
            requerido
          />
        </CampoBusqueda>
        <CampoBusqueda texto="Hora de devolución" icono="reloj" chico>
          <SelectorHora
            limpio
            nombre="devolucionHora"
            etiqueta="Hora de devolución"
            valor={borrador.devolucionHora}
            onCambiar={(valor) => cambiar("devolucionHora")({ target: { value: valor } })}
            requerido
          />
        </CampoBusqueda>
        {errorFechas && <p className="busqueda-error">{errorFechas}</p>}
      </form>

      <div className="catalogo">
          <div className="resultados">
            <div className="barra-filtros">
              <div className="chips-filtro" role="group" aria-label="Tipo de vehículo">
                {(["", ...CATEGORIAS] as Criterio["categoria"][]).map((c) => (
                  <button
                    key={c || "todos"}
                    type="button"
                    className={aplicado.categoria === c ? "chip-filtro activo" : "chip-filtro"}
                    aria-pressed={aplicado.categoria === c}
                    onClick={() => elegirCategoria(c)}
                  >
                    {c && <Icono nombre="auto" tamano={18} />}
                    {c ? etiqueta(c) : "Todos"}
                  </button>
                ))}
              </div>
              <label className="ordenar">
                <span>Ordenar por:</span>
                <select value={orden} onChange={(e) => {
                    const nuevo = e.target.value as Orden;
                    setOrden(nuevo);
                    void buscar(aplicado, 1, tamanio, nuevo);
                  }}>
                  <option value="recomendados">Recomendados</option>
                  <option value="precio-asc">Precio: menor a mayor</option>
                  <option value="precio-desc">Precio: mayor a menor</option>
                </select>
              </label>
            </div>

            <div className="titulo-resultados">
              <h2>Vehículos disponibles en {aplicado.sucursal || "Córdoba"}</h2>
              {resultado && (
                <span className="texto-suave" data-testid="cantidad-resultados">
                  {resultado.total} {resultado.total === 1 ? "resultado" : "resultados"}
                </span>
              )}
            </div>

            {falla && <AvisoProblema {...falla} />}
            {cargando && !vehiculos && <Cargando texto="Buscando vehículos…" />}
            {vehiculos && vehiculos.length === 0 && (
              <div className="vacio"><img className="ilustracion-3d" src="/imagenes/ayuda-3d.png" alt="" loading="lazy" />No hay vehículos libres para esas fechas. Probá con otras fechas u otra sucursal.</div>
            )}
            <div className="grilla-autos" aria-busy={cargando}>
              {(vehiculos ?? []).map((v) => {
                const ins = insignia(v, masBarato);
                return (
                  <TarjetaVehiculo
                    key={v.id}
                    vehiculo={v}
                    precio={ars(v.tarifaDiaria)}
                    insignia={ins}
                    elegido={elegido?.id === v.id}
                    favorito={favoritos.includes(v.id)}
                    onElegir={() => setElegido(v)}
                    onFavorito={() => alternarFavorito(v.id)}
                  />
                );
              })}
            </div>
            {resultado && resultado.total > 0 && (
              <Paginador datos={resultado} opciones={TAMANIOS} onPagina={irAPagina} onTamanio={(t) => void buscar(aplicado, 1, t, orden)} />
            )}
          </div>

          <TuReserva
            criterio={aplicado}
            vehiculo={elegido}
            onCambiar={() => barra.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
            onConfirmada={() => void buscar(aplicado, pagina, tamanio, orden)}
            onQuitar={() => setElegido(null)}
          />
      </div>
    </div>
  );
}

function CampoBusqueda({
  texto,
  icono,
  chico,
  fecha,
  deshabilitado,
  children,
}: {
  texto: string;
  icono: NombreIcono;
  chico?: boolean;
  fecha?: boolean;
  deshabilitado?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={["campo-busqueda", chico ? "chico" : "", fecha ? "fecha" : "", deshabilitado ? "deshabilitado" : ""].join(" ")}>
      <span className="campo-busqueda-titulo"><Icono nombre={icono} tamano={19} />{texto}</span>
      <div className="control">
        {children}
      </div>
    </label>
  );
}

/** Lo que ya se sabe que va a impedir la reserva, para avisarlo antes de intentarla. */
function avisoReserva(inicio: Date, fin: Date, licencia: string | null): { titulo: string; texto: string; licencia?: boolean } | null {
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) return null;
  if (inicio <= new Date()) {
    return { titulo: "El horario de retiro ya pasó", texto: "Elegí una fecha y hora de retiro futuras." };
  }
  if (fin <= inicio) {
    return { titulo: "Revisá las fechas", texto: "La devolución tiene que ser posterior al retiro." };
  }
  // La verificación del cliente exige la licencia vigente hasta el día de devolución (en UTC, como la API).
  if (licencia && licencia < fin.toISOString().slice(0, 10)) {
    const [anio, mes, dia] = licencia.split("-").map(Number);
    return {
      titulo: "Tu licencia vence antes de la devolución",
      texto: `Vence el ${dia}/${mes}/${anio}. Actualizala o elegí fechas que terminen antes.`,
      licencia: true,
    };
  }
  return null;
}

function TuReserva({
  criterio,
  vehiculo,
  onCambiar,
  onConfirmada,
  onQuitar,
}: {
  criterio: Criterio;
  vehiculo: Vehiculo | null;
  onCambiar: () => void;
  onConfirmada: () => void;
  onQuitar: () => void;
}) {
  const { tiene, modo, cuenta } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const inicio = aDate(criterio.retiroFecha, criterio.retiroHora);
  const fin = aDate(criterio.devolucionFecha, criterio.devolucionHora);
  const dias = diasEntre(inicio, fin);
  const total = vehiculo ? vehiculo.tarifaDiaria * dias : null;
  const lugar = criterio.sucursal || vehiculo?.sucursal || "Sucursal del vehículo";
  const puedeReservar = tiene("write:reservas") && tiene("confirm:reservas");
  const aviso = avisoReserva(inicio, fin, cuenta?.licenciaVencimiento ?? null);

  return (
    <aside className="tu-reserva" aria-label="Tu reserva">
      <h2>Tu reserva</h2>
      <p className="tu-reserva-ayuda">
        <Icono nombre="editar" tamano={20} />
        Elegí un vehículo y confirmá tu reserva.
      </p>

      <div className="tu-reserva-bloque tramo">
        <div className="fila-reserva">
          <Icono nombre="pin" />
          <div>
            <div className="tramo-titulo">
              <strong>Retiro</strong>
              <span className="lugar">{lugar}</span>
            </div>
            <div>{mostrarRango(inicio)}</div>
          </div>
          <button className="enlace" type="button" onClick={onCambiar}>
            Cambiar
          </button>
        </div>
        <div className="fila-reserva">
          <Icono nombre="pin" />
          <div>
            <div className="tramo-titulo">
              <strong>Devolución</strong>
              <span className="lugar">{lugar}</span>
            </div>
            <div>{mostrarRango(fin)}</div>
          </div>
          <button className="enlace" type="button" onClick={onCambiar}>
            Cambiar
          </button>
        </div>
      </div>

      <div className="tu-reserva-bloque">
        <div className="fila-reserva">
          <Icono nombre="auto" />
          <div>
            <strong>Vehículo</strong>
            <div data-testid="vehiculo-elegido">
              {vehiculo ? (
                <>
                  {vehiculo.marca} {vehiculo.modelo} · <code>{vehiculo.patente}</code>
                  <div className="texto-suave">
                    {etiqueta(vehiculo.categoria)} · {ars(vehiculo.tarifaDiaria)} / día
                  </div>
                </>
              ) : (
                <span className="texto-suave">Todavía no elegiste ninguno</span>
              )}
            </div>
          </div>
          {vehiculo && (
            <button className="enlace" type="button" onClick={onQuitar}>
              Quitar
            </button>
          )}
        </div>
        <div className="fila-reserva">
          <Icono nombre="calendario" />
          <div>
            <strong>Cantidad de días</strong>
            <div>
              {dias} {dias === 1 ? "día" : "días"}
            </div>
          </div>
        </div>
      </div>

      {aviso && modo && (
        <div className="tu-reserva-aviso" role="alert">
          <strong>{aviso.titulo}</strong>
          <p>{aviso.texto}</p>
          {aviso.licencia ? (
            <Link className="boton boton-chico boton-primario" to="/sesion?volver=%2F#licencia">
              Actualizar mi licencia
            </Link>
          ) : (
            <button className="boton boton-chico" type="button" onClick={onCambiar}>
              Cambiar fechas
            </button>
          )}
        </div>
      )}

      <div className="tu-reserva-pie">
        <div className="total">
          <span>Total estimado</span>
          <strong data-testid="total-estimado">{total !== null ? ars(total) : "—"}</strong>
          {vehiculo && (
            <small className="texto-suave">
              {ars(vehiculo.tarifaDiaria)} × {dias} {dias === 1 ? "día" : "días"}
            </small>
          )}
        </div>
        {!modo ? (
          <Link to="/ingresar" className="boton boton-acento">
            Ingresá para reservar
          </Link>
        ) : (
          <button
            className="boton boton-acento"
            type="button"
            onClick={() => setAbierto(true)}
            disabled={!vehiculo || !puedeReservar || dias < 1 || Boolean(aviso)}
          >
            Reservar <Icono nombre="flecha" />
          </button>
        )}
      </div>

      {abierto && vehiculo && (
        <ModalReserva
          vehiculo={vehiculo}
          inicio={inicio}
          fin={fin}
          dias={dias}
          lugar={lugar}
          onCerrar={(confirmada) => {
            setAbierto(false);
            if (confirmada) {
              onQuitar();
              onConfirmada();
            }
          }}
        />
      )}
    </aside>
  );
}

/** Detalle de la reserva y confirmación en un modal: datos, licencia o DNI si faltan, y el resultado. */
function ModalReserva({
  vehiculo,
  inicio,
  fin,
  dias,
  lugar,
  onCerrar,
}: {
  vehiculo: Vehiculo;
  inicio: Date;
  fin: Date;
  dias: number;
  lugar: string;
  onCerrar: (confirmada: boolean) => void;
}) {
  const { api, cuenta, guardarLicencia } = useSesion();
  const [dniEscrito, setDni] = useState("");
  const [licencia, setLicencia] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [paso, setPaso] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Confirmacion | null>(null);
  const [falla, setFalla] = useState<(FallaApi & { reservaId?: number }) | null>(null);
  const dni = cuenta?.clienteDni ?? dniEscrito;
  const dniValido = /^[0-9]{7,8}$/.test(dni);
  const faltaLicencia = Boolean(cuenta?.clienteDni && !cuenta.licenciaVencimiento);
  // La verificación del cliente exige la licencia vigente hasta el día de devolución (en UTC, como la API).
  const licenciaMinima = fin.toISOString().slice(0, 10);
  const licenciaCorta = faltaLicencia && licencia !== "" && licencia < licenciaMinima;
  const total = vehiculo.tarifaDiaria * dias;
  const listo = dniValido && (!faltaLicencia || (licencia !== "" && !licenciaCorta));

  const [preguntando, setPreguntando] = useState(false);

  const confirmar = async () => {
    if (!listo) return;
    setOcupado(true);
    setFalla(null);
    let reservaId: number | undefined;
    try {
      if (faltaLicencia) {
        setPaso("Guardando tu licencia…");
        await guardarLicencia(licencia);
      }
      setPaso("Creando la reserva…");
      const reserva = await api.crearReserva({
        vehiculoId: vehiculo.id,
        clienteDni: dni,
        inicio: inicio.toISOString(),
        fin: fin.toISOString(),
      });
      reservaId = reserva.id;
      setPaso("Confirmando disponibilidad, verificando la licencia y generando el contrato…");
      setResultado(await api.confirmarReserva(reserva.id));
    } catch (e) {
      setFalla({ ...comoProblema(e), reservaId });
    } finally {
      setOcupado(false);
      setPaso(null);
      setPreguntando(false);
    }
  };

  const filasFechas = (
    <>
      <Fila etiqueta="Retiro" valor={mostrarRango(inicio)} detalle={lugar} />
      <Fila etiqueta="Devolución" valor={mostrarRango(fin)} detalle={lugar} />
    </>
  );

  if (resultado) {
    return (
      <Modal titulo="Reserva confirmada" clase="modal-reserva" onCerrar={() => onCerrar(true)}>
        <div className="reserva-exito">
          <span className="reserva-exito-icono" aria-hidden>
            <Icono nombre="ok" tamano={30} />
          </span>
          <div>
            <h3>¡Listo, tu auto está reservado!</h3>
            <p>Te vamos a avisar por email con el detalle.</p>
          </div>
        </div>
        <SeccionReserva titulo="Contrato">
          <Fila etiqueta="Número" valor={resultado.contrato.numero} />
          <Fila etiqueta="Vehículo" valor={`${vehiculo.marca} ${vehiculo.modelo}`} detalle={`Patente ${vehiculo.patente}`} />
        </SeccionReserva>
        <SeccionReserva titulo="Fechas">{filasFechas}</SeccionReserva>
        <div className="reserva-total">
          <span>Total</span>
          <strong>{ars(resultado.contrato.montoTotal)}</strong>
        </div>
        <div className="modal-pie">
          <button className="boton" type="button" onClick={() => onCerrar(true)}>
            Listo
          </button>
          <Link className="boton boton-primario" to={`/contratos/${resultado.contrato.id}`}>
            Ver contrato
          </Link>
        </div>
      </Modal>
    );
  }

  if (falla) {
    const rechazada = falla.reservaId && (falla.problema.status === 409 || falla.problema.status === 422);
    return (
      <Modal titulo="No pudimos confirmar tu reserva" clase="modal-reserva" onCerrar={() => onCerrar(Boolean(falla.reservaId))}>
        <div className="reserva-cuerpo">
          <AvisoProblema {...falla} />
          {rechazada && (
            <p className="texto-suave">La reserva quedó rechazada. Podés ver el motivo en Mis reservas o elegir otro vehículo o fechas.</p>
          )}
        </div>
        <div className="modal-pie">
          {falla.reservaId ? (
            <Link className="boton" to="/reservas">
              Ver mis reservas
            </Link>
          ) : (
            <button className="boton" type="button" onClick={() => setFalla(null)}>
              Volver al detalle
            </button>
          )}
          <button className="boton boton-primario" type="button" onClick={() => onCerrar(Boolean(falla.reservaId))}>
            Cerrar
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal titulo="Confirmá tu reserva" clase="modal-reserva" onCerrar={() => !ocupado && !preguntando && onCerrar(false)}>
      <SeccionReserva titulo="Vehículo">
        <div className="reserva-vehiculo">
          <img src={fotoVehiculo(vehiculo)} alt={`${vehiculo.marca} ${vehiculo.modelo}`} />
          <div>
            <strong>
              {vehiculo.marca} {vehiculo.modelo}
            </strong>
            <span>
              {etiqueta(vehiculo.categoria)} · {vehiculo.anio} · Patente {vehiculo.patente}
            </span>
          </div>
        </div>
      </SeccionReserva>
      <SeccionReserva titulo="Fechas">{filasFechas}</SeccionReserva>
      {(faltaLicencia || !cuenta?.clienteDni) && (
        <SeccionReserva titulo={faltaLicencia ? "Licencia de conducir" : "Cliente"}>
          {faltaLicencia && (
            <div className="campo reserva-campo">
              <span>Fecha de vencimiento</span>
              <SelectorFecha
                nombre="licencia"
                etiqueta="Vencimiento de tu licencia"
                minimo={licenciaMinima}
                valor={licencia}
                onCambiar={setLicencia}
                invalido={licenciaCorta}
                requerido
              />
              <small className={licenciaCorta ? "error-campo" : "texto-suave"}>
                Tiene que estar vigente hasta el día de la devolución.
              </small>
            </div>
          )}
          {!cuenta?.clienteDni && (
            <label className="campo reserva-campo">
              <span>DNI del cliente</span>
              <input
                name="dni"
                inputMode="numeric"
                placeholder="7 u 8 dígitos"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, "").slice(0, 8))}
                aria-invalid={dni !== "" && !dniValido}
              />
              {dni !== "" && !dniValido && <small className="error-campo">El DNI tiene 7 u 8 dígitos.</small>}
            </label>
          )}
        </SeccionReserva>
      )}
      <SeccionReserva titulo="Pago">
        <Fila etiqueta="Tarifa diaria" valor={ars(vehiculo.tarifaDiaria)} />
        <Fila etiqueta="Cantidad de días" valor={`${dias} ${dias === 1 ? "día" : "días"}`} />
      </SeccionReserva>
      <div className="reserva-total">
        <span>Total</span>
        <strong>{ars(total)}</strong>
      </div>
      {paso && (
        <p className="reserva-paso" role="status">
          {paso}
        </p>
      )}
      <div className="modal-pie">
        <button className="boton" type="button" onClick={() => onCerrar(false)} disabled={ocupado}>
          Volver
        </button>
        <button className="boton boton-acento" type="button" onClick={() => setPreguntando(true)} disabled={!listo || ocupado}>
          Confirmar reserva
        </button>
      </div>
      {preguntando && (
        <Confirmar
          titulo="¿Confirmás la reserva?"
          clase="modal-pregunta"
          textoAccion="Sí, reservar"
          ocupado={ocupado}
          onAceptar={() => void confirmar()}
          onCerrar={() => !ocupado && setPreguntando(false)}
        >
          {paso && <p className="texto-suave">{paso}</p>}
        </Confirmar>
      )}
    </Modal>
  );
}

function SeccionReserva({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="reserva-seccion">
      <h3>{titulo}</h3>
      <div className="reserva-filas">{children}</div>
    </section>
  );
}

function Fila({ etiqueta: texto, valor, detalle }: { etiqueta: string; valor: string; detalle?: string }) {
  return (
    <div className="reserva-fila">
      <span>{texto}</span>
      <div>
        <strong>{valor}</strong>
        {detalle && <small>{detalle}</small>}
      </div>
    </div>
  );
}
