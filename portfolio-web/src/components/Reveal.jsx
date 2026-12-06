import { motion } from "framer-motion";

// Entrada única al aparecer en pantalla: desplazamiento corto + fundido con la
// curva expo-out (rápida al inicio, asentándose sin rebote). `delay` escalona
// elementos de una grilla.
export default function Reveal({ children, delay = 0, y = 22, className = "", as = "div" }) {
  const Tag = motion[as] ?? motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
