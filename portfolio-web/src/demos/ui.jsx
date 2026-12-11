// Piezas compartidas por las demos. Los textos que reciben como cadena se traducen acá.
import { useT } from "../lib/i18n";

export const asset = (p) => `${import.meta.env.BASE_URL}demos/${p}`;

export function Panel({ children, className = "" }) {
  return <div className={`rounded-[10px] border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function Chip({ active, children, ...props }) {
  const t = useT();
  return (
    <button
      type="button"
      aria-pressed={active}
      {...props}
      className={`rounded-[4px] border px-3.5 py-2 text-[16px] font-semibold transition-colors duration-300 disabled:opacity-40 ${
        active ? "border-fg bg-fg text-page" : "border-line-strong text-fg hover:border-ember-400 hover:text-ember-400"
      }`}
    >
      {typeof children === "string" ? t(children) : children}
    </button>
  );
}

export function Note({ children }) {
  const t = useT();
  return <p className="mt-3 text-[15.5px] leading-relaxed text-fg/70">{typeof children === "string" ? t(children) : children}</p>;
}

export function Figure({ src, alt, caption }) {
  const t = useT();
  return (
    <figure>
      <a href={src} target="_blank" rel="noopener noreferrer">
        <img src={src} alt={t(alt)} loading="lazy" className="w-full rounded-md border border-line bg-white" />
      </a>
      <figcaption className="mt-2 text-[15.5px] text-fg/70">{t(caption)}</figcaption>
    </figure>
  );
}
