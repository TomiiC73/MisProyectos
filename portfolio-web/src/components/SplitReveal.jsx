import { motion } from "framer-motion";

// Texto que sube palabra por palabra detrás de una máscara. `parts` permite
// mezclar tramos con otra clase (p. ej. una palabra en cursiva y con acento).
// El texto completo queda en aria-label; los fragmentos van ocultos al lector.
// `espaciar` abre un hueco extra dentro de una palabra: { Ezequiel: { i: 1, em: 0.07 } } separa la E de la z.
export default function SplitReveal({ as = "h2", parts, className = "", delay = 0, stagger = 0.055, once = true, inView = false, espaciar = {} }) {
  const Tag = motion[as];
  const words = parts.flatMap((p) =>
    p.t
      .split(" ")
      .filter(Boolean)
      .map((w) => ({ w, c: p.className ?? "" })),
  );
  const label = words.map((x) => x.w).join(" ");
  const trigger = inView
    ? { initial: "hidden", whileInView: "show", viewport: { once, margin: "-80px" } }
    : { initial: "hidden", animate: "show" };

  return (
    <Tag className={className} aria-label={label} {...trigger} variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {words.map((x, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span
            className={`inline-block ${x.c}`}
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
