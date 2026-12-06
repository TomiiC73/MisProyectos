// Piezas compartidas por las demos.
export const asset = (p) => `${import.meta.env.BASE_URL}demos/${p}`;

export function Panel({ children, className = "" }) {
  return <div className={`rounded-[10px] border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function Chip({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      {...props}
      className={`rounded-[4px] border px-3.5 py-2 text-[14px] font-semibold transition-colors duration-300 disabled:opacity-40 ${
        active ? "border-fg bg-fg text-page" : "border-line-strong text-fg hover:border-ember-400 hover:text-ember-400"
      }`}
    >
      {children}
    </button>
  );
}

export function Note({ children }) {
  return <p className="mt-3 text-[13px] leading-relaxed text-fg/50">{children}</p>;
}

export function Figure({ src, alt, caption }) {
  return (
    <figure>
      <a href={src} target="_blank" rel="noopener noreferrer">
        <img src={src} alt={alt} loading="lazy" className="w-full rounded-md border border-line bg-white" />
      </a>
      <figcaption className="mt-2 text-[13px] text-fg/55">{caption}</figcaption>
    </figure>
  );
}
