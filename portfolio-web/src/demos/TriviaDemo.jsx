import { useEffect, useRef, useState } from "react";
import PREGUNTAS from "./data/trivia.json";
import { Note, Panel } from "./ui";
import { useT } from "../lib/i18n";

// Misma máquina de estados y mismos textos que los nodos de trivia_telegram.json,
// con dos chats como los dos bots reales. Los mensajes se guardan como piezas
// [texto, variables] y se traducen al mostrarlos.
const TOTAL = PREGUNTAS.length;
const NOMBRE = "Invitado";
const INICIAL = { fase: "inactivo", jugador: null, admin: false, chats: { jugador: [], admin: [] } };

const pregunta = (i, pedirLetra) => [
  ["Pregunta {n}/{total}: {q}", { n: i + 1, total: TOTAL, q: PREGUNTAS[i].texto }],
  ...Object.entries(PREGUNTAS[i].opciones).map(([letra, op]) => ["{letra}) {op}", { letra, op }]),
  ...(pedirLetra ? [["Respondé con la letra (A, B, C o D)."]] : []),
];

const tabla = (puntos) => [["🏆 ¡Trivia terminada! Tabla de clasificación final:"], ["🥇 {nombre} - {p}/{total} puntos", { nombre: NOMBRE, p: puntos, total: TOTAL }]];

// Bot del organizador.
function comandoAdmin(e, texto, decir) {
  const c = texto.toLowerCase();
  if (c.startsWith("/iniciar")) {
    decir("admin", ["✅ Lobby abierto. Los jugadores ya pueden mandar /unirme. Cuando estén todos los que van a jugar, mandá /comenzar."]);
    return { ...e, fase: "lobby", jugador: null, admin: true };
  }
  if (c.startsWith("/comenzar")) {
    if (e.jugador) decir("jugador", ...pregunta(0, true));
    decir("admin", ["🚀 Juego iniciado con {n} jugador(es). ¡Buena suerte para todos!", { n: e.jugador ? 1 : 0 }]);
    return { ...e, fase: "jugando" };
  }
  if (c.startsWith("/detener")) {
    decir("admin", ["⏸️ Juego detenido. Mandá /iniciar para abrir un lobby nuevo cuando quieras retomar."]);
    return { ...e, fase: "inactivo" };
  }
  if (c.startsWith("/reiniciar")) {
    decir("admin", ["Progreso reiniciado. Si el juego sigue activo, los jugadores pueden seguir jugando desde cero."]);
    return { ...e, jugador: null };
  }
  if (c.startsWith("/resetear")) {
    decir("admin", ["🗑️ Se borraron todos los participantes. El juego volvió a estar inactivo. Mandá /iniciar para abrir un lobby nuevo."]);
    return { ...e, fase: "inactivo", jugador: null, admin: false };
  }
  decir("admin", ["Comando no reconocido. Usá /iniciar, /comenzar, /detener, /reiniciar o /resetear."]);
  return e;
}

// Bot de jugadores.
function mensajeJugador(e, texto, decir, t) {
  const c = texto.toLowerCase();
  const unirse = c.startsWith("/start") || c.startsWith("/unirme");
  const respuesta = c.startsWith("/") ? "" : texto;
  const jugador = e.jugador ?? { etapa: 0, puntaje: 0 };
  const sigue = { ...e, jugador };

  if (e.fase !== "jugando") {
    if (e.fase === "lobby") decir("jugador", [unirse ? "👋 ¡Te uniste! Espera a que el organizador mande /comenzar para arrancar." : "⏳ Ya estas anotado. Espera a que el organizador mande /comenzar."]);
    else decir("jugador", [unirse ? "⏳ Todavia no arranco el juego. Espera el aviso del organizador y volve a mandar /unirme." : "⏳ El juego esta pausado en este momento. Espera a que el organizador lo reactive."]);
    return sigue;
  }

  if (!respuesta) {
    if (jugador.etapa < TOTAL) decir("jugador", ...pregunta(jugador.etapa, true));
    else decir("jugador", ["Ya completaste el juego. Puntaje: {p}/{total}", { p: jugador.puntaje, total: TOTAL }]);
    return sigue;
  }

  // Vale la letra o el texto de la opción, en el idioma que se esté viendo.
  const actual = PREGUNTAS[jugador.etapa];
  const dada = respuesta.toUpperCase();
  const buena = actual && actual.opciones[actual.correcta];
  const correcta = Boolean(actual) && [actual.correcta, buena.toUpperCase(), t(buena).toUpperCase()].includes(dada);
  const etapa = actual ? jugador.etapa + 1 : jugador.etapa;
  const puntaje = jugador.puntaje + (correcta ? 1 : 0);
  const marca = correcta ? "✅ Correcto!" : "❌ Incorrecto.";

  if (etapa >= TOTAL) {
    if (e.admin) decir("admin", ["🏁 {nombre} completó el juego con {p}/{total} puntos.", { nombre: NOMBRE, p: puntaje, total: TOTAL }]);
    decir("jugador", [marca], ["🏁 Terminaste la trivia! Puntaje final: {p}/{total}", { p: puntaje, total: TOTAL }]);
    if (e.admin) decir("admin", ...tabla(puntaje));
    decir("jugador", ...tabla(puntaje));
  } else {
    if (e.admin) {
      decir("admin", ["{m} {nombre} respondió la pregunta {n} con: {r} -> avanza a la pregunta {s}", { m: correcta ? "✅" : "❌", nombre: NOMBRE, n: etapa, r: respuesta, s: etapa + 1 }]);
    }
    decir("jugador", [marca], ...pregunta(etapa, false));
  }
  return { ...e, jugador: { etapa, puntaje } };
}

function Chat({ titulo, quien, mensajes, atajos, onEnviar, destacado }) {
  const t = useT();
  const [texto, setTexto] = useState("");
  const lista = useRef(null);

  // Solo se desplaza el chat, no la página.
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes.length]);

  const enviar = (valor) => {
    if (!valor.trim()) return;
    onEnviar(quien, valor.trim());
    setTexto("");
  };

  return (
    <section className={`flex min-w-0 flex-col overflow-hidden rounded-xl border-2 bg-page ${destacado ? "border-[#2aabee]" : "border-line"}`}>
      <header className="flex items-center gap-3 bg-[#2481cc] px-4 py-3 text-white">
        <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-xl">{quien === "admin" ? "🎛️" : "🎮"}</span>
        <h3 className="text-lg font-bold">{t(titulo)}</h3>
      </header>
      <div ref={lista} role="log" aria-live="polite" aria-label={t(titulo)} className="flex h-[26rem] flex-col gap-2 overflow-y-auto bg-[#2aabee]/10 p-3">
        {mensajes.map((m, i) => (
          <div key={i} className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-[16px] leading-snug [overflow-wrap:anywhere] ${m.mio ? "self-end rounded-br-sm bg-[#2481cc] text-white" : "self-start rounded-bl-sm border border-line bg-raised text-fg"}`}>
            {m.mio ??
              m.piezas.map(([plantilla, vars], j) => (
                <p key={j} className={plantilla === "Respondé con la letra (A, B, C o D)." || j === 1 ? "mt-1.5" : undefined}>
                  {t(plantilla, vars && { ...vars, ...(vars.q && { q: t(vars.q) }), ...(vars.op && { op: t(vars.op) }), ...(vars.nombre && { nombre: t(vars.nombre) }) })}
                </p>
              ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-line p-2">
        {atajos.map((a) => (
          <button key={a} type="button" onClick={() => enviar(a)} className="rounded-full border border-line-strong px-3 py-1 font-mono text-[14px] text-fg transition-colors hover:border-[#2aabee] hover:text-[#2aabee]">
            {a}
          </button>
        ))}
      </div>
      <form className="flex gap-2 p-2 pt-0" onSubmit={(ev) => { ev.preventDefault(); enviar(texto); }}>
        <input
          value={texto}
          onChange={(ev) => setTexto(ev.target.value)}
          aria-label={t("Mensaje para {bot}", { bot: t(titulo) })}
          placeholder={t("Escribí un mensaje…")}
          autoComplete="off"
          maxLength={80}
          className="min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-[16px] text-fg placeholder:text-fg/60"
        />
        <button type="submit" className="rounded-full bg-[#2481cc] px-5 text-[16px] font-bold text-white">{t("Enviar")}</button>
      </form>
    </section>
  );
}

// Qué conviene hacer ahora y en cuál de los dos chats.
function siguientePaso({ fase, jugador }) {
  if (fase === "inactivo") return ["admin", "Empezá como organizador: mandá /iniciar en el bot del organizador."];
  if (fase === "lobby" && !jugador) return ["jugador", "Ahora sos jugador: mandá /unirme en el bot de jugadores."];
  if (fase === "lobby") return ["admin", "Volvé al organizador y mandá /comenzar."];
  if (!jugador) return ["jugador", "La partida está en curso: mandá /unirme en el bot de jugadores."];
  if (jugador.etapa < TOTAL) return ["jugador", "Respondé escribiendo A, B, C o D. El organizador ve cada respuesta en vivo."];
  return ["admin", "Terminó la partida. Mandá /iniciar para jugar otra vez."];
}

export default function TriviaDemo() {
  const t = useT();
  const [estado, setEstado] = useState(INICIAL);
  const [destino, ayuda] = siguientePaso(estado);

  const enviar = (quien, texto) => {
    const nuevos = { jugador: [], admin: [] };
    nuevos[quien].push({ mio: texto });
    const decir = (chat, ...piezas) => nuevos[chat].push({ piezas });
    const siguiente = quien === "admin" ? comandoAdmin(estado, texto, decir) : mensajeJugador(estado, texto, decir, t);
    setEstado({ ...siguiente, chats: { jugador: [...estado.chats.jugador, ...nuevos.jugador], admin: [...estado.chats.admin, ...nuevos.admin] } });
  };

  return (
    <div className="ancho">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-semibold text-fg" aria-live="polite">👉 {t(ayuda)}</p>
          <button type="button" onClick={() => setEstado(INICIAL)} className="text-[16px] text-fg/70 underline underline-offset-4 hover:text-ember-400">{t("Borrar los chats")}</button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Chat titulo="Bot del organizador" quien="admin" destacado={destino === "admin"} mensajes={estado.chats.admin} onEnviar={enviar} atajos={["/iniciar", "/comenzar", "/detener", "/reiniciar", "/resetear"]} />
          <Chat titulo="Bot de jugadores" quien="jugador" destacado={destino === "jugador"} mensajes={estado.chats.jugador} onEnviar={enviar} atajos={["/unirme", "A", "B", "C", "D"]} />
        </div>
        <Note>Simulación en el navegador con los mensajes y reglas del workflow; en el proyecto se juega desde Telegram y no se envía nada.</Note>
      </Panel>
    </div>
  );
}
