import { useDeferredValue, useMemo, useState } from "react";
import "@fontsource-variable/overpass/wght.css";
import "./subte.css";
import { perfil, tecnologias, areasTecnologia } from "../../content/profile.js";
import { proyectos, buscar } from "../../content/proyectos.js";
import { coincidencias, recorrido } from "../../lib/match.js";
import { irA } from "../../lib/route.js";
import Mapa from "./Mapa.jsx";
import { COLUMNA, lineas, linea } from "./lineas.js";

const EJEMPLO =
  "Buscamos Desarrollador/a Backend con experiencia en Java y Spring Boot, APIs REST y microservicios. " +
  "Se valoran Docker, CI/CD, seguridad (OAuth2, JWT), Kubernetes y AWS.";

function Externo({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  );
}

function Insignia({ id }) {
  const l = linea(id);
  return (
    <span className="sb-insignia" style={{ background: l.color, color: l.texto }} data-patron={l.patron}>
      {l.corto}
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

function Ficha({ p, aciertos, onVolver }) {
  if (!p)
    return (
      <p className="sb-hint">
        Elegí una estación en el mapa o en la lista para ver el proyecto completo.
      </p>
    );
  const { caso } = p;
  return (
    <div className="sb-ficha-cuerpo">
      <div className="sb-ficha-cab">
        <Numero p={p} />
        <h3 id="ficha-titulo">{p.nombre}</h3>
      </div>
      <p className="sb-lineas">
        <Insignia id={p.grupo} />
        {p.tambien.map((g) => (
          <Insignia key={g} id={g} />
        ))}
        <span className="sb-estado">{p.repo ? "Código público" : "Sin código público"}</span>
      </p>
      {aciertos?.length > 0 && (
        <p className="sb-coincide">
          <strong>Coincide con tu búsqueda:</strong> {aciertos.join(", ")}.
        </p>
      )}
      <p className="sb-ctx">{p.contexto}</p>
      <p>{p.problema}</p>
      <p>
        <strong>Mi parte.</strong> {p.rol}
      </p>
      {p.resultado && (
        <p>
          <strong>Resultado:</strong> {p.resultado}.
        </p>
      )}
      <h4>Lo que hice</h4>
      <ul>
        {p.hice.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {caso && (
        <>
          <h4>Decisiones y alternativas</h4>
          <div className="sb-tabla-env">
            <table>
              <caption className="sr-only">Decisiones de {p.nombre}: qué elegí y qué descarté</caption>
              <thead>
                <tr>
                  <th scope="col">Tema</th>
                  <th scope="col">Elegí</th>
                  <th scope="col">Descarté, y por qué</th>
                </tr>
              </thead>
              <tbody>
                {caso.decisiones.map((d) => (
                  <tr key={d.tema}>
                    <th scope="row">{d.tema}</th>
                    <td data-etiqueta="Elegí">{d.elegi}</td>
                    <td data-etiqueta="Descarté, y por qué">
                      <ul>
                        {d.descarte.map((x) => (
                          <li key={x.nombre}>
                            <del>
                              <span className="sr-only">Descartado: </span>
                              {x.nombre}
                            </del>
                            : {x.motivo}.
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {caso.obstaculo && (
            <p>
              <strong>Lo que salió mal.</strong> {caso.obstaculo}
            </p>
          )}
          {caso.limites.length > 0 && (
            <>
              <h4>Límites que reconozco</h4>
              <ul>
                {caso.limites.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </>
          )}
          {caso.dificil && (
            <p>
              <strong>Lo más difícil, en mis palabras.</strong> {caso.dificil}
            </p>
          )}
          <p>
            <strong>Prueba:</strong> <Externo href={caso.fuente.url}>{caso.fuente.texto}</Externo>
          </p>
        </>
      )}
      <h4>Tecnologías</h4>
      <ul className="sb-stack">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="sb-acciones">
        {p.repo && (
          <Externo href={p.repo}>Ver el código</Externo>
        )}
        {p.sinDemoPublica && <span>Sin demo pública a propósito.</span>}
        <button type="button" onClick={onVolver}>
          Volver a la lista
        </button>
      </p>
    </div>
  );
}

export default function Subte() {
  const [texto, setTexto] = useState("");
  const [sel, setSel] = useState(null);
  const diferido = useDeferredValue(texto);

  const halladas = useMemo(() => coincidencias(diferido, tecnologias), [diferido]);
  const ruta = useMemo(() => recorrido(halladas, proyectos), [halladas]);
  const iluminadas = useMemo(() => new Set(ruta.estaciones.map((e) => e.id)), [ruta]);
  const aciertosDe = (id) => ruta.estaciones.find((e) => e.id === id)?.aciertos ?? [];
  const hayTexto = diferido.trim().length > 0;

  const elegir = (id) => {
    setSel(id);
    // Espera al render para que la ficha ya tenga el contenido nuevo.
    setTimeout(() => irA("ficha-titulo"), 0);
  };
  const usarTec = (nombre) => {
    setTexto(nombre);
    irA("mapa");
  };

  const sel_p = sel ? buscar(sel) : null;

  return (
    <div className="sb">
      <header className="sb-cab">
        <div className="sb-franja" aria-hidden="true">
          {lineas.map((l) => (
            <span key={l.id} style={{ background: l.color }} />
          ))}
        </div>
        <div className="sb-cab-cuerpo">
          <h1>{perfil.nombre}</h1>
          <p className="sb-titular">{perfil.titular}</p>
          <p className="sb-areas">IA aplicada, DevSecOps y ciberseguridad</p>
          <p className="sb-lugar">
            {perfil.ubicacion}. {perfil.disponibilidad}.
          </p>
          <p className="sb-ctas">
            <a
              className="sb-btn sb-btn-p"
              href="#/b"
              onClick={(e) => {
                e.preventDefault();
                irA("mapa");
              }}
            >
              Ver el mapa de proyectos
            </a>
            <a className="sb-btn" href={`mailto:${perfil.contacto.email}`}>
              Escribirme
            </a>
            <a className="sb-btn" href={perfil.cv} download>
              Descargar CV
            </a>
          </p>
        </div>
      </header>

      <main className="sb-pagina">
        <section className="sb-busca" aria-labelledby="h-busca">
          <h2 id="h-busca">¿Qué busca tu equipo?</h2>
          <p className="sb-intro">
            Pegá el aviso o sus requisitos y el mapa ilumina los proyectos que lo cubren. El texto se procesa en tu
            navegador: no se envía ni se guarda. Solo muestro coincidencias; lo que el aviso pida y no figure en mi lista no
            se evalúa.
          </p>
          <label htmlFor="busqueda" className="sb-etiqueta">
            Texto de la búsqueda laboral
          </label>
          <textarea
            id="busqueda"
            rows={5}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Por ejemplo: Desarrollador Backend con Java, Spring Boot y Docker…"
          />
          <p className="sb-botones">
            <button type="button" onClick={() => setTexto(EJEMPLO)}>
              Probar con un ejemplo
            </button>
            {texto && (
              <button type="button" onClick={() => setTexto("")}>
                Borrar texto
              </button>
            )}
          </p>
          <div className="sb-resultado" role="status" aria-live="polite">
            {!hayTexto && <p>Todavía no pegaste nada.</p>}
            {hayTexto && halladas.length === 0 && (
              <p>
                No encontré tecnologías de mi lista en ese texto. Probá pegando solo el apartado de requisitos.
              </p>
            )}
            {halladas.length > 0 && (
              <>
                <p>
                  <strong>
                    {ruta.estaciones.length} {ruta.estaciones.length === 1 ? "estación cubre" : "estaciones cubren"}
                  </strong>{" "}
                  {ruta.cubiertas.length} de los {halladas.length} requisitos que encontré: {ruta.cubiertas.join(", ") || "ninguno"}.
                </p>
                {ruta.sinProyecto.length > 0 && (
                  <p>
                    En mi CV, pero sin un proyecto público que lo respalde: {ruta.sinProyecto.join(", ")}.
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        <section className="sb-mapa-sec" aria-labelledby="h-mapa" id="mapa" tabIndex={-1}>
          <h2 id="h-mapa">Mapa de proyectos</h2>
          <p className="sb-intro">
            Cinco líneas, {proyectos.length} estaciones. Un proyecto que toca dos áreas es una combinación: aparece en
            las dos líneas.
          </p>
          <ul className="sb-leyenda" aria-label="Referencias del mapa">
            {lineas.map((l) => (
              <li key={l.id}>
                <span className="sb-muestra" data-patron={l.patron} style={{ "--c": l.color }} aria-hidden="true" />
                {l.nombre}
              </li>
            ))}
            <li>
              <span className="sb-cerrada-marca" aria-hidden="true" />
              Sin código público
            </li>
          </ul>
          <Mapa iluminadas={iluminadas} seleccion={sel} onElegir={elegir} />
        </section>

        <section className="sb-ficha" aria-labelledby={sel ? "ficha-titulo" : "h-ficha"}>
          <h2 id="h-ficha" className="sr-only">
            Ficha de la estación
          </h2>
          <div aria-live="polite">
            <Ficha p={sel_p} aciertos={sel ? aciertosDe(sel) : []} onVolver={() => irA(`est-${sel}`)} />
          </div>
        </section>

        <section className="sb-lista" aria-labelledby="h-lista">
          <h2 id="h-lista">Líneas y estaciones</h2>
          <div className="sb-columnas">
            {lineas.map((l) => {
              const estaciones = proyectos
                .filter((p) => p.grupo === l.id)
                .sort((a, b) => COLUMNA[a.id] - COLUMNA[b.id]);
              return (
                <div key={l.id} className="sb-linea" data-patron={l.patron} style={{ "--c": l.color }}>
                  <h3>
                    <span className="sb-insignia" style={{ background: l.color, color: l.texto }}>
                      {l.nombre}
                    </span>
                  </h3>
                  <ul>
                    {estaciones.map((p) => {
                      const ac = aciertosDe(p.id);
                      return (
                        <li key={p.id} className={ac.length ? "sb-lit" : ""}>
                          <button
                            id={`est-${p.id}`}
                            type="button"
                            className={"sb-est-btn" + (p.repo ? "" : " sb-cerrada-btn")}
                            aria-pressed={sel === p.id}
                            onClick={() => elegir(p.id)}
                          >
                            <Numero p={p} />
                            <span className="sb-est-texto">
                              <span className="sb-est-nombre">{p.corto}</span>
                              <span className="sb-est-resumen">{p.resumen}</span>
                              {p.tambien.length > 0 && (
                                <span className="sb-est-comb">
                                  Combina con {p.tambien.map((g) => linea(g).corto).join(" y ")}
                                </span>
                              )}
                              {ac.length > 0 && <span className="sb-est-cubre">Cubre: {ac.join(", ")}</span>}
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
        </section>

        <section className="sb-tecs" aria-labelledby="h-tec">
          <h2 id="h-tec">Tecnologías</h2>
          <p className="sb-intro">
            Tocá una y el mapa muestra dónde la usé. Las que no tienen proyecto detrás figuran en mi CV y las dejo a la
            vista igual.
          </p>
          {areasTecnologia.map((area) => (
            <div key={area} className="sb-area">
              <h3>{area}</h3>
              <ul>
                {tecnologias
                  .filter((t) => t.area === area)
                  .map((t) => (
                    <li key={t.nombre}>
                      <button type="button" onClick={() => usarTec(t.nombre)} className={t.proyectos.length ? "" : "sb-sin"}>
                        {t.nombre}
                        <span className="sb-cuenta">
                          {t.proyectos.length ? ` ${t.proyectos.length}` : " sin proyecto"}
                          <span className="sr-only">{t.proyectos.length === 1 ? " proyecto" : t.proyectos.length ? " proyectos" : ""}</span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="sb-sec" aria-labelledby="h-form">
          <h2 id="h-form">Formación e investigación</h2>
          <ul className="sb-form">
            {perfil.formacion.map((f) => (
              <li key={f.titulo}>
                <strong>{f.titulo}</strong>, {f.lugar} ({f.periodo}). {f.nota}
                {f.nota ? "." : ""}
              </li>
            ))}
          </ul>
          <h3>{perfil.investigacion.puesto}</h3>
          <p className="sb-ctx">{perfil.investigacion.lugar}, desde diciembre de 2025</p>
          <ul>
            {perfil.investigacion.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <p>{perfil.idiomas}.</p>
        </section>

        <section className="sb-sec" aria-labelledby="h-cont">
          <h2 id="h-cont">Contacto</h2>
          <ul className="sb-contacto">
            <li>
              <a href={`mailto:${perfil.contacto.email}`}>{perfil.contacto.email}</a>
            </li>
            <li>
              <Externo href={perfil.contacto.github}>{perfil.contacto.githubTxt}</Externo>
            </li>
            <li>
              <Externo href={perfil.contacto.linkedin}>{perfil.contacto.linkedinTxt}</Externo>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
