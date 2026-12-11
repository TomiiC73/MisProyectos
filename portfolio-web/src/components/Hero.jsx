import { motion } from "framer-motion";
import { profile } from "../data/profile";
import SplitReveal, { DEGRADE } from "./SplitReveal";
import Magnetic from "./Magnetic";
import { conMarcas } from "./Mark";
import { useT } from "../lib/i18n";

const EASE = [0.22, 1, 0.36, 1];

function fade(delay) {
  return { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } };
}

export default function Hero() {
  const t = useT();
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.pop();
  return (
    <section id="inicio" className="relative">
      <div className="wrap pt-4 sm:pt-6">
        <h1 className="sr-only">{profile.name}</h1>
        <div aria-hidden="true" className="relative pt-10 sm:pt-14">
          <span className="hero-logo" />
          <SplitReveal
            as="p"
            delay={0.15}
            className="display text-[clamp(2.9rem,8.4vw,7.6rem)] text-fg"
            parts={[{ t: `${first} ${rest.join(" ")}` }]}
            espaciar={{ Ezequiel: { i: 1, em: 0.07 } }}
          />
          <SplitReveal
            as="p"
            delay={0.35}
            className="display -mt-[0.04em] text-[clamp(2.9rem,8.4vw,7.6rem)]"
            parts={[{ t: last, className: "text-ember-400", degrade: DEGRADE }]}
          />
        </div>

        <div className="mt-12 grid gap-10 border-t border-line pt-8 lg:grid-cols-12 lg:gap-8">
          <motion.div {...fade(0.55)} className="lg:col-span-6">
            <ul aria-label={t("Foco")} className="display space-y-1 text-[clamp(2.2rem,10vw,2.9rem)] text-fg lg:text-[clamp(2.7rem,4.5vw,4.25rem)]">
              {t(profile.headline).split(" · ").map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...fade(0.65)} className="lg:col-span-6 lg:col-start-7">
            <p className="text-[1.35rem] font-medium leading-[1.45] tracking-[-0.02em] text-fg sm:text-[1.6rem]">{conMarcas(t(profile.summary), [t("backend, DevSecOps e IA aplicada")])}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href="#contacto"
                  className="label inline-flex items-center gap-3 rounded-[3px] border border-line-strong px-6 py-4 text-fg transition-colors duration-500 hover:border-ember-400 hover:text-ember-300"
                >
                  {t("Contacto")} <span aria-hidden="true">↓</span>
                </a>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
