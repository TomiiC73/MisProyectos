import meta from "../data/techIcons.json";

// Logos extraídos de los badges del repo de perfil (src/assets/tech). Se pintan
// como máscara con el color de la marca; los negros usan el color del texto.
const files = import.meta.glob("../assets/tech/*.svg", { eager: true, query: "?url", import: "default" });

function tooDarkOrLight(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 70;
}

// Logos a color (recortados de las hojas de logos): se muestran como imagen, sin máscara.
const coloredFiles = import.meta.glob("../assets/tech-color/*.{png,svg}", { eager: true, query: "?url", import: "default" });
const colored = Object.fromEntries(Object.entries(coloredFiles).map(([ruta, url]) => [ruta.split("/").pop().replace(/\.(png|svg)$/, ""), url]));

// Logos de un solo color negro: en el tema oscuro se invierten a blanco.
const NEGROS = ["flask", "express", "chatgpt", "codex"];

export default function TechIcon({ name }) {
  const size = "h-12 w-12";
  const m = meta[name];
  const img = m?.png && colored[m.png];
  if (img) {
    // `nombre.oscuro.svg`, si existe, reemplaza al logo en el tema oscuro.
    const oscuro = colored[`${m.png}.oscuro`];
    const logo = (src, extra) => <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`h-12 w-auto max-w-[5.5rem] shrink-0 object-contain ${extra}`} />;
    if (!oscuro) return logo(img, NEGROS.includes(m.png) ? "logo-negro" : "");
    return (
      <>
        {logo(img, "logo-claro")}
        {logo(oscuro, "logo-oscuro")}
      </>
    );
  }
  const url = m && files[`../assets/tech/${m.slug}.svg`];
  if (!url) {
    // sin logo disponible: inicial en un recuadro
    return (
      <span aria-hidden="true" className={`grid ${size} shrink-0 place-items-center rounded-md border border-line-strong text-xl font-bold text-fg/70`}>
        {name[0].toUpperCase()}
      </span>
    );
  }
  const mask = `url("${url}") center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={`block ${size} shrink-0`}
      style={{ backgroundColor: tooDarkOrLight(m.color) ? "var(--fg)" : m.color, mask, WebkitMask: mask }}
    />
  );
}
