import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// Subrayado de marcador: pasa una vez por la frase cuando entra en pantalla. Con movimiento reducido
// aparece ya pintado. Es énfasis visual: el texto no cambia, así que los lectores de pantalla lo leen igual.
export default function Mark({ children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const visto = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <mark ref={ref} className={`marca ${reduce || visto ? "marca-on" : ""}`}>
      {children}
    </mark>
  );
}

// Devuelve el texto con las frases dadas envueltas en <Mark>. Las que no estén en el texto se ignoran.
export function conMarcas(texto, frases) {
  const partes = [];
  let resto = texto;
  while (resto) {
    // la frase que aparece primero en lo que queda
    let mejor = null;
    for (const f of frases) {
      const pos = resto.indexOf(f);
      if (pos >= 0 && (mejor === null || pos < mejor.pos)) mejor = { pos, f };
    }
    if (!mejor) {
      partes.push(resto);
      break;
    }
    if (mejor.pos > 0) partes.push(resto.slice(0, mejor.pos));
    partes.push(<Mark key={partes.length}>{mejor.f}</Mark>);
    resto = resto.slice(mejor.pos + mejor.f.length);
  }
  return partes;
}
