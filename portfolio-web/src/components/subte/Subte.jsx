import { useState } from "react";
import "./subte.css";
import SectionHeading from "../SectionHeading";
import Mark from "../Mark";
import Mapa from "./Mapa";
import { COLUMNA, lineas, linea } from "./lineas";
import { proyectos, buscar } from "../../data/estaciones.js";
import { demos } from "../../demos";
import { linksFor } from "../../lib/useProjectsConfig";
import { useT } from "../../lib/i18n";
import VistaPrevia from "../VistaPrevia";

// Los enlaces internos usan hash como router: el desplazamiento se hace por código y el foco acompaña.
function irA(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function Externo({ href, className = "", children }) {
  const t = useT();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> {t("(se abre en una pestaña nueva)")}</span>
    </a>
  );
}

function Insignia({ id }) {
  const t = useT();
  const l = linea(id);
  return (
    <span className="sb-insignia" style={{ background: l.color, color: l.texto }}>
      {t(l.corto)}
    </span>
  );
}

function Numero({ p }) {
  const l = linea(p.grupo);
  return (
    <span className="sb-numero" style={{ background: l.color, color: l.texto }} aria-hidden="true">
      {COLUMNA[p.id]}
    </span>
  );
}

function Ficha({ p, config, onVolver }) {
  const t = useT();
  if (!p) return <p className="sb-hint">{t("Elegí una estación en el mapa o en la lista para ver el proyecto completo.")}</p>;
  const { caso } = p;
  const enlaces = linksFor(config, p.id);
  const demoLocal = Boolean(demos[p.id]);
  const conDescartes = caso?.decisiones.some((d) => d.descarte);
  return (
    <div className="sb-ficha-cuerpo">
      <div className="sb-ficha-cab">
        <Numero p={p} />
        <h3 id="ficha-titulo">{t(p.nombre)}</h3>
      </div>
      <p className="sb-lineas">
        <Insignia id={p.grupo} />
        {p.tambien.map((g) => (
          <Insignia key={g} id={g} />
        ))}
        <span className="sb-estado">{p.repo ? t("Código público") : t("Sin código público")}</span>
      </p>
      <p className="sb-ctx">{t(p.contexto)}</p>
      <p>{t(p.problema)}</p>
      {p.resultado && (
        <p>
          <strong>{t("Resultado:")}</strong> <Mark>{t(p.resultado)}</Mark>.
        </p>
      )}
      <h4>{t("Lo que hice")}</h4>
      <ul>
        {p.hice.map((h) => (
          <li key={h}>{t(h)}</li>
        ))}
      </ul>
      {caso && (
        <>
          <h4>{t("Decisiones y alternativas")}</h4>
          <div className="sb-tabla-env">
            <table>
              <caption className="sr-only">{t(conDescartes ? "Decisiones de {nombre}: qué elegí y qué descarté" : "Decisiones de {nombre}", { nombre: t(p.nombre) })}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("Tema")}</th>
                  <th scope="col">{t("Elegí")}</th>
                  {conDescartes && <th scope="col">{t("Descarté, y por qué")}</th>}
                </tr>
              </thead>
              <tbody>
                {caso.decisiones.map((d) => (
                  <tr key={d.tema}>
                    <th scope="row">{t(d.tema)}</th>
                    <td data-etiqueta={t("Elegí")}>
                      <Mark>{t(d.elegi)}</Mark>
                    </td>
                    {d.descarte && <td data-etiqueta={t("Descarté, y por qué")}>
                      <ul>
                        {d.descarte.map((x) => (
                          <li key={x.nombre}>
                            <del className="descartado">
                              <span className="sr-only">{t("Descartado:")} </span>
                              {t(x.nombre)}
                            </del>
                            : {t(x.motivo)}.
                          </li>
                        ))}
                      </ul>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {caso.obstaculo && (
            <p>
              <strong>{t("Lo que salió mal.")}</strong> {t(caso.obstaculo)}
            </p>
          )}
          {caso.limites.length > 0 && (
            <>
              <h4>{t("Límites que reconozco")}</h4>
              <ul>
                {caso.limites.map((l) => (
                  <li key={l}>{t(l)}</li>
                ))}
              </ul>
            </>
          )}
          {caso.dificil && (
            <p>
              <strong>{t("Lo más difícil, en mis palabras.")}</strong> {t(caso.dificil)}
            </p>
          )}
          <p>
            <strong>{t("Prueba:")}</strong> <VistaPrevia href={caso.fuente.url}><Externo href={caso.fuente.url} className="sb-enlace">{t(caso.fuente.texto)}</Externo></VistaPrevia>
          </p>
        </>
      )}
      <h4>{t("Tecnologías")}</h4>
      <ul className="sb-stack">
        {p.stack.map((s) => (
          <li key={s}>{t(s)}</li>
        ))}
      </ul>

      <div className="sb-acciones">
        {enlaces.demo && (
          <VistaPrevia href={enlaces.demo} imagen={`${p.id}-demo`}>
            <Externo href={enlaces.demo} className="sb-btn sb-btn-p">
              {t("Ver demo")} <span aria-hidden="true">↗</span>
            </Externo>
          </VistaPrevia>
        )}
        {!enlaces.demo && demoLocal && (
          <a href={`#/proyecto/${p.id}/demo`} className="sb-btn sb-btn-p">
            {t("Ver demo")} <span aria-hidden="true">↓</span>
          </a>
        )}
        {!enlaces.demo && !demoLocal && <span className="sb-sindemo">{t("Sin demo")}</span>}
        <a href={`#/proyecto/${p.id}`} className="sb-btn">
          {t("Ver proyecto completo")} <span aria-hidden="true">→</span>
        </a>
        {enlaces.repo && (
          <VistaPrevia href={enlaces.repo} imagen={`${p.id}-repo`}>
            <Externo href={enlaces.repo} className="sb-btn">
              {t("Ver el código")} <span aria-hidden="true">↗</span>
            </Externo>
          </VistaPrevia>
        )}
        <button type="button" className="sb-btn sb-btn-texto" onClick={onVolver}>
          {t("Volver a la lista")}
        </button>
      </div>
    </div>
  );
}

export default function Subte({ config }) {
  const t = useT();
  const [sel, setSel] = useState(null);

  const elegir = (id) => {
    setSel(id);
    setTimeout(() => irA("ficha-titulo"), 0);
  };

  return (
    <div className="sb wrap">
      <section id="proyectos" className="py-16 sm:py-24" aria-labelledby="h-proyectos">
        <SectionHeading title="Lo que" accent="construí">
          {t("Cinco líneas, {n} estaciones. Elegí una estación para ver el proyecto.", { n: proyectos.length })}
        </SectionHeading>

        <div id="mapa" className="sb-mapa-sec">
          <h2 className="sb-h2">{t("Mapa de proyectos")}</h2>
          <p className="sb-intro">{t("Un proyecto que toca dos áreas es una combinación: aparece en las dos líneas.")}</p>
          <ul className="sb-leyenda" aria-label={t("Referencias del mapa")}>
            {lineas.map((l) => (
              <li key={l.id}>
                <span className="sb-muestra" data-patron={l.patron} style={{ "--c": l.color }} aria-hidden="true" />
                {t(l.nombre)}
              </li>
            ))}
            <li>
              <span className="sb-cerrada-marca" aria-hidden="true" />
              {t("Sin código público")}
            </li>
          </ul>
          <Mapa seleccion={sel} onElegir={elegir} />
        </div>

        <div className="sb-ficha" role="region" aria-label={t("Ficha de la estación")}>
          <div aria-live="polite">
            <Ficha p={sel ? buscar(sel) : null} config={config} onVolver={() => irA(`est-${sel}`)} />
          </div>
        </div>

        <div className="sb-lista" aria-labelledby="h-lista">
          <h2 id="h-lista" className="sb-h2">
            {t("Líneas y estaciones")}
          </h2>
          <div className="sb-columnas">
            {lineas.map((l) => {
              const estaciones = proyectos.filter((p) => p.grupo === l.id).sort((a, b) => COLUMNA[a.id] - COLUMNA[b.id]);
              return (
                <div key={l.id} className="sb-linea" data-patron={l.patron} style={{ "--c": l.color }}>
                  <h3>
                    <span className="sb-insignia" style={{ background: l.color, color: l.texto }}>
                      {t(l.nombre)}
                    </span>
                  </h3>
                  <ul>
                    {estaciones.map((p) => {
                      return (
                        <li key={p.id}>
                          <button
                            id={`est-${p.id}`}
                            type="button"
                            className={"sb-est-btn" + (p.repo ? "" : " sb-cerrada-btn")}
                            aria-pressed={sel === p.id}
                            onClick={() => elegir(p.id)}
                          >
                            <Numero p={p} />
                            <span className="sb-est-texto">
                              <span className="sb-est-nombre">{t(p.corto)}</span>
                              <span className="sb-est-resumen">{t(p.resumen)}</span>
                              {p.tambien.length > 0 && (
                                <span className="sb-est-comb">{t("Combina con {lista}", { lista: p.tambien.map((g) => t(linea(g).corto)).join(` ${t("y")} `) })}</span>
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
