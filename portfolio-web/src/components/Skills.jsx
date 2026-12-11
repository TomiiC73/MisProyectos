import Reveal from "./Reveal";
import TechIcon from "./TechIcon";
import { profile } from "../data/profile";
import { useT } from "../lib/i18n";

// Una fila por área: el nombre a la izquierda y los logos, grandes, repartidos
// en una grilla que ocupa todo el ancho restante.
export default function Skills() {
  const t = useT();
  return (
    <section id="stack" className="border-y border-line bg-surface/60">
      <div className="wrap py-20 sm:py-28">
        <Reveal className="border-b border-line-strong pb-6">
          <h2 className="flex items-baseline gap-4 text-[clamp(3rem,9vw,7rem)] font-bold leading-[1] tracking-[-0.05em] text-fg">
            {t("Stack")}
            <span aria-hidden="true" className="text-[0.5em] font-normal text-ember-400">↘</span>
          </h2>
        </Reveal>

        {profile.stack.map((g) => (
          <Reveal key={g.area} className="grid gap-8 border-b border-line py-12 lg:grid-cols-[13rem_1fr]">
            <h3 className="text-xl font-bold tracking-[-0.03em] text-fg">{t(g.area)}</h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-9">
              {g.items.map((s) => (
                <li key={s} className="group flex flex-col items-center gap-3 text-center text-[14px] font-medium leading-snug text-fg/85">
                  <span className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-110">
                    <TechIcon name={s} />
                  </span>
                  {t(s)}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}

        <Reveal className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-[15px] text-fg/70">
          {profile.languages.map((l) => (
            <span key={l.name}>
              <span className="label mr-2 text-fg/70">{t(l.name)}</span>
              <span className="text-fg/85">{t(l.level)}</span>
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
