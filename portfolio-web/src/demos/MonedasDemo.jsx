import { Figure, Note, Panel } from "./ui";
import { asset } from "./ui";
import { useLang, useT } from "../lib/i18n";

// Capturas e imágenes del informe; áreas y circularidad de la tabla de Fiji.
const AREAS = [11329, 15734, 11385, 17520, 10204, 16678, 14167, 19261, 14466, 18928, 10871, 12147];

export default function MonedasDemo() {
  const t = useT();
  const { lang } = useLang();
  const max = Math.max(...AREAS);
  return (
    <Panel className="space-y-8">
      <Figure src={asset("monedas/04_etapas_pipeline.jpg")} alt="Etapas del pipeline, de la foto original a las 12 monedas detectadas" caption="Todas las etapas, de la foto original a los contornos finales. Clic para ampliar." />
      <div>
        <p className="label mb-3 text-fg/70">{t("Área medida por moneda (px²)")}</p>
        <ul className="space-y-1.5">
          {AREAS.map((a, i) => (
            <li key={i} className="flex items-center gap-3 text-[15.5px] text-fg/70">
              <span className="w-6 text-right">{i + 1}</span>
              <span className="h-3 rounded-sm bg-lagoon-400" style={{ width: `${(a / max) * 75}%` }} />
              {a.toLocaleString(lang === "es" ? "es-AR" : lang === "pt" ? "pt-BR" : "en-US")}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Figure src={asset("monedas/00_original.jpeg")} alt="Foto original de 12 monedas sobre paño rojo" caption="Imagen original" />
        <Figure src={asset("monedas/01_histograma_global.png")} alt="Histograma bimodal de la imagen" caption="Histograma bimodal usado en el diagnóstico" />
      </div>
      <Note>Área antes de la rectificación del objeto 11, según la tabla de resultados de Fiji.</Note>
    </Panel>
  );
}
