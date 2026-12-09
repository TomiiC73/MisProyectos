import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizar, coincidencias, recorrido } from "./match.js";

const tecs = [
  { nombre: "Java", area: "Lenguajes", alias: ["Java"], proyectos: ["agencias", "bonvino"] },
  { nombre: "JavaScript", area: "Lenguajes", alias: ["JavaScript", "js"], proyectos: ["n8n-trivia"] },
  { nombre: "SQL", area: "Lenguajes", alias: ["SQL"], proyectos: [] },
  { nombre: "MySQL", area: "Bases", alias: ["MySQL"], proyectos: ["todo-docker"] },
  { nombre: "GitLab CI/CD", area: "DevOps", alias: ["GitLab CI/CD", "ci/cd", "cicd"], proyectos: ["pipeline"] },
  { nombre: "Visión artificial", area: "IA", alias: ["visión artificial", "computer vision"], proyectos: ["va-monedas", "deteccion-objetos"] },
  { nombre: "C++", area: "Lenguajes", alias: ["C++"], proyectos: [] },
  { nombre: "Kubernetes", area: "DevOps", alias: ["Kubernetes", "k8s"], proyectos: [] },
];
const proyectos = [
  { id: "agencias" }, { id: "bonvino" }, { id: "pipeline" }, { id: "deteccion-objetos", destacado: true },
  { id: "va-monedas" }, { id: "n8n-trivia" }, { id: "todo-docker" },
];
const nombres = (txt) => coincidencias(txt, tecs).map((h) => h.nombre);

test("normalizar quita tildes y pasa a minúsculas", () => {
  assert.equal(normalizar("Visión ARTIFICIAL"), "vision artificial");
  assert.equal(normalizar(null), "");
});

test("Java no se confunde con JavaScript, y viceversa", () => {
  assert.deepEqual(nombres("Buscamos experiencia en JavaScript"), ["JavaScript"]);
  assert.deepEqual(nombres("Java 17 y Spring"), ["Java"]);
  assert.deepEqual(nombres("Java, JavaScript"), ["Java", "JavaScript"]);
});

test("SQL no se encuentra dentro de MySQL", () => {
  assert.deepEqual(nombres("Conocimientos de MySQL"), ["MySQL"]);
  assert.deepEqual(nombres("SQL avanzado"), ["SQL"]);
});

test("encuentra por alias, con tildes y mayúsculas indistintas", () => {
  assert.deepEqual(nombres("Experiencia con VISION ARTIFICIAL"), ["Visión artificial"]);
  assert.deepEqual(nombres("Pipelines CI/CD"), ["GitLab CI/CD"]);
  assert.deepEqual(nombres("manejo de k8s"), ["Kubernetes"]);
});

test("los símbolos + y # cuentan como parte de la palabra", () => {
  assert.deepEqual(nombres("Se valora C++"), ["C++"]);
  assert.deepEqual(nombres("C+++"), []);
});

test("texto vacío o sin coincidencias devuelve lista vacía", () => {
  assert.deepEqual(nombres(""), []);
  assert.deepEqual(nombres("   "), []);
  assert.deepEqual(nombres("Contabilidad y atención al cliente"), []);
});

test("recorrido ordena por requisitos cubiertos y separa lo que no tiene proyecto", () => {
  const h = coincidencias("Java, visión artificial, computer vision, Kubernetes y SQL", tecs);
  const r = recorrido(h, proyectos);
  assert.deepEqual(r.estaciones.map((e) => e.id), ["deteccion-objetos", "agencias", "bonvino", "va-monedas"]);
  assert.deepEqual(r.estaciones[0].aciertos, ["Visión artificial"]);
  assert.deepEqual(r.sinProyecto.sort(), ["Kubernetes", "SQL"]);
  assert.deepEqual(r.cubiertas.sort(), ["Java", "Visión artificial"]);
});

test("empate: gana el caso completo, luego el orden original", () => {
  const h = coincidencias("Java y visión artificial", tecs);
  const ids = recorrido(h, proyectos).estaciones.map((e) => e.id);
  assert.deepEqual(ids, ["deteccion-objetos", "agencias", "bonvino", "va-monedas"]);
});

test("un texto enorme se acota y no se cuelga", () => {
  const largo = "relleno ".repeat(50000) + "Kubernetes";
  assert.deepEqual(nombres(largo), []);
});
