import { useState } from "react";
import { Chip, Figure, Note, Panel, asset } from "./ui";
import { useT } from "../lib/i18n";

// Cifras del README del trabajo.
const FILAS = [
  { id: "nb", n: "TF-IDF · Naive Bayes", acc: 1, f1: 1 },
  { id: "lr", n: "SBERT · Regresión Logística", acc: 1, f1: 1 },
  { id: "base", n: "Línea base (Constant)", acc: 0.7, f1: 0.275 },
];

export default function ToxicidadDemo() {
  const t = useT();
  const [metric, setMetric] = useState("acc");
  return (
    <Panel className="space-y-8">
      <div>
        <div className="flex gap-2">
          <Chip active={metric === "acc"} onClick={() => setMetric("acc")}>Exactitud</Chip>
          <Chip active={metric === "f1"} onClick={() => setMetric("f1")}>Macro F1</Chip>
        </div>
        <ul className="mt-5 space-y-4">
          {FILAS.map((f) => (
            <li key={f.id}>
              <p className="flex justify-between text-[14px] text-fg"><span>{t(f.n)}</span><strong>{f[metric].toFixed(3)}</strong></p>
              <div className="mt-1.5 h-3 rounded-sm bg-raised">
                <div className="h-3 rounded-sm bg-ember-400 transition-[width] duration-700" style={{ width: `${f[metric] * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <Note>La línea base “acierta” el 70 % sin detectar nada tóxico. El 100 % del resto se explica por fuga de datos: solo 188 de los 1.000 textos son distintos.</Note>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Figure src={asset("pln/13_matriz_confusion_sbert_logreg.png")} alt="Matriz de confusión SBERT" caption="Matriz de confusión: SBERT + Regresión Logística" />
        <Figure src={asset("pln/14_matriz_confusion_constant.png")} alt="Matriz de confusión de la línea base" caption="Matriz de confusión: línea base" />
      </div>
      <Figure src={asset("pln/zipf_toxicidad.png")} alt="Gráfico de la ley de Zipf del corpus" caption="Ley de Zipf del corpus" />
    </Panel>
  );
}
