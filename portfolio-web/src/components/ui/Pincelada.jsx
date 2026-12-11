import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PINCELADAS } from "./brush";

// La pincelada se pinta de izquierda a derecha; con menos movimiento aparece ya pintada.
export default function Pincelada({ variante }) {
  const id = useId().replace(/:/g, "");
  const quieto = useReducedMotion();
  const { cuerpo, vetas, brillos, colores, giro } = PINCELADAS[variante % PINCELADAS.length];
  return (
    <motion.svg
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-1 inset-y-1 -z-10 h-[calc(100%-0.5rem)] w-[calc(100%+0.5rem)] overflow-visible"
      viewBox="0 0 120 40"
      preserveAspectRatio="none"
      style={{ rotate: giro }}
      initial={quieto ? false : { clipPath: "inset(-20% 105% -20% -5%)" }}
      animate={{ clipPath: "inset(-20% -5% -20% -5%)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="0">
          <stop offset="0" stopColor={colores[0]} />
          <stop offset="1" stopColor={colores[1]} />
        </linearGradient>
      </defs>
      <path d={cuerpo} fill={`url(#${id})`} />
      {vetas.map((v, i) => (
        <path key={i} d={`M${v.x1} ${v.y}Q60 ${v.y + v.curva} ${v.x2} ${v.y}`} fill="none" stroke={`url(#${id})`} strokeWidth={v.ancho} strokeOpacity={v.opacidad} />
      ))}
      {brillos.map((b, i) => (
        <path key={i} d={`M${b.x1} ${b.y}H${b.x2}`} stroke="#fff" strokeWidth={b.ancho} strokeOpacity={b.opacidad} />
      ))}
    </motion.svg>
  );
}
