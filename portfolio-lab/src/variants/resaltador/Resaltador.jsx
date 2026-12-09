import { useEffect, useMemo, useRef, useState } from "react";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./resaltador.css";
import { perfil, tecnologias, areasTecnologia } from "../../content/profile.js";
import { grupos, proyectos, porGrupo, buscar } from "../../content/proyectos.js";
import { fijarParametro, irA } from "../../lib/route.js";

const NIVELES = [
  { id: "30", etiqueta: "30 segundos" },
  { id: "3", etiqueta: "3 minutos" },
  { id: "full", etiqueta: "A fondo" },
];
const nivelInicial = (params) => (NIVELES.some((n) => n.id === params.get("t")) ? params.get("t") : "30");

const NUCLEO = "Java, Spring Boot, Python, FastAPI, React, Docker, GitLab CI/CD, LLM";

function Externo({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  );
}

function Interno({ id, children }) {
  return (
    <a
      href="#/a"
      onClick={(e) => {
        e.preventDefault();
        irA(id);
      }}
    >
      {children}
    </a>
  );
}

// Lo descartado va tachado, con el motivo al lado. El texto oculto avisa a lectores de pantalla.
function Descartes({ lista }) {
  return (
    <ul className="rs-descartes">
      {lista.map((d) => (
        <li key={d.nombre}>
          <del>
            <span className="sr-only">Descartado: </span>
            {d.nombre}
          </del>
          <span className="rs-motivo">, {d.motivo}.</span>
        </li>
      ))}
    </ul>
  );
}

function CasoCompleto({ p }) {
  const { caso } = p;
  return (
    <div className="rs-caso" data-min="full">
      <h5>Decisiones y alternativas</h5>
      <ol className="rs-decisiones">
        {caso.decisiones.map((d) => (
          <li key={d.tema}>
            <p>
              <span className="rs-tema">{d.tema}:</span> <mark>{d.elegi}</mark>
            </p>
            <Descartes lista={d.descarte} />
          </li>
        ))}
      </ol>
      {caso.obstaculo && (
        <>
          <h5>Lo que salió mal</h5>
          <p>{caso.obstaculo}</p>
        </>
      )}
      {caso.limites.length > 0 && (
        <>
          <h5>Límites que reconozco</h5>
          <ul>
            {caso.limites.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </>
      )}
      {caso.dificil && (
        <>
          <h5>Lo más difícil, en mis palabras</h5>
          <p>{caso.dificil}</p>
        </>
      )}
    </div>
  );
}

function Proyecto({ p }) {
  const otros = p.tambien.map((g) => grupos.find((x) => x.id === g)?.corto).filter(Boolean);
  return (
    <article className={"rs-proy" + (p.destacado ? " rs-destacado" : "")} id={`p-${p.id}`}>
      <div className="rs-proy-cuerpo">
        <h4>
          {p.nombre}
          {p.destacado && <span className="rs-sello"> caso completo</span>}
        </h4>
        <p className="rs-resumen">
          {p.resumen}
          {p.resultado && (
            <>
              {" "}
              <mark>{p.resultado}</mark>.
            </>
          )}
        </p>

        <div className="rs-detalle" data-min="3">
          <p className="rs-contexto">{p.contexto}</p>
          <p>{p.problema}</p>
          <p>
            <strong>Mi parte.</strong> {p.rol}
          </p>
          <ul className="rs-stack" aria-label={`Tecnologías de ${p.corto}`}>
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {otros.length > 0 && <p className="rs-tambien">También cuenta como: {otros.join(", ")}.</p>}
          <p className="rs-enlaces">
            {p.repo ? <Externo href={p.repo}>Ver el código</Externo> : <span>Sin repositorio público</span>}
            {p.sinDemoPublica && <span> · sin demo pública a propósito</span>}
          </p>
        </div>

        <div data-min="full">
          <h5>Lo que hice</h5>
          <ul>
            {p.hice.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        {p.caso && <CasoCompleto p={p} />}
      </div>

      {p.caso && (
        <aside className="rs-nota" data-min="3" aria-label={`Prueba de ${p.corto}`}>
          <p>
            <strong>Prueba.</strong> <Externo href={p.caso.fuente.url}>{p.caso.fuente.texto}</Externo>
          </p>
        </aside>
      )}
    </article>
  );
}

function Tecnologias() {
  const conProyecto = tecnologias.filter((t) => t.proyectos.length > 0);
  const sinProyecto = tecnologias.filter((t) => t.proyectos.length === 0);
  return (
    <section className="rs-seccion" aria-labelledby="h-tec" data-min="3">
      <h2 id="h-tec">Con qué trabajo</h2>
      <p className="rs-intro">
        <span data-min="full">Cada tecnología lleva a los proyectos donde la usé. </span>
        Lo que no tiene proyecto detrás figura aparte, sin disimular.
      </p>
      {areasTecnologia.map((area) => {
        const lista = conProyecto.filter((t) => t.area === area);
        if (!lista.length) return null;
        return (
          <div key={area} className="rs-area">
            <h3>{area}</h3>
            <ul className="rs-tecs">
              {lista.map((t) => (
                <li key={t.nombre}>
                  <strong>{t.nombre}</strong>
                  <span className="rs-tec-p" data-min="full">
                    {t.proyectos.map((id, i) => (
                      <span key={id}>
                        {i > 0 && ", "}
                        <Interno id={`p-${id}`}>{buscar(id).corto}</Interno>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <div className="rs-area">
        <h3>También trabajé con</h3>
        <p>
          {sinProyecto.map((t) => t.nombre).join(", ")}. Figuran en mi CV; todavía no tienen un proyecto público acá.
        </p>
      </div>
    </section>
  );
}

export default function Resaltador({ params }) {
  const [nivel, setNivel] = useState(() => nivelInicial(params));
  const raiz = useRef(null);

  useEffect(() => setNivel(nivelInicial(params)), [params]);

  const elegir = (id) => {
    setNivel(id);
    fijarParametro("t", id === "30" ? null : id);
  };

  // El resaltador "pasa" por cada marca la primera vez que entra en pantalla.
  useEffect(() => {
    const el = raiz.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    el.classList.add("rs-anima");
    const obs = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("rs-visto");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.6 },
    );
    const marcas = el.querySelectorAll("mark");
    marcas.forEach((m) => obs.observe(m));
    return () => {
      obs.disconnect();
      el.classList.remove("rs-anima");
    };
  }, [nivel]);

  const destacados = useMemo(() => proyectos.filter((p) => p.destacado), []);

  return (
    <div className="rs" data-nivel={nivel} ref={raiz}>
      <div className="rs-barra">
        <p className="rs-barra-nombre">{perfil.corto}</p>
        <fieldset className="rs-control">
          <legend className="sr-only">Cuánto detalle querés ver</legend>
          {NIVELES.map((n) => (
            <label key={n.id}>
              <input type="radio" name="nivel" value={n.id} checked={nivel === n.id} onChange={() => elegir(n.id)} />
              <span>{n.etiqueta}</span>
            </label>
          ))}
        </fieldset>
        <a className="rs-barra-cv" href={perfil.cv} download>
          Descargar CV
        </a>
      </div>

      <main className="rs-pagina">
        <header className="rs-hero">
          <h1>{perfil.nombre}</h1>
          <p className="rs-titular">{perfil.titular}</p>
          <p className="rs-areas">IA aplicada, DevSecOps y ciberseguridad</p>
          <p className="rs-lugar">
            {perfil.ubicacion}. {perfil.disponibilidad}.
          </p>
          <p className="rs-lead">
            Construyo <mark>APIs y microservicios</mark> con Java/Spring Boot y Python/FastAPI, interfaces en React,
            aplicaciones con <mark>LLM y visión artificial</mark>, y despliegues con Docker y CI/CD.
          </p>
          <p className="rs-nucleo">
            <strong>Stack principal:</strong> {NUCLEO}.
          </p>
          <p className="rs-ctas">
            <a
              className="rs-btn rs-btn-p"
              href="#/a"
              onClick={(e) => {
                e.preventDefault();
                irA("proyectos");
              }}
            >
              Ver los {proyectos.length} proyectos
            </a>
            <a className="rs-btn" href={`mailto:${perfil.contacto.email}`}>
              Escribirme
            </a>
            <a className="rs-btn" href={perfil.cv} download>
              Descargar CV
            </a>
          </p>
        </header>

        <section className="rs-seccion" aria-labelledby="h-proy" id="proyectos">
          <h2 id="h-proy">Proyectos, por área</h2>
          <p className="rs-intro">
            <span data-solo="30">
              Una línea por proyecto. Lo resaltado es lo importante; {destacados.length} tienen caso completo.
            </span>
            <span data-solo="3">Problema, mi parte y tecnologías de cada uno. «A fondo» suma qué hice y qué descarté.</span>
            <span data-solo="full">
              Todo lo que hice, y en los {destacados.length} casos completos las decisiones: lo resaltado es lo que elegí, lo
              tachado es lo que descarté y por qué.
            </span>
          </p>
          {grupos.map((g) => (
            <div key={g.id} className="rs-grupo">
              <h3>{g.nombre}</h3>
              {porGrupo(g.id).map((p) => (
                <Proyecto key={p.id} p={p} />
              ))}
            </div>
          ))}
        </section>

        <Tecnologias />

        <section className="rs-seccion" aria-labelledby="h-form">
          <h2 id="h-form">Formación</h2>
          <ul className="rs-form">
            {perfil.formacion.map((f) => (
              <li key={f.titulo}>
                <strong>{f.titulo}</strong>, {f.lugar} ({f.periodo}). {f.nota && <mark>{f.nota}.</mark>}
              </li>
            ))}
          </ul>
          <div data-min="3">
            <h3>{perfil.investigacion.puesto}</h3>
            <p className="rs-contexto">
              {perfil.investigacion.lugar}, desde diciembre de 2025
            </p>
            <ul>
              {perfil.investigacion.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            <p>{perfil.idiomas}.</p>
          </div>
        </section>

        <section className="rs-seccion rs-contacto" aria-labelledby="h-cont">
          <h2 id="h-cont">Contacto</h2>
          <ul>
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
