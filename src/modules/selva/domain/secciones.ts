import { SELVA } from "../data/mamiraua";
import { canalX } from "./varzea";
import { Compartimentos, dentro, type Ventana } from "@modules/compartimentos/domain/compartimentos";

export { dentro, type Ventana };

/**
 * LA SELVA POR COMPARTIMENTOS (Berón 2026-12-17: «parece que la selva es demasiado pesada, la dividiremos en
 * compartimentos… se divide la selva en espacios reducidos y al pasar de cierto límite se pasa al siguiente
 * compartimento/sección, ¿sabrías dividir la selva en puntos interesantes?»). Each section is a real kind of place of the
 * Mamirauá várzea, around its point of interest; the forest belongs to the nearest one (a Voronoi cell), and the scene
 * draws only the section she is in (its window: the cell's box and a margin the mist hides). Crossing into another
 * cell (past a small hysteresis, so standing on the line does not flicker) swaps the section.
 */
export interface Seccion {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Which of the selva's fauna lives here (FAUNA_SELVA ids). */
  readonly fauna: readonly string[];
  readonly fuente: string;
}

const MAM = "Instituto de Desenvolvimento Sustentável Mamirauá, https://www.mamiraua.org.br; Ramsar RIS 623";
export const SECCIONES: readonly Seccion[] = [
  {
    id: "restinga",
    nombre: "La restinga y la casa flotante",
    desc: "El dique natural alto junto al paraná (restinga alta), seco incluso en la crecida, y una casa flotante amarrada a la orilla (como las del Instituto Mamirauá)",
    x: canalX(-150) - 55,
    z: -150,
    fauna: ["capibara", "hoatzin", "jaguar"],
    fuente: `${MAM}; Wittmann et al. 2004 (restinga alta y baja)`,
  },
  {
    id: "parana",
    nombre: "El paraná de aguas blancas",
    desc: "El canal de aguas blancas, cargadas del sedimento de los Andes, con sus praderas flotantes de capim; los botos cazan entre ellas",
    x: canalX(-30),
    z: -30,
    fauna: ["boto", "manati-amazonico", "charapa"],
    fuente: MAM,
  },
  {
    id: "lago",
    nombre: "El lago de várzea",
    desc: "Agua negra y quieta: victorias regias, el pirarucú que sube a respirar, los caimanes y la anaconda",
    x: SELVA.lago.x,
    z: SELVA.lago.z,
    fauna: ["pirarucu", "caiman-negro", "anaconda", "hoatzin"],
    fuente: MAM,
  },
  {
    id: "chavascal",
    nombre: "El chavascal (bosque inundado bajo)",
    desc: "La parte más baja de la várzea, lejos del canal: açaís y palmeras sobre suelo encharcado, el primer sitio que la crecida cubre",
    x: -170,
    z: -70,
    fauna: ["uacari-blanco", "caiman-negro", "hoatzin"],
    fuente: `${MAM}; Wittmann et al. 2004`,
  },
  {
    id: "sumauma",
    nombre: "La sumaúma y el dosel",
    desc: "El bosque alto de la restinga con su sumaúma emergente: los uacarís comen semillas en las copas y el jaguar pasa la crecida en los árboles",
    x: 120,
    z: -100,
    fauna: ["uacari-blanco", "jaguar", "capibara"],
    fuente: `${MAM}; Ramalho et al. 2021, Ecology 102: e03286 (jaguares en los árboles durante la crecida)`,
  },
  {
    id: "praia",
    nombre: "La playa de la charapa",
    desc: "El banco de arena que deja el río al bajar, en la curva del paraná: allí anidan en masa las charapas y toman el sol los caimanes",
    x: canalX(150) + 45,
    z: 150,
    fauna: ["charapa", "caiman-negro", "boto", "capibara"],
    fuente: `${MAM}; Pantoja-Lima et al. 2014 (anidación de Podocnemis expansa en playas del Solimões)`,
  },
];

/** Hysteresis: another section takes her only once she is this much nearer to it, m. */
export const HISTERESIS_M = 12;
/** The margin round a cell that the scene draws too (the mist hides its edge), m. */
export const MARGEN_M = 40;

/** The selva's compartments: the shared technique (modules/compartimentos), with the várzea's sections. */
export const COMPARTIMENTOS_SELVA = new Compartimentos(SECCIONES, { medio: SELVA.medio, histeresisM: HISTERESIS_M, margenM: MARGEN_M });

/** The section a point belongs to (its nearest point of interest). */
export const seccionDe = (x: number, z: number): Seccion => COMPARTIMENTOS_SELVA.de(x, z);

/** The section she is in now, given the one she was in: she changes only past the hysteresis. */
export const seccionAhora = (actual: Seccion, x: number, z: number): Seccion => COMPARTIMENTOS_SELVA.ahora(actual, x, z);

/** The box the scene draws for a section: its cell (sampled every 8 m) plus the margin, inside the selva. */
export const ventana = (s: Seccion, medio = SELVA.medio, paso = 8): Ventana => COMPARTIMENTOS_SELVA.ventana(s, medio, paso);
