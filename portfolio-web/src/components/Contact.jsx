import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Brand from "./Brand";
import { profile } from "../data/profile";

// Contacto público: email, GitHub y LinkedIn (decisión explícita: nada de teléfono,
// dirección, documentos ni foto).
function Row({ label, value, href, external, cta }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group grid items-baseline gap-2 border-b border-line py-7 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-4 sm:grid-cols-[9rem_1fr_auto] sm:gap-6"
    >
      <span className="label text-lagoon-400">{label}</span>
      <span className="break-all text-[clamp(1.5rem,3.4vw,2.8rem)] font-bold leading-tight tracking-[-0.04em] text-fg">{value}</span>
      <span className="label text-fg/45 transition-colors duration-300 group-hover:text-ember-300">{cta} →</span>
    </a>
  );
}

export default function Contact() {
  const { email, github, githubLabel, linkedin, linkedinLabel } = profile.contact;
  return (
    <section id="contacto" className="wrap py-20 sm:py-28">
      <SectionHeading kicker="(03) Contacto" title="Hablemos" accent="de código" />
      <Reveal className="border-t border-line">
        <Row label="Email" value={email} href={`mailto:${email}`} cta="Escribirme" />
        <Row label="GitHub" value={githubLabel} href={github} external cta="Ver perfil" />
        <Row label="LinkedIn" value={linkedinLabel} href={linkedin} external cta="Conectar" />
      </Reveal>
      <Reveal className="mt-20 flex flex-col items-center gap-5 text-center">
        <Brand variant="vertical" height={150} />
      </Reveal>
    </section>
  );
}
