import ProjectShell from "../components/ProjectShell";
import StageFlow from "../components/diagram/StageFlow";

// Fuente: README de 'IA - Vision artificial para medir monedas'.
const stages = [
  {
    "id": "s0",
    "title": "Filtro",
    "sub": "Ruido gaussiano",
    "kind": "service",
    "items": [
      {
        "name": "Gaussian Blur σ = 3"
      }
    ]
  },
  {
    "id": "s1",
    "title": "Realce",
    "sub": "Corrige la sombra",
    "kind": "service",
    "items": [
      {
        "name": "CLAHE"
      }
    ]
  },
  {
    "id": "s2",
    "title": "Umbral",
    "sub": "Binarización",
    "kind": "action",
    "items": [
      {
        "name": "Otsu (T = 135)"
      }
    ]
  },
  {
    "id": "s3",
    "title": "Morfología",
    "sub": "Limpieza",
    "kind": "service",
    "items": [
      {
        "name": "Cierre"
      },
      {
        "name": "Relleno"
      },
      {
        "name": "Apertura"
      }
    ]
  },
  {
    "id": "s4",
    "title": "Separación",
    "sub": "Monedas en contacto",
    "kind": "action",
    "items": [
      {
        "name": "Watershed"
      }
    ]
  },
  {
    "id": "s5",
    "title": "Rectificación",
    "sub": "Forma",
    "kind": "service",
    "items": [
      {
        "name": "Envolvente convexa"
      }
    ]
  },
  {
    "id": "s6",
    "title": "Medición",
    "sub": "Resultado",
    "kind": "data",
    "items": [
      {
        "name": "Analyze Particles"
      },
      {
        "name": "12 de 12"
      }
    ]
  }
];

export default function MonedasProject({ links }) {
  return (
    <ProjectShell
      id="va-monedas"
      number="04"
      kicker={"Visión Artificial y Lenguaje Natural · UTN FRC"}
      name={"Medición de monedas con visión artificial"}
      problem={"Un pipeline clásico de procesamiento de imágenes que cuenta y mide monedas en una foto con iluminación despareja y monedas que se tocan: 12 de 12 detectadas."}
      stack={["Fiji (ImageJ)", "Filtro Gaussiano", "CLAHE", "Otsu", "Morfología", "Watershed"]}
      role={"Trabajo práctico integrador realizado en grupo."}
      did={["Diagnóstico del histograma, la iluminación y el ruido de la imagen.", "Pipeline en Fiji: filtro Gaussiano, CLAHE, umbral de Otsu, morfología y Watershed.", "Cada etapa comparada contra alternativas medidas (mediana, ecualización global, umbrales manuales).", "Conteo, área, perímetro y circularidad por moneda."]}
      links={links}
    >
      <StageFlow stages={stages} caption={"Basado en la tabla del pipeline del README."} />
    </ProjectShell>
  );
}
