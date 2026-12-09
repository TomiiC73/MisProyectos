// Escena de ejemplo con la ESTRUCTURA del SceneJSON real (data/scene_schema.json del proyecto de detección):
// image, objects[{id, category_id, confidence, bbox, centroid, area_ratio, position, size}] y relations[].
// Los valores son ilustrativos (no es una imagen de la competencia), la máscara se omite por tamaño y
// `name` es un campo agregado acá para poder leerla (el esquema admite campos extra).
export const ancho = 640;
export const alto = 480;

export const escena = {
  image: { id: "ejemplo-001", width: ancho, height: alto },
  objects: [
    { id: "o1", name: "person", category_id: 1, confidence: 0.91, bbox: [250, 90, 140, 330], centroid: [320, 255], area_ratio: 0.15, position: "center", size: "large" },
    { id: "o2", name: "chair", category_id: 2, confidence: 0.84, bbox: [60, 260, 130, 200], centroid: [125, 360], area_ratio: 0.085, position: "bottom_left", size: "medium" },
    { id: "o3", name: "chair", category_id: 2, confidence: 0.79, bbox: [450, 270, 130, 190], centroid: [515, 365], area_ratio: 0.08, position: "bottom_right", size: "medium" },
    { id: "o4", name: "laptop", category_id: 3, confidence: 0.88, bbox: [270, 300, 110, 70], centroid: [325, 335], area_ratio: 0.025, position: "bottom_center", size: "small" },
    { id: "o5", name: "cup", category_id: 4, confidence: 0.72, bbox: [500, 200, 40, 50], centroid: [520, 225], area_ratio: 0.007, position: "middle_right", size: "small" },
  ],
  relations: [
    { subject: "o2", predicate: "left_of", object: "o1" },
    { subject: "o1", predicate: "left_of", object: "o3" },
    { subject: "o2", predicate: "left_of", object: "o3" },
    { subject: "o4", predicate: "below", object: "o1" },
    { subject: "o5", predicate: "right_of", object: "o1" },
  ],
};

export const preguntas = [
  { id: "q1", texto: "¿Cuántas sillas hay?", tipo: "count", nombre: "chair", resalta: ["o2", "o3"] },
  { id: "q2", texto: "¿Hay una bicicleta?", tipo: "existence", nombre: "bicycle", resalta: [] },
  { id: "q3", texto: "¿Dónde está la taza?", tipo: "position", nombre: "cup", resalta: ["o5"] },
  { id: "q4", texto: "¿La taza está a la derecha de la persona?", tipo: "relation", sujeto: "cup", predicado: "right_of", objeto: "person", resalta: ["o5", "o1"] },
  { id: "q5", texto: "¿Qué tamaño tiene la notebook?", tipo: "size", nombre: "laptop", resalta: ["o4"] },
];
