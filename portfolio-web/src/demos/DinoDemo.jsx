import { useEffect, useRef, useState } from "react";
import { Chip, Note, Panel, asset } from "./ui";
import { useT } from "../lib/i18n";

// Port a JavaScript de DinoEnv y del agente Q-Learning de dino.py (mismas
// recompensas e hiperparámetros iniciales).
const ALTURA = [0, 1, 2, 1];
const OCUPA = [[0], [1, 2]]; // cactus, pájaro
const H = { alfa: 0.1, gamma: 0.99, epsIni: 1, epsMin: 0.01, decaimiento: 0.995 };
const TOPE = 30;

const nuevoObstaculo = (s) => ({ ...s, distancia: 4, tipo: Math.random() < 0.5 ? 0 : 1 });
const reset = () => nuevoObstaculo({ fase: 0, esquivados: 0 });
const indice = (s) => s.fase * 8 + (s.distancia - 1) * 2 + s.tipo;

function step(s, accion) {
  const fase = s.fase === 0 ? (accion === 1 ? 1 : 0) : (s.fase + 1) % 4;
  const distancia = s.distancia - 1;
  if (distancia > 0) return { s: { ...s, fase, distancia }, r: 1, choque: false, fin: false };
  if (OCUPA[s.tipo].includes(ALTURA[fase])) return { s: { ...s, fase, distancia: 0 }, r: -100, choque: true, fin: true };
  const sig = nuevoObstaculo({ fase, esquivados: s.esquivados + 1 });
  return { s: sig, r: 11, choque: false, fin: sig.esquivados >= TOPE };
}

const mejor = (q) => (q[0] === q[1] ? (Math.random() < 0.5 ? 0 : 1) : q[1] > q[0] ? 1 : 0);
const nuevoAgente = () => ({ Q: Array.from({ length: 32 }, () => [0, 0]), eps: H.epsIni, episodios: 0 });

function entrenar(a, n) {
  const Q = a.Q.map((f) => [...f]);
  let eps = a.eps;
  for (let e = 0; e < n; e++) {
    let s = reset(), fin = false;
    while (!fin) {
      const i = indice(s);
      const accion = Math.random() < eps ? (Math.random() < 0.5 ? 0 : 1) : mejor(Q[i]);
      const t = step(s, accion);
      const objetivo = t.choque ? t.r : t.r + H.gamma * Math.max(...Q[indice(t.s)]);
      Q[i][accion] += H.alfa * (objetivo - Q[i][accion]);
      s = t.s;
      fin = t.fin;
    }
    eps = Math.max(H.epsMin, eps * H.decaimiento);
  }
  return { Q, eps, episodios: a.episodios + n };
}

function promedio(a, n = 200) {
  let total = 0;
  for (let e = 0; e < n; e++) {
    let s = reset(), fin = false;
    while (!fin) { const t = step(s, mejor(a.Q[indice(s)])); s = t.s; fin = t.fin; if (fin) total += s.esquivados; }
  }
  return total / n;
}

export default function DinoDemo() {
  const t = useT();
  const [agente, setAgente] = useState(nuevoAgente);
  const [media, setMedia] = useState(null);
  const [juego, setJuego] = useState(() => ({ s: reset(), choque: false, fin: false }));
  const [jugando, setJugando] = useState(false);
  const ref = useRef(agente);
  ref.current = agente;

  useEffect(() => {
    if (!jugando) return;
    const t = setInterval(() => {
      setJuego((j) => (j.fin ? j : step(j.s, mejor(ref.current.Q[indice(j.s)]))));
    }, 260);
    return () => clearInterval(t);
  }, [jugando]);
  useEffect(() => { if (juego.fin) setJugando(false); }, [juego.fin]);

  const train = (n) => { const a = entrenar(agente, n); setAgente(a); setMedia(promedio(a)); setJuego({ s: reset(), choque: false, fin: false }); };
  const jugar = () => { setJuego({ s: reset(), choque: false, fin: false }); setJugando(true); };
  const { s, choque } = juego;
  const dino = choque ? "dino_choque" : s.fase ? "dino_salto" : "dino_corriendo";

  return (
    <Panel>
      <div className="grid grid-cols-5 gap-px overflow-hidden rounded-md border border-line bg-line">
        {[2, 1, 0].map((alt) =>
          [0, 1, 2, 3, 4].map((col) => {
            const hayDino = col === 0 && alt === ALTURA[s.fase];
            const hayObs = col === s.distancia && OCUPA[s.tipo].includes(alt);
            return (
              <div key={`${alt}-${col}`} className="flex h-20 items-center justify-center bg-[#f6f2e9]">
                {hayDino && <img src={asset(`dino/${dino}.png`)} alt={t("dinosaurio")} className="max-h-[72px] max-w-full" />}
                {!hayDino && hayObs && <img src={asset(`dino/${s.tipo ? "pajaro" : "cactus"}.png`)} alt={s.tipo ? t("pájaro") : t("cactus")} className="max-h-[72px] max-w-full" />}
              </div>
            );
          }),
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Chip onClick={() => train(100)}>Entrenar 100 episodios</Chip>
        <Chip onClick={() => train(3000)}>Entrenar 3000</Chip>
        <Chip onClick={jugar} disabled={jugando}>Ver jugar</Chip>
        <Chip onClick={() => { setAgente(nuevoAgente()); setMedia(null); setJugando(false); setJuego({ s: reset(), choque: false, fin: false }); }}>Borrar lo aprendido</Chip>
      </div>
      <dl className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-4" aria-live="polite">
        {[["Episodios", agente.episodios], ["ε (exploración)", agente.eps.toFixed(3)], ["Promedio esquivado", media === null ? "—" : `${media.toFixed(1)} / ${TOPE}`], ["Partida actual", s.esquivados]].map(([k, v]) => (
          <div key={k}><dt className="label text-fg/50">{t(k)}</dt><dd className="mt-1 text-2xl font-bold text-fg">{v}</dd></div>
        ))}
      </dl>
      <Note>El agente se entrena en tu navegador: port a JavaScript del entorno y del Q-Learning de dino.py.</Note>
    </Panel>
  );
}
