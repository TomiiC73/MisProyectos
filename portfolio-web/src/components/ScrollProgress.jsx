import { motion, useScroll, useSpring } from "framer-motion";

// Hilo fino de progreso de lectura, con resorte casi sin oscilación.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-ember-400"
    />
  );
}
