import { LANGS, useLang, useT } from "../lib/i18n";

// Selector de idioma: tres opciones siempre visibles (ES · EN · PT), la activa invertida.
// Cada botón lleva su nombre completo para lectores de pantalla y su propio `lang`.
export default function LangSwitch({ className = "" }) {
  const { lang, setLang } = useLang();
  const t = useT();
  return (
    <div role="group" aria-label={t("Idioma")} className={`label inline-flex min-h-11 items-stretch rounded-[3px] border border-line-strong ${className}`}>
      {LANGS.map((l, i) => {
        const activo = lang === l.code;
        return (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            aria-pressed={activo}
            aria-label={l.name}
            title={l.name}
            onClick={() => setLang(l.code)}
            className={`px-3 transition-colors duration-300 ${i > 0 ? "border-l border-line-strong" : ""} ${
              activo ? "bg-fg text-page" : "text-fg/75 hover:text-ember-400"
            }`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
