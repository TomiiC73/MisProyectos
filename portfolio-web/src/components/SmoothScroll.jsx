import { useEffect } from "react";
import Lenis from "lenis";

// Scroll con inercia (Lenis). Se desactiva con prefers-reduced-motion y en
// pantallas táctiles, donde el scroll nativo ya tiene inercia propia.
// Los links "#seccion" se resuelven acá (suave y con compensación por la barra);
// los "#/proyecto/..." los maneja el router.
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, autoRaf: true });

    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href").slice(1);
      if (!id || id.startsWith("/")) return;
      const el = document.getElementById(id);
      if (!el) return; // otra página: que navegue el router
      e.preventDefault();
      // En escritorio la navegación es lateral: no hay barra arriba que compensar.
      lenis.scrollTo(el, { offset: window.innerWidth >= 1024 ? 0 : -56 });
      history.pushState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);
  return null;
}
