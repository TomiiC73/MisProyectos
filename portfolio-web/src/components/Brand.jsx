import monograma from "../assets/marca/monograma.png";
import horizontal from "../assets/marca/lockup-horizontal.png";
import vertical from "../assets/marca/lockup-vertical.png";
import wordmark from "../assets/marca/wordmark.png";

// Variantes de la marca personal (imagen "Marca personal"). Se pintan como
// máscara con el color del texto: blanco sobre oscuro, negro sobre claro, sin
// duplicar archivos por tema.
const VARIANTS = {
  monograma: { src: monograma, ratio: 383 / 272, label: "TC" },
  horizontal: { src: horizontal, ratio: 1040 / 251, label: "TC Systems · Tomás Ezequiel Carrió" },
  vertical: { src: vertical, ratio: 623 / 398, label: "TC Systems · Tomás Ezequiel Carrió" },
  wordmark: { src: wordmark, ratio: 842 / 196, label: "TC Systems · Tomás Ezequiel Carrió" },
};

export default function Brand({ variant, className = "", height = 32, decorative = false }) {
  const v = VARIANTS[variant];
  const mask = `url("${v.src}") center / contain no-repeat`;
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : v.label}
      aria-hidden={decorative || undefined}
      className={`block shrink-0 bg-fg ${className}`}
      style={{ height, width: height * v.ratio, mask, WebkitMask: mask }}
    />
  );
}
