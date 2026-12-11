import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useT } from "../lib/i18n";

const ESCALA = 0.8;

// Carrusel en bucle: la foto elegida al centro y una a cada lado, más chica.
// fotos: [{ src, alt, entera?, video? }]  (entera: sin recortar; video: src es la portada).
// vertical: tarjetas 9:16, para material grabado con el celular.
export default function Carrusel({ fotos, label, vertical = false }) {
  const t = useT();
  const [activa, setActiva] = useState(0);
  const total = fotos.length;
  const ir = (i) => setActiva(((i % total) + total) % total);
  const raiz = useRef(null);

  // Al cambiar de tarjeta, el video que queda atrás se pausa.
  useEffect(() => raiz.current?.querySelectorAll("video").forEach((v) => v.pause()), [activa]);

  const ancho = vertical ? "w-[68%] sm:w-[38%] lg:w-[26%]" : "w-[84%] sm:w-[38.5%]";
  const lugar = vertical ? "left-[16%] sm:left-[31%] lg:left-[37%]" : "left-[8%] sm:left-[30.75%]";
  const forma = vertical ? "aspect-[9/16]" : "aspect-[3/2]";

  // Distancia por el camino más corto dentro del bucle (-total/2 .. total/2).
  const distancia = (i) => {
    const d = (i - activa + total) % total;
    return d > total / 2 ? d - total : d;
  };

  const teclas = (e) => {
    // Sobre el video, las flechas del teclado adelantan y atrasan.
    if (e.target.tagName === "VIDEO" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    ir(activa + (e.key === "ArrowLeft" ? -1 : 1));
  };

  // Con una o dos fotos no hay nada que recorrer: van una al lado de la otra, enteras.
  if (total < 3) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:items-start">
        {fotos.map((f) => (
          <img key={f.src} src={f.src} alt={t(f.alt)} loading="lazy" className="max-h-[40rem] w-auto max-w-full rounded-xl border border-line" />
        ))}
      </div>
    );
  }

  const flecha = "absolute top-1/2 z-30 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-page/90 text-xl text-fg transition-colors hover:border-ember-400 hover:text-ember-400";

  return (
    <div ref={raiz} role="region" aria-roledescription="carousel" aria-label={t(label)} onKeyDown={teclas} className="flex flex-col items-center gap-5">
      <div className="relative w-full">
        <motion.div
          className="relative touch-pan-y overflow-hidden py-1"
          onPanEnd={(e, info) => e.target.tagName !== "VIDEO" && Math.abs(info.offset.x) > 50 && ir(activa + (info.offset.x < 0 ? 1 : -1))}
        >
          {/* Reserva el alto de la foto central; todas van superpuestas encima. */}
          <div aria-hidden="true" className={`mx-auto ${forma} ${ancho}`} />
          {fotos.map((f, i) => {
            const d = distancia(i);
            const lado = Math.abs(d);
            return (
              <motion.figure
                key={f.src}
                role="group"
                aria-roledescription="slide"
                aria-label={t("Foto {n} de {total}", { n: i + 1, total })}
                aria-hidden={d !== 0}
                onClick={() => d !== 0 && ir(i)}
                className={`absolute inset-y-1 ${lugar} ${ancho} overflow-hidden rounded-xl border border-line bg-raised ${lado === 1 ? "cursor-pointer" : ""} ${lado > 1 ? "pointer-events-none" : ""}`}
                initial={false}
                animate={{ x: `${d * 91}%`, scale: d === 0 ? 1 : ESCALA, opacity: lado > 1 ? 0 : d === 0 ? 1 : 0.7 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{ zIndex: 20 - lado }}
              >
                {f.video ? (
                  <video src={f.video} poster={f.src} controls={d === 0} playsInline preload="metadata" aria-label={t(f.alt)} className="h-full w-full object-cover" />
                ) : (
                  <img src={f.src} alt={t(f.alt)} loading="lazy" draggable="false" className={`h-full w-full select-none ${f.entera ? "object-contain" : "object-cover"}`} />
                )}
              </motion.figure>
            );
          })}
        </motion.div>
        <button type="button" onClick={() => ir(activa - 1)} aria-label={t("Anterior")} className={`${flecha} left-1 sm:left-3`}>
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" onClick={() => ir(activa + 1)} aria-label={t("Siguiente")} className={`${flecha} right-1 sm:right-3`}>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="flex flex-wrap justify-center">
        {fotos.map((f, i) => (
          <button key={f.src} type="button" onClick={() => ir(i)} aria-label={t("Foto {n} de {total}", { n: i + 1, total })} aria-current={i === activa} className="grid h-6 w-6 place-items-center">
            <span className={`h-2.5 rounded-full transition-all ${i === activa ? "w-5 bg-ember-400" : "w-2.5 bg-fg/30"}`} />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="font-mono text-[15px] text-fg/70">
        {activa + 1} / {total}
      </p>
    </div>
  );
}
