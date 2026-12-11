import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { certificaciones } from "../data/certificaciones";
import { useLang, useT } from "../lib/i18n";

const LOCALES = { es: "es-AR", en: "en-US", pt: "pt-BR" };
// La verificación pública si existe; si no, la copia del certificado.
const destino = (c) => c.url ?? `${import.meta.env.BASE_URL}${c.archivo}`;

// Una fila por curso o certificado, del más reciente al más antiguo: fecha a la izquierda,
// nombre y emisor al centro y, a la derecha, la verificación pública o la copia del certificado.
export default function Certificaciones() {
  const t = useT();
  const { lang } = useLang();
  const mes = new Intl.DateTimeFormat(LOCALES[lang], { month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <section id="certificaciones" className="wrap py-16 sm:py-24">
      <SectionHeading title="Cursos y" accent="certificaciones" centrado />
      <ul className="grid lg:grid-cols-12 lg:gap-x-8">
        {certificaciones.map((c) => (
          <li key={c.nombre} className="border-b border-line lg:col-span-10 lg:col-start-2">
            <Reveal className="grid gap-x-8 gap-y-3 py-8 sm:grid-cols-[9rem_1fr] lg:grid-cols-[9rem_1fr_auto] lg:items-center">
              <time dateTime={c.fecha} className="font-mono text-[14px] tabular-nums text-fg/60">
                {mes.format(new Date(`${c.fecha}-01T00:00:00Z`))}
              </time>
              <div>
                <h3 className="text-[1.35rem] font-bold leading-tight tracking-[-0.03em] text-fg">{c.nombre}</h3>
                <p className="mt-1.5 text-[16px] text-fg/85">{c.emisor}</p>
                <p className="mt-1 text-[15px] text-fg/60">
                  {t(c.tipo)}
                  {c.horas && ` · ${t("{n} horas", { n: c.horas })}`}
                </p>
                {c.detalle && <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-fg/60">{t(c.detalle)}</p>}
                {c.credencial && (
                  <p className="mt-2 break-all font-mono text-[12.5px] text-fg/50">
                    {t("ID de la credencial")}: {c.credencial}
                  </p>
                )}
                {c.vista && (
                  <a
                    href={destino(c)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 block w-full max-w-[22rem] overflow-hidden rounded-md border border-line transition-colors duration-300 hover:border-ember-400"
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}${c.vista.src}`}
                      width={c.vista.ancho}
                      height={c.vista.alto}
                      loading="lazy"
                      decoding="async"
                      alt={t("Vista previa del certificado {nombre}", { nombre: c.nombre })}
                      className="h-auto w-full"
                    />
                    <span className="sr-only">{t("(se abre en una pestaña nueva)")}</span>
                  </a>
                )}
              </div>
              {(c.url || c.archivo) && (
                <a
                  href={destino(c)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-flex min-h-11 items-center gap-2 justify-self-start rounded-[3px] border border-line-strong px-5 transition-colors duration-300 hover:border-ember-400 hover:text-ember-400 sm:col-start-2 lg:col-start-3"
                >
                  {c.url ? t("Ver credencial") : t("Ver certificado")} <span aria-hidden="true">↗</span>
                  <span className="sr-only">{c.nombre} {t("(se abre en una pestaña nueva)")}</span>
                </a>
              )}
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
