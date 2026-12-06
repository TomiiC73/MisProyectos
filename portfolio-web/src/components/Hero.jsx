import { motion } from "framer-motion";
import { profile } from "../data/profile";
import SplitReveal from "./SplitReveal";
import Magnetic from "./Magnetic";

const EASE = [0.22, 1, 0.36, 1];

function fade(delay) {
  return { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } };
}

export default function Hero({ projectCount }) {
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.pop();
  return (
    <section id="inicio" className="relative">
      <div className="wrap pt-24 sm:pt-28 lg:pt-10">
        {/* Franja de metadatos, estilo colofón */}
        <motion.div {...fade(0.05)} className="label flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-4 text-fg/55">
          <span>Portafolio {new Date().getFullYear()}</span>
          <span className="hidden sm:inline">{profile.city}</span>
          <span>UTN FRC</span>
        </motion.div>

        <h1 className="sr-only">{profile.name}</h1>
        <div aria-hidden="true" className="pt-10 sm:pt-14">
          <SplitReveal
            as="p"
            delay={0.15}
            className="display text-[clamp(2.9rem,8.4vw,7.6rem)] text-fg"
            parts={[{ t: `${first} ${rest.join(" ")}` }]}
          />
          <SplitReveal
            as="p"
            delay={0.35}
            className="display -mt-[0.04em] text-[clamp(2.9rem,8.4vw,7.6rem)]"
            parts={[{ t: last, className: "text-ember-400" }]}
          />
        </div>

        <div className="mt-12 grid gap-10 border-t border-line pt-8 lg:grid-cols-12 lg:gap-8">
          <motion.div {...fade(0.55)} className="lg:col-span-4">
            <p className="label text-lagoon-400">Foco</p>
            <ul className="mt-4 space-y-1.5 text-2xl font-semibold leading-snug tracking-[-0.03em] text-fg">
              {profile.headline.split(" · ").map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...fade(0.65)} className="lg:col-span-6 lg:col-start-6">
            <p className="text-[1.05rem] leading-[1.7] text-fg/80 sm:text-lg">{profile.summary}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href="#proyectos"
                  className="label inline-flex items-center gap-3 rounded-[3px] bg-fg px-6 py-4 text-page transition-colors duration-500 hover:bg-ember-400"
                >
                  Ver proyectos <span aria-hidden="true">↓</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  href="#contacto"
                  className="label inline-flex items-center gap-3 rounded-[3px] border border-line-strong px-6 py-4 text-fg transition-colors duration-500 hover:border-ember-400 hover:text-ember-300"
                >
                  Contacto <span aria-hidden="true">→</span>
                </a>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
