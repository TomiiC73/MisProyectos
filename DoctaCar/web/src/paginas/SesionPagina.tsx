import { ArrowRight, CalendarDays, Check, CircleAlert, CircleCheck, CircleX, IdCard, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { comoProblema } from "../api/cliente";
import { Confirmar } from "../componentes/Modal";
import { useSesion } from "../auth/Sesion";
import { destinoSeguro, mostrarDni } from "../formato";
import { SelectorFecha } from "../componentes/SelectorFecha";

function fechaLocal(diasDesdeHoy: number): string {
  const d = new Date();
  d.setDate(d.getDate() + diasDesdeHoy);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "2031-05-01" → "1/5/2031", sin pasar por zonas horarias. */
function mostrarDia(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia}/${mes}/${anio}`;
}

function EstadoLicencia({ vencimiento }: { vencimiento: string | null }) {
  if (vencimiento === null) {
    return (
      <span className="cuenta-estado cuenta-estado-alerta">
        <CircleAlert size={16} aria-hidden /> Sin cargar
      </span>
    );
  }
  if (vencimiento < fechaLocal(0)) {
    return (
      <span className="cuenta-estado cuenta-estado-peligro">
        <CircleX size={16} aria-hidden /> Vencida
      </span>
    );
  }
  return (
    <span className="cuenta-estado cuenta-estado-ok">
      <CircleCheck size={16} aria-hidden /> Vigente
    </span>
  );
}

function Licencia() {
  const { cuenta, guardarLicencia } = useSesion();
  const [fecha, setFecha] = useState(cuenta?.licenciaVencimiento ?? "");
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [parametros] = useSearchParams();
  const volver = parametros.get("volver") ? destinoSeguro(parametros.get("volver")) : null;
  // La licencia tiene que seguir vigente después de hoy: el mínimo del selector es mañana.
  const manana = fechaLocal(1);
  const guardada = cuenta?.licenciaVencimiento ?? null;

  const [confirmando, setConfirmando] = useState(false);

  const guardar = async () => {
    setGuardando(true);
    try {
      await guardarLicencia(fecha);
      setMensaje({ ok: true, texto: guardada ? "Licencia actualizada." : "Licencia guardada." });
    } catch (fallo) {
      const { problema } = comoProblema(fallo);
      setMensaje({ ok: false, texto: problema.errores?.[0]?.mensaje ?? problema.detail });
    } finally {
      setGuardando(false);
      setConfirmando(false);
    }
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    if (fecha < manana) {
      setMensaje({ ok: false, texto: "La licencia tiene que vencer después de hoy." });
      return;
    }
    if (guardada && fecha === guardada) {
      setMensaje({ ok: true, texto: "La licencia ya tiene esa fecha." });
      return;
    }
    // Cambiar una licencia ya cargada se confirma: afecta a las reservas que se confirmen después.
    if (guardada) setConfirmando(true);
    else void guardar();
  };

  return (
    <section className="tarjeta cuenta-tarjeta" id="licencia" aria-labelledby="titulo-licencia">
      <div className="cuenta-tarjeta-cabecera">
        <span className="cuenta-tarjeta-icono" aria-hidden>
          <IdCard size={22} />
        </span>
        <div className="cuenta-tarjeta-titulo">
          <h2 id="titulo-licencia">Licencia de conducir</h2>
          <p>
            {guardada
              ? `Vence el ${mostrarDia(guardada)}. Tiene que seguir vigente hasta el día de la devolución.`
              : "Necesitamos tu licencia para confirmar un alquiler."}
          </p>
        </div>
        <EstadoLicencia vencimiento={guardada} />
      </div>
      <form className="cuenta-formulario" onSubmit={enviar}>
        <div className="campo">
          <span>
            <CalendarDays size={18} aria-hidden /> Fecha de vencimiento
          </span>
          <SelectorFecha nombre="licencia" etiqueta="Fecha de vencimiento" minimo={manana} valor={fecha} onCambiar={setFecha} requerido />
        </div>
        <button className="boton boton-primario cuenta-guardar" type="submit" disabled={guardando}>
          <Check size={18} aria-hidden /> {guardando ? "Guardando…" : guardada ? "Actualizar" : "Guardar"}
        </button>
      </form>
      {mensaje && (
        <div className={mensaje.ok ? "aviso aviso-ok" : "aviso aviso-error"} role={mensaje.ok ? "status" : "alert"}>
          {mensaje.texto}
        </div>
      )}
      {confirmando && guardada && (
        <Confirmar
          titulo="Actualizar licencia"
          mensaje={`Vas a cambiar el vencimiento de tu licencia del ${mostrarDia(guardada)} al ${mostrarDia(fecha)}. Las próximas reservas se van a verificar con la nueva fecha.`}
          textoAccion="Actualizar"
          ocupado={guardando}
          onAceptar={() => void guardar()}
          onCerrar={() => setConfirmando(false)}
        />
      )}
      {mensaje?.ok && volver && (
        <Link className="boton boton-acento cuenta-volver" to={volver}>
          {volver === "/" ? "Volver a reservar" : "Volver"} <ArrowRight size={18} aria-hidden />
        </Link>
      )}
    </section>
  );
}

export function SesionPagina() {
  const { cuenta, esOperador } = useSesion();
  const nombre = cuenta?.nombre ?? "";
  const iniciales = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase())
    .join("");
  const esCliente = Boolean(cuenta?.clienteDni);

  return (
    <div className="pagina-cuenta">
      <header className="cuenta-encabezado">
        <span className="cuenta-avatar" aria-hidden>
          {iniciales || <UserRound size={28} />}
        </span>
        <div className="cuenta-encabezado-texto">
          <h1>Mi cuenta</h1>
          <p>{esCliente ? "Tus datos y tu licencia de conducir." : "Tus datos de acceso al panel."}</p>
        </div>
      </header>

      <section className="tarjeta cuenta-tarjeta" aria-labelledby="titulo-datos">
        <div className="cuenta-tarjeta-cabecera">
          <span className="cuenta-tarjeta-icono" aria-hidden>
            <UserRound size={22} />
          </span>
          <div className="cuenta-tarjeta-titulo">
            <h2 id="titulo-datos">Datos personales</h2>
            <p>Información de tu cuenta</p>
          </div>
        </div>
        <dl className="cuenta-datos">
          <div>
            <dt>Nombre</dt>
            <dd>{nombre}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{cuenta?.email}</dd>
          </div>
          {cuenta?.clienteDni ? (
            <div>
              <dt>DNI</dt>
              <dd>{mostrarDni(cuenta.clienteDni)}</dd>
            </div>
          ) : (
            esOperador && (
              <div>
                <dt>Tipo de cuenta</dt>
                <dd>Operador</dd>
              </div>
            )
          )}
        </dl>
      </section>

      {esCliente && <Licencia />}
    </div>
  );
}
