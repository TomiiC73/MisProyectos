import { motion } from "framer-motion";

// Texto que sube palabra por palabra detrás de una máscara. `parts` permite
// mezclar tramos con otra clase (p. ej. una palabra en cursiva y con acento).
// El texto completo queda en aria-label; los fragmentos van ocultos al lector.
// Un tramo con `degrade: [desde, hasta]` se pinta con un degradé continuo entre sus palabras.
// `espaciar` abre un hueco extra dentro de una palabra: { Ezequiel: { i: 1, em: 0.07 } } separa la E de la z.
// Degradé de la parte naranja de los títulos grandes: naranja de marca → ámbar.
export const DEGRADE = ["var(--ember)", "var(--ambar)"];

// Cada palabra es una caja aparte: le toca su porción del degradé según cuántas letras van antes.
const porcion = ([desde, hasta], a, b) => {
  const en = (k) => `color-mix(in oklab, ${hasta} ${Math.round(k * 100)}%, ${desde})`;
  return { backgroundImage: `linear-gradient(90deg, ${en(a)}, ${en(b)})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
};

export default function SplitReveal({ as = "h2", parts, className = "", delay = 0, stagger = 0.055, once = true, inView = false, espaciar = {} }) {
  const Tag = motion[as];
  const words = parts.flatMap((p) => {
    const sueltas = p.t.split(" ").filter(Boolean);
    const letras = sueltas.join("").length;
    let antes = 0;
    return sueltas.map((w) => {
      const a = antes / letras;
      antes += w.length;
      return { w, c: p.className ?? "", estilo: p.degrade && porcion(p.degrade, a, antes / letras) };
    });
  });
  const label = words.map((x) => x.w).join(" ");
  const trigger = inView
    ? { initial: "hidden", whileInView: "show", viewport: { once, margin: "-80px" } }
    : { initial: "hidden", animate: "show" };

  return (
    <Tag className={className} aria-label={label} {...trigger} variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {/* El margen compensado deja sitio al borde de la última letra: el interletrado negativo la sacaba de la caja. */}
      {words.map((x, i) => (
        <span key={i} className="-mr-[0.08em] inline-block overflow-hidden pb-[0.12em] pr-[0.08em] align-bottom" aria-hidden="true">
          <motion.span
            className={`-mb-[0.12em] -mr-[0.08em] inline-block pb-[0.12em] pr-[0.08em] ${x.c}`}
            style={x.estilo}
            variants={{ hidden: { y: "108%" }, show: { y: "0%" } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {espaciar[x.w] ? (
              <>
                {x.w.slice(0, espaciar[x.w].i)}
                <span aria-hidden="true" className="inline-block" style={{ width: `${espaciar[x.w].em}em` }} />
                {x.w.slice(espaciar[x.w].i)}
              </>
            ) : (
              x.w
            )}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
