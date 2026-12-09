import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useT } from "../../lib/i18n";

/**
 * Diagrama en capas, 100% HTML + un SVG de flechas encima.
 *
 * - Escritorio (>= 1024px): una columna por capa, flechas curvas entre tarjetas
 *   (calculadas midiendo el DOM) con un numero en cada flecha.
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

const GAP = 72; // ancho (px) del canal entre columnas, donde viajan las flechas

function useIsDesktop() {
  const query = "(min-width: 1024px)";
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
      className="relative z-10 rounded-md border border-line bg-raised pl-5 pr-4 py-4"
      style={{ borderLeft: `5px solid ${k.color}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-base font-semibold leading-snug text-fg">{t(node.title)}</h4>
        {node.port && (
          <span className="shrink-0 rounded-[3px] border border-line px-2 py-0.5 font-mono text-xs text-ember-300">:{node.port}</span>
        )}
      </div>
      {node.sub && <p className="mt-1 text-[13px] leading-snug text-fg/60">{t(node.sub)}</p>}
      {node.items && (
        <ul className="mt-3 space-y-1.5">
          {node.items.map((it) => (
            <li key={it.name} className="flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5 text-[13px] leading-snug text-fg/90">
              <span className="min-w-0 break-words">{t(it.name)}</span>
              <span className="shrink-0 rounded bg-fg/5 px-1.5 py-px font-mono text-[11px] text-fg/60">{t(it.type)}</span>
            </li>
          ))}
        </ul>
      )}
      <span className="sr-only">{t("Tipo: {tipo}. Posición {n}.", { tipo: t(k.label), n: index + 1 })}</span>
    </div>
  );
}

function bezierPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

export default function LayeredDiagram({ layers, edges, caption }) {
  const t = useT();
  const desktop = useIsDesktop();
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

    // Reparto vertical de los puntos de salida/entrada para que las flechas
    // de un mismo nodo no salgan todas del mismo punto.
    const out = {}, inn = {};
    edges.forEach((e, i) => {
      const la = nodeIndex.get(e.from)?.layer, lb = nodeIndex.get(e.to)?.layer;
      const sideA = la <= lb ? "r" : "l";
      const sideB = la < lb ? "l" : la === lb ? "r" : "r";
      (out[`${e.from}:${sideA}`] ??= []).push(i);
      (inn[`${e.to}:${sideB}`] ??= []).push(i);
    });
    const spread = (list, idx, r) => {
      const n = list.length, pos = list.indexOf(idx);
      if (n === 1) return (r.t + r.b) / 2;
      const pad = Math.min(26, (r.b - r.t) * 0.22);
      return r.t + pad + ((r.b - r.t - 2 * pad) * pos) / (n - 1);
    };

    const paths = edges.map((e, i) => {
      const a = rect[e.from], b = rect[e.to];
      const la = nodeIndex.get(e.from)?.layer, lb = nodeIndex.get(e.to)?.layer;
      if (!a || !b) return null;
      let p0, p1, p2, p3, d, badge;
      if (la < lb) {
        p0 = { x: a.r, y: spread(out[`${e.from}:r`], i, a) };
        p3 = { x: b.l, y: spread(inn[`${e.to}:l`], i, b) };
        const dx = Math.max(40, (p3.x - p0.x) / 2);
        p1 = { x: p0.x + dx, y: p0.y }; p2 = { x: p3.x - dx, y: p3.y };
      } else if (la > lb) {
        p0 = { x: a.l, y: spread(out[`${e.from}:l`], i, a) };
        p3 = { x: b.r, y: spread(inn[`${e.to}:r`], i, b) };
        const dx = Math.max(40, (p0.x - p3.x) / 2);
        p1 = { x: p0.x - dx, y: p0.y }; p2 = { x: p3.x + dx, y: p3.y };
      } else {
        // Misma capa: el arco sale por la derecha de ambas tarjetas.
        const bulge = 34;
        p0 = { x: a.r, y: spread(out[`${e.from}:r`], i, a) };
        p3 = { x: b.r, y: spread(inn[`${e.to}:r`], i, b) };
        p1 = { x: Math.max(a.r, b.r) + bulge, y: p0.y }; p2 = { x: Math.max(a.r, b.r) + bulge, y: p3.y };
      }
      d = `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`;
      // El numero se pega al extremo de llegada (justo antes de la punta): cada
      // tarjeta ya reparte sus entradas en alturas distintas, asi que los numeros
      // no se pisan aunque varias flechas converjan en el mismo canal.
      let best = { x: p0.x, y: p0.y }, bestDist = Infinity;
      const targetX = la < lb ? p3.x - 24 : la > lb ? p3.x + 24 : Math.max(a.r, b.r) + 22;
      for (let s = 0; s <= 60; s++) {
        const pt = bezierPoint(p0, p1, p2, p3, s / 60);
        const dist = Math.abs(pt.x - targetX);
        if (dist < bestDist) { bestDist = dist; best = pt; }
      }
      badge = best;
      return { d, badge, dashed: !!e.dashed };
    });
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

  const title = (id) => t(nodeIndex.get(id)?.node.title ?? id);

  return (
    <figure className="w-full">
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label={t("Leyenda")}>
        {kindsUsed.map((k) => (
          <span key={k} className="inline-flex items-center gap-2 text-[13px] text-fg/80">
            <span className="h-3 w-3 rounded-sm" style={{ background: KINDS[k]?.color }} />
            {t(KINDS[k]?.label)}
          </span>
        ))}
      </div>

      <div className="rounded-[10px] border border-line bg-surface p-4 sm:p-6 lg:p-8">
        <div ref={rootRef} className="relative">
          {desktop && geo && (
            <svg className="pointer-events-none absolute left-0 top-0 z-0" width={geo.w} height={geo.h} aria-hidden="true">
              <defs>
                <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                  <path d="M0 1 L10 5 L0 9 z" style={{ fill: "var(--arrow)" }} />
                </marker>
              </defs>
              {geo.paths.map(
                (p, i) =>
                  p && (
                    <g key={i}>
                      <path d={p.d} fill="none" style={{ stroke: "var(--arrow)" }} strokeWidth="1.8" strokeDasharray={p.dashed ? "6 5" : undefined} markerEnd={`url(#${markerId})`} />
                      <circle cx={p.badge.x} cy={p.badge.y} r="11" style={{ fill: "var(--page)", stroke: "var(--lagoon)" }} strokeWidth="1.5" />
                      <text x={p.badge.x} y={p.badge.y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="700" style={{ fill: "var(--fg)" }} fontFamily="var(--font-mono)">
                        {i + 1}
                      </text>
                    </g>
                  ),
              )}
            </svg>
          )}

          <div
            className={desktop ? "relative z-10 grid items-center" : "relative z-10 flex flex-col gap-2"}
            style={desktop ? { gridTemplateColumns: `repeat(${layers.length}, minmax(0, 1fr))`, columnGap: GAP } : undefined}
          >
            {layers.map((layer, li) => (
              <div key={layer.id} className="flex min-w-0 flex-col">
                {layer.label && (
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] font-mono text-lagoon-400">{t(layer.label)}</p>
                )}
                <div className="flex flex-col gap-4">
                  {layer.nodes.map((n, ni) => (
                    <NodeCard key={n.id} node={n} index={ni} />
                  ))}
                </div>
                {!desktop && li < layers.length - 1 && (
                  <div className="my-3 flex flex-col items-center text-fg/45" aria-hidden="true">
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
            <li key={`${e.from}-${e.to}-${i}`} className="flex items-start gap-3 text-[14px] leading-snug text-fg/80">
              <span className="mt-px inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-lagoon-400/70 bg-page font-mono text-[12px] font-bold text-fg">
                {i + 1}
              </span>
              <span>
                <strong className="font-semibold text-fg">{title(e.from)}</strong>
                <span className="mx-1.5 text-fg/45">→</span>
                <strong className="font-semibold text-fg">{title(e.to)}</strong>
                {e.label && <span className="block text-fg/60">{t(e.label)}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
      {caption && <figcaption className="mt-3 text-[13px] leading-relaxed text-fg/45">{t(caption)}</figcaption>}
    </figure>
  );
}
