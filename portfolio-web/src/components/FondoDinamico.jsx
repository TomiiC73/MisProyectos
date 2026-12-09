import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

// Fondo fijo con tres manchas de color difuminadas que se mueven y cambian de peso según el avance
// del scroll: arranca cálido (ember) y termina frío (lagoon). Con movimiento reducido queda quieto.
const mancha = (color, pct) => `radial-gradient(closest-side, color-mix(in srgb, ${color} ${pct}%, transparent), transparent)`;

export default function FondoDinamico() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 22, mass: 0.6 });
  const fijo = useTransform(p, () => 0.3);
  const t = reduce ? fijo : p;

  // Mancha cálida: sale arriba a la derecha y se apaga al final.
  const emberX = useTransform(t, [0, 1], ["55vw", "-10vw"]);
  const emberY = useTransform(t, [0, 1], ["-15vh", "60vh"]);
  const emberA = useTransform(t, [0, 0.6, 1], [1, 0.7, 0.2]);
  // Mancha fría: entra desde abajo a la izquierda y gana presencia.
  const lagoonX = useTransform(t, [0, 1], ["-25vw", "45vw"]);
  const lagoonY = useTransform(t, [0, 1], ["70vh", "-5vh"]);
  const lagoonA = useTransform(t, [0, 0.4, 1], [0.25, 0.7, 1]);
  // Mancha arena: cruza el centro a mitad del recorrido.
  const sandX = useTransform(t, [0, 1], ["20vw", "35vw"]);
  const sandY = useTransform(t, [0, 0.5, 1], ["95vh", "25vh", "-30vh"]);
  const sandA = useTransform(t, [0, 0.5, 1], [0.3, 1, 0.3]);

  const base = "absolute left-0 top-0 h-[85vmax] w-[85vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform";
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div className={base} style={{ x: emberX, y: emberY, opacity: emberA, background: mancha("var(--ember)", 22) }} />
      <motion.div className={base} style={{ x: lagoonX, y: lagoonY, opacity: lagoonA, background: mancha("var(--lagoon)", 20) }} />
      <motion.div className={base} style={{ x: sandX, y: sandY, opacity: sandA, background: mancha("var(--sand)", 16) }} />
    </div>
  );
}
