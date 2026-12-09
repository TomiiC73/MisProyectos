import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { profile } from "../data/profile";
import { conMarcas } from "./Mark";
import { useT } from "../lib/i18n";

// Frases que se subrayan: lo que más pesa en cada punto.
const MARCAS = ["APIs y microservicios", "pipelines CI/CD con escaneo de seguridad", "OAuth 2.0, JWT y MFA con FIDO2", "visión por computadora y LLMs"];

export default function About() {
  const t = useT();
  return (
    <section id="sobre-mi" className="wrap py-20 sm:py-28">
      <SectionHeading title="Perfil" accent="profesional" centrado />

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-6 lg:col-start-2">
          <p className="text-[1.35rem] font-medium leading-[1.45] tracking-[-0.02em] text-fg sm:text-[1.6rem]">{t(profile.summary)}</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {profile.highlights.map((h, i) => (
              <li key={h} className="flex gap-5 py-4 text-base leading-relaxed text-fg/80">
                <span className="label pt-1 text-ember-400">{String(i + 1).padStart(2, "0")}</span>
                <span>{conMarcas(t(h), MARCAS.map((m) => t(m)))}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-base leading-relaxed text-fg/60">{t(profile.closing)}</p>
        </Reveal>

        <Reveal delay={0.1} className="space-y-12 lg:col-span-4">
          <div>
            <h3 className="label mb-4 border-b border-line pb-3 text-lagoon-400">{t("Formación")}</h3>
            <div className="space-y-7">
              {profile.education.map((e) => (
                <div key={e.place}>
                  <p className="text-[17px] font-semibold leading-snug text-fg">{t(e.place)}</p>
                  <ul className="mt-3 space-y-4">
                    {e.items.map((i) => (
                      <li key={i.title} className="text-[17px] leading-snug text-fg/85">
                        {t(i.title)}
                        <span className="mt-1 block font-mono text-[14px] text-fg/55">
                          {t(i.period)}
                          {i.note ? ` · ${t(i.note)}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="label mb-4 border-b border-line pb-3 text-lagoon-400">{t("Investigación")}</h3>
            <p className="text-[17px] font-semibold leading-snug text-fg">{t(profile.research.group)}</p>
            <p className="mt-1.5 font-mono text-[14px] text-fg/55">
              {t(profile.research.role)} · {t(profile.research.period)}
            </p>
            <ul className="mt-4 space-y-3.5">
              {profile.research.items.map((i) => (
                <li key={i} className="text-[16.5px] leading-relaxed text-fg/75">
                  {t(i)}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
