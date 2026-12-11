import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import Brand from "./Brand";
import { profile } from "../data/profile";
import { useCvUrl } from "./TopTabs";
import { CvIcon, GithubLogo, LinkedinLogo, MailIcon } from "./ContactIcons";
import { useT } from "../lib/i18n";
import VistaPrevia from "./VistaPrevia";

// Contacto público: email, GitHub y LinkedIn (decisión explícita: nada de teléfono,
// dirección, documentos ni foto).
function Row({ label, Icon, value, href, external, download, cta, imagen }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(download ? { download: true } : {})}
      className="group grid items-baseline gap-2 border-b border-line py-7 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:pl-4 sm:grid-cols-[9rem_1fr_auto] sm:gap-6"
    >
      <span className="text-lagoon-400">
        <Icon className="h-9 w-9" />
        <span className="sr-only">{label}</span>
      </span>
      <span className="break-all text-[clamp(1.5rem,3.4vw,2.8rem)] font-bold leading-tight tracking-[-0.04em] text-fg">
        {external ? (
          <VistaPrevia href={href} imagen={imagen}>
            {value}
          </VistaPrevia>
        ) : (
          value
        )}
      </span>
      <span className="label text-fg/70 transition-colors duration-300 group-hover:text-ember-300">{cta} →</span>
    </a>
  );
}

export default function Contact() {
  const t = useT();
  const cvUrl = useCvUrl();
  const { email, github, githubLabel, linkedin, linkedinLabel } = profile.contact;
  return (
    <section id="contacto" className="wrap py-20 sm:py-28">
      <SectionHeading title="¡Averiguá más" accent="de mí!" />
      <Reveal className="border-t border-line">
        <Row label="Email" Icon={MailIcon} value={email} href={`mailto:${email}`} cta={t("¡Escribime!")} />
        <Row label="GitHub" Icon={GithubLogo} value={githubLabel} href={github} imagen="github" external cta={t("Ver proyectos")} />
        <Row label="LinkedIn" Icon={LinkedinLogo} value={linkedinLabel} href={linkedin} external cta={t("¡Conectemos!")} />
        <Row label="CV" Icon={CvIcon} value={t("Descargar CV")} href={cvUrl} download cta={t("Descargar")} />
      </Reveal>
      <Reveal className="mt-20 flex flex-col items-center gap-5 text-center">
        <Brand variant="vertical" height={150} />
      </Reveal>
    </section>
  );
}
