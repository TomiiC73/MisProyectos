import "@fontsource-variable/archivo/wdth.css";
import "./prueba.css";
import { perfil, tecnologias, areasTecnologia } from "../../content/profile.js";
import { grupos, proyectos, porGrupo, buscar } from "../../content/proyectos.js";
import { irA } from "../../lib/route.js";
import Filtro from "./Filtro.jsx";
import Bancos from "./Bancos.jsx";

const BANCO = {
  doctacar: "banco-doctacar",
  "hackerbank-fido2": "banco-fido2",
  pipeline: "banco-pipeline",
  "deteccion-objetos": "banco-escena",
};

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
      href="#/c"
      onClick={(e) => {
        e.preventDefault();
        irA(id);
      }}
    >
      {children}
    </a>
  );
}

function TablaGrupo({ g }) {
  const lista = porGrupo(g.id);
  return (
    <div className="pr-grupo">
      <h3>{g.nombre}</h3>
      <div className="pr-tabla-env">
        <table>
          <caption className="sr-only">Proyectos de {g.nombre}</caption>
          <thead>
            <tr>
              <th scope="col">Proyecto</th>
              <th scope="col">Qué resuelve y mi parte</th>
              <th scope="col">Tecnologías</th>
              <th scope="col">Código</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id} id={`fila-${p.id}`}>
                <th scope="row" data-etiqueta="Proyecto">
                  {p.nombre}
                  <span className="pr-ctx">{p.contexto}</span>
                  {BANCO[p.id] && (
                    <span className="pr-vinculo">
                      <Interno id={BANCO[p.id]}>Probarlo arriba</Interno>
                    </span>
                  )}
                </th>
                <td data-etiqueta="Qué resuelve y mi parte">
                  <p>{p.resumen}{p.resultado ? ` Resultado: ${p.resultado}.` : ""}</p>
                  <p>
                    <strong>Mi parte.</strong> {p.rol}
                  </p>
                </td>
                <td data-etiqueta="Tecnologías" className="pr-stack">
                  {p.stack.join(", ")}
                </td>
                <td data-etiqueta="Código">
                  {p.repo ? <Externo href={p.repo}>Repositorio</Externo> : <span>Sin código público</span>}
                  {p.sinDemoPublica && <span className="pr-ctx">Sin demo pública a propósito</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Prueba() {
  return (
    <div className="pr">
      <header className="pr-cab">
        <div className="pr-cab-cuerpo">
          <h1>{perfil.nombre}</h1>
          <p className="pr-titular">{perfil.titular}</p>
          <p className="pr-areas">IA aplicada, DevSecOps y ciberseguridad</p>
          <p className="pr-lugar">
            {perfil.ubicacion}. {perfil.disponibilidad}.
          </p>
          <p className="pr-ctas">
            <a
              className="pr-btn pr-btn-p"
              href="#/c"
              onClick={(e) => {
                e.preventDefault();
                irA("bancos");
              }}
            >
              Probar mis proyectos
            </a>
            <a className="pr-btn" href={`mailto:${perfil.contacto.email}`}>
              Escribirme
            </a>
            <a className="pr-btn" href={perfil.cv} download>
              Descargar CV
            </a>
          </p>
        </div>

        <section className="pr-apertura" aria-labelledby="h-ap">
          <h2 id="h-ap">Hay filtros de IA que leen tu CV antes que una persona. ¿Se los puede engañar?</h2>
          <p className="pr-ap-texto">
            Lo investigo en el grupo de ciberseguridad de la UTN. Probalo con un CV ficticio: encendé el texto oculto y mirá
            el veredicto; después encendé la defensa.
          </p>
          <Filtro />
        </section>
      </header>

      <main className="pr-pagina">
        <section className="pr-sec" aria-labelledby="bancos-t" id="bancos">
          <h2 id="bancos-t">Cuatro proyectos, para probar</h2>
          <p className="pr-intro">
            Cada banco reproduce una regla que está en el código del proyecto. Son simulaciones: no llaman a ningún
            servidor ni usan datos reales. Debajo de cada una, el archivo de donde sale la regla.
          </p>
          <Bancos />
        </section>

        <section className="pr-sec" aria-labelledby="h-todos">
          <h2 id="h-todos">Los {proyectos.length} proyectos, por área</h2>
          <p className="pr-intro">
            Los cuatro de arriba tienen banco de prueba. Los demás, ficha corta con lo que resuelven, mi parte y el código.
          </p>
          {grupos.map((g) => (
            <TablaGrupo key={g.id} g={g} />
          ))}
        </section>

        <section className="pr-sec" aria-labelledby="h-tec">
          <h2 id="h-tec">Con qué trabajo</h2>
          <p className="pr-intro">
            Cada tecnología lleva a los proyectos donde la usé. Las que no tienen proyecto figuran en mi CV y se muestran
            igual.
          </p>
          {areasTecnologia.map((area) => (
            <details key={area} className="pr-area">
              <summary>{area}</summary>
              <ul>
                {tecnologias
                  .filter((t) => t.area === area)
                  .map((t) => (
                    <li key={t.nombre}>
                      <strong>{t.nombre}</strong>{" "}
                      {t.proyectos.length ? (
                        t.proyectos.map((id, i) => (
                          <span key={id}>
                            {i > 0 && ", "}
                            <Interno id={`fila-${id}`}>{buscar(id).corto}</Interno>
                          </span>
                        ))
                      ) : (
                        <span className="pr-sin">sin proyecto público</span>
                      )}
                    </li>
                  ))}
              </ul>
            </details>
          ))}
        </section>

        <section className="pr-sec" aria-labelledby="h-form">
          <h2 id="h-form">Formación e investigación</h2>
          <ul className="pr-form">
            {perfil.formacion.map((f) => (
              <li key={f.titulo}>
                <strong>{f.titulo}</strong>, {f.lugar} ({f.periodo}). {f.nota}
                {f.nota ? "." : ""}
              </li>
            ))}
          </ul>
          <h3>{perfil.investigacion.puesto}</h3>
          <p className="pr-ctx">{perfil.investigacion.lugar}, desde diciembre de 2025</p>
          <ul>
            {perfil.investigacion.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <p>{perfil.idiomas}.</p>
        </section>

        <section className="pr-sec" aria-labelledby="h-cont">
          <h2 id="h-cont">Contacto</h2>
          <ul className="pr-contacto">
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
