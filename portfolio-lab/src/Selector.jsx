import { perfil } from "./content/profile.js";
import { proyectos } from "./content/proyectos.js";
import "./selector.css";

const opciones = [
  {
    href: "#/a", letra: "A", clase: "op-a", nombre: "El resaltador",
    idea: "Un documento que se edita según el tiempo que tengas: 30 segundos, 3 minutos o a fondo. Lo importante va resaltado; lo que descarté va tachado, con el motivo.",
    para: "Quien lee rápido y quien quiere el detalle, en la misma página.",
  },
  {
    href: "#/b", letra: "B", clase: "op-b", nombre: "Mapa de subte",
    idea: "Cinco áreas son cinco líneas y los 15 proyectos son estaciones. Pegás una búsqueda laboral y el mapa ilumina el recorrido que la cubre, con la evidencia.",
    para: "Ver de un vistazo cómo se conecta todo, y qué parte responde a tu búsqueda.",
  },
  {
    href: "#/c", letra: "C", clase: "op-c", nombre: "La prueba",
    idea: "Empieza con un CV ficticio y un filtro de IA que se deja engañar por texto oculto. Después, cada afirmación se puede probar con una simulación basada en el código real.",
    para: "Quien prefiere comprobar antes de creer.",
  },
];

export default function Selector() {
  return (
    <main className="sel">
      <header className="sel-cab">
        <h1>{perfil.corto}: tres propuestas de portafolio</h1>
        <p>
          Mismo contenido ({proyectos.length} proyectos, mismos datos del CV), tres maneras de contarlo. Abrí cada una y
          elegí con cuál te quedás. Después, con la barra de abajo a la derecha, saltás de una a otra.
        </p>
      </header>
      <ul className="sel-lista">
        {opciones.map((o) => (
          <li key={o.letra} className={o.clase}>
            <a href={o.href}>
              <span className="sel-letra" aria-hidden="true">{o.letra}</span>
              <span className="sel-texto">
                <span className="sel-nombre">{o.nombre}</span>
                <span className="sel-idea">{o.idea}</span>
                <span className="sel-para">{o.para}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
