import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useT } from "../../lib/i18n";
import { espacioCarriles, rutear } from "./route";

/**
 * Diagrama en capas, 100% HTML + un SVG de flechas encima.
 *
 * - Escritorio (>= 1024px): una columna por capa, flechas en ángulo recto entre
 *   tarjetas (calculadas midiendo el DOM, ver route.js) con un numero en cada flecha.
 * - Celular / tablet: las capas se apilan, de arriba hacia abajo, sin escalar
 *   nada: el texto mantiene su tamaño real.
 * - En ambos casos debajo va la lista numerada de conexiones, que es la que
 *   dice exactamente "A -> B: que viaja", asi que el diagrama se entiende
 *   aunque las flechas no se dibujen.
 *
 * Datos (siempre salen del codigo real del proyecto, ver src/projects/*):
 *   layers: [{ id, label?, nodes: [{ id, title, sub?, kind, port?, items?: [{name,type}] }] }]
 *   edges:  [{ from, to, label, dashed? }]
 */

export const KINDS = {
  client: { label: "Cliente", color: "var(--k-client)" },
  service: { label: "Servicio / código", color: "var(--k-service)" },
  data: { label: "Datos", color: "var(--k-data)" },
  external: { label: "Externo", color: "var(--k-external)" },
  security: { label: "Identidad / seguridad", color: "var(--k-security)" },
  ai: { label: "IA / LLM", color: "var(--k-ai)" },
  trigger: { label: "Disparador", color: "var(--k-trigger)" },
  action: { label: "Acción / salida", color: "var(--k-action)" },
  risk: { label: "Vulnerable a propósito", color: "var(--k-risk)" },
  infra: { label: "Infraestructura", color: "var(--k-infra)" },
};

// ancho (px) del canal entre columnas, donde viajan las flechas: más angosto si hay muchas columnas
const canalDe = (columnas, amplio) => (columnas > 4 ? (amplio ? 64 : 48) : amplio ? 112 : 64);

function useMedia(query) {
  const [yes, setYes] = useState(() => (typeof window === "undefined" ? true : window.matchMedia(query).matches));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setYes(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return yes;
}

function NodeCard({ node, index }) {
  const t = useT();
  const k = KINDS[node.kind] ?? KINDS.service;
  return (
    <div
      data-node-id={node.id}
      className="relative z-10 rounded-lg border border-line bg-raised py-5 pl-5 pr-4 lg:py-4 lg:pl-3 lg:pr-2.5 xl:py-6 xl:pl-6 xl:pr-5"
      style={{ borderLeft: `5px solid ${k.color}` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <h4 className="min-w-0 text-lg font-semibold leading-snug text-fg [overflow-wrap:anywhere] lg:text-base xl:text-xl">{t(node.title)}</h4>
        {node.port && (
          <span className="shrink-0 rounded-[3px] border border-line px-2 py-0.5 font-mono text-sm text-ember-300">:{node.port}</span>
        )}
      </div>
      {node.sub && <p className="mt-2 text-[15px] leading-normal text-fg/75 [overflow-wrap:anywhere] lg:text-sm xl:text-base">{t(node.sub)}</p>}
      {node.items && (
        <ul className="mt-3 space-y-1.5">
          {node.items.map((it) => (
            <li key={it.name} className="flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5 text-[15px] leading-snug text-fg/90">
              <span className="min-w-0 break-words">{t(it.name)}</span>
              <span className="rounded bg-fg/5 px-1.5 py-px font-mono text-[13px] text-fg/70 [overflow-wrap:anywhere]">{t(it.type)}</span>
            </li>
          ))}
        </ul>
      )}
      <span className="sr-only">{t("Tipo: {tipo}. Posición {n}.", { tipo: t(k.label), n: index + 1 })}</span>
    </div>
  );
}

export default function LayeredDiagram({ layers, edges }) {
  const t = useT();
  const desktop = useMedia("(min-width: 1024px)");
  const amplio = useMedia("(min-width: 1280px)");
  const rootRef = useRef(null);
  const markerId = useId().replace(/:/g, "");
  const [geo, setGeo] = useState(null);

  const nodeIndex = useMemo(() => {
    const m = new Map();
    layers.forEach((l, li) => l.nodes.forEach((n) => m.set(n.id, { node: n, layer: li })));
    return m;
  }, [layers]);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root || !desktop) return setGeo(null);
    const base = root.getBoundingClientRect();
    const rect = {};
    root.querySelectorAll("[data-node-id]").forEach((el) => {
      const r = el.getBoundingClientRect();
      rect[el.dataset.nodeId] = { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top };
    });

    const paths = rutear(rect, edges, (id) => nodeIndex.get(id)?.layer);
    setGeo({ w: base.width, h: base.height, paths });
  }, [desktop, edges, nodeIndex]);

  useLayoutEffect(() => {
    measure();
  }, [measure, layers]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    document.fonts?.ready?.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  const kindsUsed = useMemo(() => {
    const s = new Set();
    layers.forEach((l) => l.nodes.forEach((n) => s.add(n.kind)));
    return [...s];
  }, [layers]);

  const carriles = desktop ? espacioCarriles(edges, (id) => nodeIndex.get(id)?.layer) : 0;

  const title = (id) => t(nodeIndex.get(id)?.node.title ?? id);

  return (
    <figure className="ancho w-full">
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label={t("Leyenda")}>
        {kindsUsed.map((k) => (
          <span key={k} className="inline-flex items-center gap-2 text-base text-fg/80">
            <span className="h-3 w-3 rounded-sm" style={{ background: KINDS[k]?.color }} />
            {t(KINDS[k]?.label)}
          </span>
        ))}
      </div>

      <div className="rounded-[14px] border border-line bg-surface p-4 sm:p-6 lg:px-5 lg:py-12 xl:px-8">
        <div ref={rootRef} className="relative" style={{ paddingBottom: carriles }}>
          {desktop && geo && (
            <svg className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible" width={geo.w} height={geo.h} aria-hidden="true">
              <defs>
                <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
                  <path d="M0 1 L10 5 L0 9 z" style={{ fill: "var(--arrow)" }} />
                </marker>
              </defs>
              {geo.paths.map(
                (p, i) =>
                  p && (
                    <g key={i}>
                      <path d={p.d} fill="none" style={{ stroke: "var(--arrow)" }} strokeWidth="2.2" strokeDasharray={p.dashed ? "6 5" : undefined} markerEnd={`url(#${markerId})`} />
                      <circle cx={p.badge.x} cy={p.badge.y} r="14" style={{ fill: "var(--page)", stroke: "var(--lagoon)" }} strokeWidth="1.5" />
                      <text x={p.badge.x} y={p.badge.y + 5.5} textAnchor="middle" fontSize="15" fontWeight="700" style={{ fill: "var(--fg)" }} fontFamily="var(--font-mono)">
                        {i + 1}
                      </text>
                    </g>
                  ),
              )}
            </svg>
          )}

          <div
            className={desktop ? "relative z-10 grid items-stretch" : "relative z-10 flex flex-col gap-2"}
            style={desktop ? { gridTemplateColumns: `repeat(${layers.length}, minmax(0, 1fr))`, columnGap: canalDe(layers.length, amplio) } : undefined}
          >
            {layers.map((layer, li) => (
              <div key={layer.id} className="flex min-w-0 flex-col">
                {layer.label && (
                  <p className="mb-4 text-sm font-bold uppercase tracking-[0.16em] font-mono text-lagoon-400 [overflow-wrap:anywhere] lg:text-[11px] lg:tracking-[0.04em] xl:text-sm xl:tracking-[0.16em]">{t(layer.label)}</p>
                )}
                <div className={`flex flex-col gap-10 ${desktop ? "flex-1 justify-center" : ""}`}>
                  {layer.nodes.map((n, ni) => (
                    <NodeCard key={n.id} node={n} index={ni} />
                  ))}
                </div>
                {!desktop && li < layers.length - 1 && (
                  <div className="my-3 flex flex-col items-center text-fg/70" aria-hidden="true">
                    <span className="h-5 w-px bg-fg/30" />
                    <span className="-mt-1 text-lg leading-none">▾</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <ol className="mt-8 grid gap-x-8 gap-y-3 border-t border-line pt-6 sm:grid-cols-2" aria-label={t("Conexiones")}>
          {edges.map((e, i) => (
            <li key={`${e.from}-${e.to}-${i}`} className="flex items-start gap-3 text-[17px] leading-snug text-fg/80">
              <span className="mt-px inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-lagoon-400/70 bg-page font-mono text-[14px] font-bold text-fg">
                {i + 1}
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <strong className="font-semibold text-fg">{title(e.from)}</strong>
                <span className="mx-1.5 text-fg/70">→</span>
                <strong className="font-semibold text-fg">{title(e.to)}</strong>
                {e.label && <span className="block text-fg/70">{t(e.label)}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
