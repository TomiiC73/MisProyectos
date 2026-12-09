import { useState } from "react";
import { reservar, ejecutarPipeline, intentarAcceso, responder } from "../../lib/simulaciones.js";
import { etapasPipeline, buscar } from "../../content/proyectos.js";
import { escena, preguntas, ancho, alto } from "./escena.js";

const GH = "https://github.com/TomiiC73/Proyectos/tree/main/";

function Banco({ id, proyecto, titulo, prueba, fuente, children }) {
  const p = buscar(proyecto);
  return (
    <article className="pr-banco" id={id} aria-labelledby={`${id}-t`}>
      <header>
        <p className="pr-chip-sim">Simulación basada en el código real</p>
        <h3 id={`${id}-t`}>{titulo}</h3>
        <p className="pr-proy">
          Proyecto: <strong>{p.nombre}</strong>. {prueba}
        </p>
      </header>
      {children}
      <p className="pr-fuente">
        Regla tomada de{" "}
        <a href={GH + fuente.ruta} target="_blank" rel="noopener noreferrer">
          {fuente.texto}
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
        .
      </p>
    </article>
  );
}

/* ---------------- doctaCar: reservar dos veces ---------------- */
const EXISTENTE = { inicio: 10, fin: 15 };
const DIAS = 20;

function Barra({ inicio, fin, clase }) {
  const i = Math.min(Math.max(inicio, 1), DIAS), f = Math.min(Math.max(fin, i), DIAS + 1);
  return <span className={"pr-barra " + clase} style={{ gridColumn: `${i} / ${f}` }} />;
}

function Respuesta({ r }) {
  return (
    <pre className={"pr-resp " + (r.ok ? "pr-resp-si" : "pr-resp-no")} tabIndex={0}>
      <strong>{r.ok ? `HTTP ${r.status} Created` : `HTTP ${r.status}`}</strong>
      {r.cuerpo ? "\n" + JSON.stringify(r.cuerpo, null, 2) : ""}
    </pre>
  );
}

function BancoReserva() {
  const [d, setD] = useState({ inicio: 12, fin: 14 });
  const [res, setRes] = useState(null);
  const [par, setPar] = useState(null);
  const valido = (n) => Number.isInteger(n) && n >= 1 && n <= DIAS + 1;
  const set = (k) => (e) => {
    setD({ ...d, [k]: e.target.value === "" ? NaN : Number(e.target.value) });
    setRes(null);
  };

  return (
    <Banco
      id="banco-doctacar"
      proyecto="doctacar"
      titulo="Reservar el mismo auto dos veces"
      prueba="Elegí fechas y mirá qué responde la API. Cada reserva es un intervalo: retiro incluido, devolución excluida."
      fuente={{ ruta: "DoctaCar/api/src/db/procedures/get_conflictos_vehiculo.sql", texto: "get_conflictos_vehiculo.sql" }}
    >
      <p>
        Vehículo AE123BC, con una reserva confirmada del día {EXISTENTE.inicio} al {EXISTENTE.fin}.
      </p>
      <div className="pr-linea-dias" aria-hidden="true">
        <span className="pr-dias-grid">
          {Array.from({ length: DIAS }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </span>
        <span className="pr-dias-grid pr-dias-barras">
          <Barra inicio={EXISTENTE.inicio} fin={EXISTENTE.fin} clase="pr-barra-ex" />
        </span>
        {valido(d.inicio) && valido(d.fin) && d.inicio < d.fin && (
          <span className="pr-dias-grid pr-dias-barras">
            <Barra inicio={d.inicio} fin={d.fin} clase="pr-barra-nueva" />
          </span>
        )}
      </div>
      <form
        className="pr-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valido(d.inicio) || !valido(d.fin)) return;
          setPar(null);
          setRes(reservar([EXISTENTE], d, "AE123BC"));
        }}
      >
        <label>
          Retiro (día)
          <input type="number" min="1" max={DIAS + 1} value={Number.isNaN(d.inicio) ? "" : d.inicio} onChange={set("inicio")} />
        </label>
        <label>
          Devolución (día)
          <input type="number" min="1" max={DIAS + 1} value={Number.isNaN(d.fin) ? "" : d.fin} onChange={set("fin")} />
        </label>
        <button type="submit">Reservar</button>
        <button
          type="button"
          className="pr-claro"
          onClick={() => {
            setRes(null);
            const a = reservar([], { inicio: 16, fin: 18 }, "AE123BC");
            const b = reservar([{ inicio: 16, fin: 18 }], { inicio: 17, fin: 19 }, "AE123BC");
            setPar({ a, b });
          }}
        >
          Dos clientes a la vez
        </button>
      </form>
      <div role="status" aria-live="polite">
        {res && <Respuesta r={res} />}
        {par && (
          <div className="pr-par">
            <p>Cliente A pide los días 16 a 18 y Cliente B pide 17 a 19 en el mismo instante. La confirmación corre dentro de <code>BEGIN IMMEDIATE</code>: una sola escritura a la vez, la otra espera y ya ve la reserva.</p>
            <p className="pr-par-t">Cliente A</p>
            <Respuesta r={par.a} />
            <p className="pr-par-t">Cliente B</p>
            <Respuesta r={par.b} />
          </div>
        )}
      </div>
    </Banco>
  );
}

/* ---------------- HackerBank: foto contra passkey ---------------- */
function BancoAcceso() {
  const [metodo, setMetodo] = useState("facial");
  const [quien, setQuien] = useState("foto");
  const [r, setR] = useState(null);
  const presenta = quien === "foto" ? "foto" : metodo === "facial" ? "rostro" : "dispositivo";
  return (
    <Banco
      id="banco-fido2"
      proyecto="hackerbank-fido2"
      titulo="Una foto contra un segundo factor"
      prueba="Elegí el método y quién intenta entrar. Compará la versión anterior con la actual."
      fuente={{ ruta: "HackerTech%20-%20UTNFRC/banco_app/_legacy_face_auth", texto: "la versión anterior, conservada en el repositorio" }}
    >
      <div className="pr-grupos">
        <fieldset>
          <legend>Segundo factor</legend>
          {[["facial", "Reconocimiento facial (versión anterior)"], ["passkey", "Passkey FIDO2 (versión actual)"]].map(([v, t]) => (
            <label key={v}>
              <input type="radio" name="metodo" value={v} checked={metodo === v} onChange={() => { setMetodo(v); setR(null); }} />
              {t}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Quién intenta entrar</legend>
          {[["foto", "Alguien con una foto de la víctima"], ["dueña", "La dueña de la cuenta"]].map(([v, t]) => (
            <label key={v}>
              <input type="radio" name="quien" value={v} checked={quien === v} onChange={() => { setQuien(v); setR(null); }} />
              {t}
            </label>
          ))}
        </fieldset>
      </div>
      <button type="button" className="pr-boton" onClick={() => setR(intentarAcceso(metodo, presenta))}>
        Intentar entrar
      </button>
      <div role="status" aria-live="polite">
        {r && (
          <div className="pr-pasos">
            <ol>
              {r.pasos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            <p className={"pr-chip " + (r.concedido ? "pr-chip-si" : "pr-chip-no")}>
              <span aria-hidden="true">{r.concedido ? "✓" : "✗"}</span> {r.concedido ? "Acceso concedido" : "Acceso rechazado"}
            </p>
          </div>
        )}
      </div>
    </Banco>
  );
}

/* ---------------- Pipeline: un secreto frena todo ---------------- */
const ESTADO = { ok: ["✓", "Pasó"], falla: ["✗", "Falló"], omitida: ["–", "No corrió"] };

function BancoPipeline() {
  const [secreto, setSecreto] = useState(false);
  const estados = ejecutarPipeline(etapasPipeline, { secretoFiltrado: secreto });
  const frenado = estados.find((e) => e.estado === "falla");
  return (
    <Banco
      id="banco-pipeline"
      proyecto="pipeline"
      titulo="Commitear una contraseña"
      prueba="Subí un secreto y mirá hasta dónde llega el pipeline de 8 etapas."
      fuente={{ ruta: "DevOps%20(Gitlab%20CI-CD)", texto: "el pipeline de GitLab CI/CD" }}
    >
      <p className="pr-botones">
        <button type="button" className="pr-boton" onClick={() => setSecreto(true)} disabled={secreto}>
          Commitear un archivo con una contraseña
        </button>
        <button type="button" className="pr-boton pr-claro" onClick={() => setSecreto(false)} disabled={!secreto}>
          Quitar la contraseña y volver a correr
        </button>
      </p>
      <ol className="pr-etapas" key={String(secreto)}>
        {etapasPipeline.map((e, i) => {
          const est = estados[i].estado;
          return (
            <li key={e.id} className={"pr-etapa pr-e-" + est} style={{ "--i": i }}>
              <span className="pr-etapa-n">{e.nombre}</span>
              <span className="pr-etapa-h">{e.herramienta}</span>
              <span className="pr-etapa-e">
                <span aria-hidden="true">{ESTADO[est][0]}</span> {ESTADO[est][1]}
              </span>
            </li>
          );
        })}
      </ol>
      <p role="status" aria-live="polite" className="pr-nota-b">
        {frenado
          ? `El pipeline se detuvo en «${etapasPipeline.find((e) => e.id === frenado.id).nombre}». Nada llega a producción.`
          : "Las 8 etapas pasaron."}
      </p>
    </Banco>
  );
}

/* ---------------- Detección: preguntar a un SceneJSON ---------------- */
function BancoEscena() {
  const [q, setQ] = useState(null);
  const resp = q ? responder(escena, q) : null;
  const marcadas = new Set(q?.resalta ?? []);
  return (
    <Banco
      id="banco-escena"
      proyecto="deteccion-objetos"
      titulo="Preguntarle a una escena"
      prueba="El sistema describe la imagen en un JSON y responde con código sobre ese JSON. Elegí una pregunta."
      fuente={{ ruta: "IA%20-%20Modelo%20para%20detectar%20objetos%20en%20imagenes/README.md", texto: "el README del proyecto, que describe el SceneJSON" }}
    >
      <p className="pr-aclara-b">
        Escena de ejemplo con la estructura del SceneJSON real; los valores son ilustrativos y la máscara se omite.
      </p>
      <div className="pr-escena">
        <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label="Dibujo de la escena: una persona al centro, dos sillas, una notebook y una taza.">
          <rect width={ancho} height={alto} className="pr-lienzo" />
          {escena.objects.map((o) => (
            <g key={o.id} className={marcadas.has(o.id) ? "pr-obj pr-obj-on" : "pr-obj"}>
              <rect x={o.bbox[0]} y={o.bbox[1]} width={o.bbox[2]} height={o.bbox[3]} />
              <text x={o.bbox[0] + 8} y={o.bbox[1] + 26}>{o.name}</text>
            </g>
          ))}
        </svg>
        <details>
          <summary>Ver el SceneJSON</summary>
          <pre tabIndex={0}>{JSON.stringify(escena, null, 1)}</pre>
        </details>
      </div>
      <fieldset className="pr-preguntas">
        <legend>Preguntas</legend>
        {preguntas.map((p) => (
          <label key={p.id}>
            <input type="radio" name="pregunta" checked={q?.id === p.id} onChange={() => setQ(p)} />
            {p.texto}
          </label>
        ))}
      </fieldset>
      <div role="status" aria-live="polite" className="pr-respuesta">
        {resp ? (
          <>
            <p>
              <strong>Respuesta:</strong> {resp.respuesta}
            </p>
            <p>
              Cómo se calcula: <code>{resp.cuenta}</code>
            </p>
          </>
        ) : (
          <p>Elegí una pregunta para ver la respuesta.</p>
        )}
      </div>
    </Banco>
  );
}

export default function Bancos() {
  return (
    <>
      <BancoReserva />
      <BancoAcceso />
      <BancoPipeline />
      <BancoEscena />
    </>
  );
}
