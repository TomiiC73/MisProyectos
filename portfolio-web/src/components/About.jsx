import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { profile } from "../data/profile";

export default function About() {
  return (
    <section id="sobre-mi" className="wrap py-20 sm:py-28">
      <SectionHeading kicker="(01) Sobre mí" title="Perfil" accent="profesional" />

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-6 lg:col-start-4">
          <p className="text-[1.35rem] font-medium leading-[1.45] tracking-[-0.02em] text-fg sm:text-[1.6rem]">{profile.summary}</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {profile.highlights.map((h, i) => (
              <li key={h} className="flex gap-5 py-4 text-base leading-relaxed text-fg/80">
                <span className="label pt-1 text-ember-400">{String(i + 1).padStart(2, "0")}</span>
                {h}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-base leading-relaxed text-fg/60">{profile.closing}</p>
        </Reveal>

        <Reveal delay={0.1} className="space-y-10 lg:col-span-3">
          <div>
            <h3 className="label mb-4 border-b border-line pb-3 text-lagoon-400">Formación</h3>
            <div className="space-y-6">
              {profile.education.map((e) => (
                <div key={e.place}>
                  <p className="text-[14px] font-semibold leading-snug text-fg">{e.place}</p>
                  <ul className="mt-2 space-y-3">
                    {e.items.map((i) => (
                      <li key={i.title} className="text-[14.5px] leading-snug text-fg/80">
                        {i.title}
                        <span className="mt-0.5 block font-mono text-[12px] text-fg/45">
                          {i.period}
                          {i.note ? ` · ${i.note}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="label mb-4 border-b border-line pb-3 text-lagoon-400">Investigación</h3>
            <p className="text-[14px] font-semibold leading-snug text-fg">{profile.research.group}</p>
            <p className="mt-1 font-mono text-[12px] text-fg/45">
              {profile.research.role} · {profile.research.period}
            </p>
            <ul className="mt-3 space-y-2.5">
              {profile.research.items.map((i) => (
                <li key={i} className="text-[14px] leading-relaxed text-fg/70">
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
