import { useState } from "react";
import preguntas from "./data/trivia.json";
import { Chip, Note, Panel } from "./ui";

// Preguntas y puntaje (1 por acierto) de logica/trivia.js.
export default function TriviaDemo() {
  const [i, setI] = useState(-1);
  const [puntos, setPuntos] = useState(0);
  const [elegida, setElegida] = useState(null);
  const p = preguntas[i];
  const fin = i >= preguntas.length;

  const empezar = () => { setI(0); setPuntos(0); setElegida(null); };
  const responder = (letra) => { setElegida(letra); if (letra === p.correcta) setPuntos((n) => n + 1); };
  const seguir = () => { setElegida(null); setI((n) => n + 1); };

  return (
    <Panel>
      <div className="mx-auto max-w-xl space-y-3" aria-live="polite">
        <div className="rounded-xl rounded-tl-sm border border-line bg-raised p-4 text-[15px] text-fg">
          {i < 0 && "👋 Lobby abierto. Tocá /comenzar para recibir la primera pregunta."}
          {p && (<><strong>Pregunta {i + 1}/{preguntas.length}:</strong> {p.texto}</>)}
          {fin && `🏆 ¡Trivia terminada! Tu puntaje: ${puntos}/${preguntas.length}.`}
        </div>
        {p && (
          <div className="grid gap-2">
            {Object.entries(p.opciones).map(([letra, texto]) => {
              const estado = !elegida ? "" : letra === p.correcta ? "border-[var(--k-data)] bg-[var(--k-data)]/15" : letra === elegida ? "border-[var(--k-risk)] bg-[var(--k-risk)]/15" : "opacity-50";
              return (
                <button key={letra} type="button" disabled={!!elegida} onClick={() => responder(letra)} className={`flex gap-3 rounded-md border border-line-strong px-4 py-3 text-left text-[15px] text-fg transition-colors hover:border-ember-400 ${estado}`}>
                  <strong>{letra}</strong> {texto}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex items-center justify-between pt-2">
          <span className="text-[14px] text-fg/60">Puntaje: {puntos}</span>
          {(i < 0 || fin) && <Chip onClick={empezar}>{fin ? "/reiniciar" : "/comenzar"}</Chip>}
          {p && elegida && <Chip onClick={seguir}>Siguiente</Chip>}
        </div>
      </div>
      <Note>Versión web del juego con las preguntas reales del workflow; en el proyecto se juega desde Telegram.</Note>
    </Panel>
  );
}
