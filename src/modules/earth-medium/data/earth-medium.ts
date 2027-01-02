import { PISTA, SITIOS_VEHICULO } from "@modules/transporte/data/terminal";

/**
 * EARTH MEDIO EN MUNDO ABIERTO (docs/design/earth-medium.md; Berón 2027-01-02: «santuario earth nivel medio que va a
 * reemplazar a amazonas»). De la carpeta «Santuario-de-la-tierra» (todo allí es propuesta): una reserva mesozoica basada en
 * Hell Creek (Cretácico tardío) con sus hábitats E01–E04 en el centro y, en su perímetro, los once edificios, cada uno en su
 * isla terrestre sobre árboles, con la fauna pasando por debajo. Metros: x este, z sur.
 *
 * De la lámina «Terreno» v01: la forma del límite, por dónde va el río, qué hábitat hay en cada parte y dónde está cada
 * nodo. Nuestro: las medidas (los documentos las dejan pendientes) y qué edificio va en cada nodo, salvo lo que la plantilla
 * dice: el Maestro y la Terminal, juntos. La lámina pinta doce nodos y el texto, once: se hace lo que dice el texto.
 */
/** How many metres a pixel of the plate's map is, for its edge: its outline, from its middle. */
const ESCALA = 5.9;
/** The edge's outline as the plate draws it, m, in the order of its angle (from the east, towards the south). */
export const CONTORNO: readonly (readonly [number, number])[] = (
  [[175, 0], [179, 44], [175, 82], [152, 106], [107, 124], [67, 129], [10, 122], [-43, 109], [-93, 96], [-133, 74], [-157, 49], [-171, 14], [-177, -14], [-165, -36], [-143, -71], [-121, -90], [-83, -108], [-46, -112], [-8, -126], [29, -131], [67, -132], [105, -126], [142, -101], [168, -64], [173, -31]] as const
).map(([x, z]) => [x * ESCALA, z * ESCALA] as const);

export type HabitatTierra = "bosque" | "llanura" | "humedal" | "lomas";
export const HABITATS_TIERRA: readonly { readonly id: HabitatTierra; readonly codigo: string; readonly nombre: string; readonly desc: string; readonly x: number; readonly z: number; readonly r: number }[] = [
  { id: "bosque", codigo: "E01", nombre: "Bosque abierto de coníferas y helechos", desc: "Coníferas altas, magnolias en flor y helechos en los claros, entre el límite oeste y el río", x: -430, z: -150, r: 260 },
  { id: "llanura", codigo: "E02", nombre: "Llanura de helechos", desc: "Campo abierto de helechos y flores, sin hierba: en el Cretácico las praderas de hierba no existían aún", x: -190, z: 230, r: 220 },
  { id: "humedal", codigo: "E03", nombre: "Río, humedal y lagunas", desc: "El río, sus lagunas con nenúfares y los equisetos de la orilla", x: 470, z: 262, r: 230 },
  { id: "lomas", codigo: "E04", nombre: "Lomas rocosas y escarpes", desc: "Las lomas de capas de colores que miran a la llanura del este", x: 640, z: -310, r: 220 },
];

/** How high an island's ground is over the land under it, m: the biggest of its animals, at twice their size, pass below. */
export const ALTO_ISLA = 45;
/** An island made here (until its building's model comes): half its width and its depth, and how thick its ground is, m. */
export const ISLA_TIERRA = { rx: 80, rz: 62, grueso: 9 } as const;

export interface NodoTierra {
  /** B01–B11, the order of the folder's roster. */
  readonly n: number;
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly z: number;
  readonly desc: string;
}
export const NODOS_TIERRA: readonly NodoTierra[] = [
  { n: 1, id: "maestro", nombre: "Edificio Maestro", x: 590, z: 540, desc: "El primer edificio del santuario: torres vivas que nacen de un mismo núcleo y conservan las diez funciones" },
  { n: 2, id: "residencias", nombre: "Residencias", x: 50, z: 595, desc: "Residentes y turistas; de aquí salen los vehículos que recorren el santuario" },
  { n: 3, id: "alimentacion", nombre: "Centro de Alimentación", x: -455, z: 480, desc: "Cultiva, procesa y reparte la comida, incluida la carne cultivada, junto a la llanura de helechos" },
  { n: 4, id: "energia", nombre: "Centro Energético", x: 525, z: -620, desc: "Genera, guarda y reparte la energía, en lo más despejado del norte" },
  { n: 5, id: "taller", nombre: "Taller", x: 840, z: -300, desc: "Metales, cerámicas y componentes, al lado de los minerales de las lomas" },
  { n: 6, id: "hidrica", nombre: "Gestión Hídrica", x: 200, z: -610, desc: "Capta, limpia y reparte el agua donde el río entra en el santuario" },
  { n: 7, id: "entrenamiento", nombre: "Centro de Entrenamiento", x: -785, z: 245, desc: "La escuela de guerreros, apartada al oeste" },
  { n: 8, id: "ciencias", nombre: "Centro de Ciencias", x: -825, z: -165, desc: "Investigación y paleobiología, entre las coníferas más viejas" },
  { n: 9, id: "convivencia", nombre: "Centro de Convivencia, Artes y Cultura", x: -560, z: -480, desc: "El foro, las artes, las celebraciones y los campeonatos" },
  { n: 10, id: "hospital", nombre: "Hospital", x: 800, z: 45, desc: "Atiende a personas y animales; sus ambulancias van por aire, tierra y agua" },
  { n: 11, id: "terminal", nombre: "Terminal de Vuelo", x: 800, z: 420, desc: "Por aquí llegan viajeros y carga; es vecina del Maestro, sin ser parte de él" },
];

/**
 * The colossal Commander of Earth (its sheet, in the folder), on foot in the north of the forest, where neither the river,
 * the herds nor the islands pass, looking to the middle. The model of the wars, at its own size: how far it reaches and how tall it is, m.
 */
export const COMANDANTE_TIERRA = { x: -100, z: -480, r: 101, alto: 173.5 } as const;
/** The way it looks, and where the two final bosses stand before it: a pair of steps `aparte` from each other, m. */
export const MIRA_COMANDANTE = Math.atan2(-COMANDANTE_TIERRA.x, -COMANDANTE_TIERRA.z);
export const JEFES_TIERRA = { lejos: 122, aparte: 14 } as const;
export function puestoJefeTierra(i: number): { readonly x: number; readonly z: number; readonly yaw: number } {
  const [s, c] = [Math.sin(MIRA_COMANDANTE), Math.cos(MIRA_COMANDANTE)];
  const l = (i - 0.5) * JEFES_TIERRA.aparte;
  return { x: COMANDANTE_TIERRA.x + s * JEFES_TIERRA.lejos + c * l, z: COMANDANTE_TIERRA.z + c * JEFES_TIERRA.lejos - s * l, yaw: MIRA_COMANDANTE };
}

/** The valley's level at a point, m: it falls from the north, where the river comes in, to the south. */
export const valle = (z: number): number => 6.5 - 0.0078 * z;
/** The running water: points [x, z] (its height, the valley's) and half its width, m. */
export interface Cauce {
  readonly id: string;
  readonly medio: number;
  readonly p: readonly (readonly [number, number])[];
}
export const CAUCES: readonly Cauce[] = [
  { id: "rio", medio: 21, p: [[190, -1500], [150, -1100], [110, -860], [84, -690], [78, -525], [150, -400], [62, -245], [-84, -130], [-88, 5], [62, 112], [160, 222], [96, 335], [70, 430], [214, 560], [420, 645], [470, 760], [500, 1000], [520, 1500]] },
  { id: "entrada", medio: 9, p: [[160, 222], [240, 236], [330, 256]] },
  { id: "desague", medio: 8, p: [[430, 330], [418, 420], [392, 520], [402, 640]] },
];
/** The still water: its ellipses and how deep. The first is the great lagoon; its level, that of its middle. */
export const LAGUNAS: readonly { readonly id: string; readonly x: number; readonly z: number; readonly rx: number; readonly rz: number; readonly hondo: number }[] = [
  { id: "laguna", x: 470, z: 262, rx: 196, rz: 92, hondo: 6 },
  { id: "charca-este", x: 700, z: 232, rx: 74, rz: 46, hondo: 3 },
  { id: "charca-norte", x: 470, z: 30, rx: 98, rz: 42, hondo: 3 },
  { id: "charca-oeste", x: 262, z: 372, rx: 50, rz: 30, hondo: 2.4 },
];
export const nivelLaguna = (l: { readonly z: number }): number => valle(l.z) - 0.6;
/** The badlands' ridge, from one end to the other, how wide it is and how high, m. */
export const LOMAS = { de: [470, -470], a: [800, -150], medio: 78, alto: 62 } as const;

/** Where she arrives: on the fern plain, the river and the lagoon ahead and the forest behind. */
export const LLEGADA_TIERRA = { x: -96, z: 206 } as const;
/** The land that is drawn whole, a square of this half side, and its squares, m. Farther, only its hills. */
export const TERRENO_TIERRA = { lado: 1440, paso: 9, lejos: 7600 } as const;

/** Where its people gather (application/gente.ts) and what is done there: on the land, left clear of trees; `isla`, on the plaza of that building. */
export const CLAROS_TIERRA = [
  { id: "llegada", sitio: "la llanura de helechos, junto al río", x: -66, z: 193, r: 28 },
  { id: "laguna", sitio: "la orilla sur de la gran laguna", x: 520, z: 412, r: 26 },
  { id: "bosque", sitio: "el claro de las coníferas", x: -430, z: -150, r: 34 },
  { id: "lomas", sitio: "el pie de las lomas, ante la llanura", x: 560, z: -180, r: 26 },
] as const;
/** The plaza of an island that has only towers of ours yet, in its own metres (the building looks to +z), and its radius. */
export const PLAZA = { x: 0, z: 41, r: 16 } as const;
/** Free ground in an island's own metres, read off its model: where people gather, and where the carpets stop (`parada`, level some 4 m round). */
export interface SueloIsla {
  readonly plaza?: { readonly x: number; readonly y: number; readonly z: number; readonly r: number };
  readonly parada: { readonly x: number; readonly y: number; readonly z: number };
}
export const SUELO_ISLA: Readonly<Record<string, SueloIsla>> = {
  maestro: { plaza: { x: -31.5, y: -0.05, z: -12.5, r: 4.6 }, parada: { x: -1, y: -0.05, z: 49 } },
  residencias: { plaza: { x: -6.5, y: 0.31, z: 36.5, r: 7.3 }, parada: { x: -38.5, y: -0.05, z: 22.5 } },
  alimentacion: { plaza: { x: -4.5, y: -0.05, z: 27.5, r: 7.2 }, parada: { x: 20.5, y: -0.05, z: 43.5 } },
  energia: { parada: { x: -5, y: 0.1, z: 57 } },
  taller: { parada: { x: -9, y: -0.05, z: 31 } },
  hidrica: { parada: { x: -27, y: -0.05, z: 41 } },
  entrenamiento: { plaza: { x: 8.5, y: -0.05, z: -27.5, r: 9.8 }, parada: { x: -33, y: -0.05, z: 49 } },
  ciencias: { plaza: { x: 43.5, y: -0.05, z: 24.5, r: 5.6 }, parada: { x: -3, y: -0.05, z: 53 } },
  convivencia: { plaza: { x: -12.5, y: 0.32, z: 39.5, r: 4.6 }, parada: { x: -32.5, y: -0.05, z: 27.5 } },
  hospital: { plaza: { x: 3.5, y: 0.33, z: 42.5, r: 7.2 }, parada: { x: -33.5, y: -0.05, z: 46.5 } },
  terminal: { parada: { x: 30, y: 0, z: 36 } },
};
/** A pool of an island, in its own metres: half axes of its water, its height, and how high its rim stands over it, m. */
export interface PozaIsla {
  readonly x: number;
  readonly z: number;
  readonly rx: number;
  readonly rz: number;
  readonly y: number;
  readonly borde: number;
}
/** As they are drawn (tools/blender/rts_tierra.py). The one that hangs from the Training Centre, half under its rim, is only to be seen. */
export const POZAS_ISLA: Readonly<Record<string, PozaIsla>> = {
  maestro: { x: -22, z: 42, rx: 17, rz: 9, y: 0.25, borde: 0.9 },
  residencias: { x: 46, z: 34, rx: 11, rz: 8.6, y: 0.85, borde: 0.5 },
  hidrica: { x: 28, z: 34, rx: 14, rz: 14, y: 1.7, borde: 1 },
  hospital: { x: 20, z: 30, rx: 11, rz: 8.25, y: 0.7, borde: 0.8 },
};
/** Where the vehicles stop (application/transporte.ts), in each island's own metres: level ground with the open sky over it, `r` m round, read off its model, and which way they leave (`sale`, from its front, turning to its right; none, over its nearest edge); the terminal's, ours. */
export const APEADEROS: Readonly<Record<string, { readonly x: number; readonly y: number; readonly z: number; readonly r: number; readonly sale?: number }>> = {
  maestro: { x: 54, y: -0.05, z: -22, r: 4, sale: 2.36 },
  residencias: { x: 24, y: 0.3, z: 32, r: 5 },
  alimentacion: { x: -4, y: -0.05, z: 40, r: 6 },
  taller: { x: 60, y: -0.05, z: 0, r: 8 },
  hidrica: { x: 48, y: -0.05, z: -18, r: 6 },
  convivencia: { x: 4, y: 0.32, z: 46, r: 5 },
  hospital: { x: -2, y: 0.55, z: 10, r: 8 },
  "terminal-bus": { ...SITIOS_VEHICULO.bus, r: 5 },
  "terminal-ambulancia": { ...SITIOS_VEHICULO.ambulancia, r: 5 },
  "terminal-bomberos": { ...SITIOS_VEHICULO.bomberos, r: 5 },
};
/** The terminal's pad, in its island's own metres. */
export { PISTA };
/** The stop of the plain. */
export const PARADA_LLANURA = { x: -84, z: 226 } as const;
