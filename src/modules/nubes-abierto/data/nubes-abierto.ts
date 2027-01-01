/**
 * LAS NUBES EN MUNDO ABIERTO (docs/design/nubes-abierto.md; Berón 2027-01-01: «en air/clouds ya tenemos primer diseño para
 * edificios y terreno… en el mundo abierto créalo, pero mantén la existencia de los anteriores»). De la carpeta
 * `cast-love/air/clouds` (todo allí es propuesta): un territorio natural continuo con cinco hábitats y, en su perímetro,
 * exactamente diez islas, una por edificio (`Terreno/Dossier-Terreno.md` y su lámina v01). Metros: x este, z sur, y 0 el agua
 * de la laguna.
 *
 * Nuestro: las medidas. Los documentos las dejan pendientes; salen de la lámina, donde cada isla mide una novena parte del
 * territorio, con las islas de los modelos, de 160 × 124 m (`nubes-modelos/data/medidas.json`). Ficción: que floten; las sostiene, a cada una, su mini Comandante del Gas.
 */
export const TERRITORIO = {
  /** Half axes, m, and how deep its rock goes under its middle. */
  rx: 950,
  rz: 760,
  hondo: 290,
} as const;

export type HabitatId = "bosque" | "pradera" | "humedal" | "farallones" | "meseta";
/** The five habitats, where the plate draws them (the dossier puts the plateau to the south and east; the plate, to the north). */
export const HABITATS_NUBES: readonly { readonly id: HabitatId; readonly codigo: string; readonly nombre: string; readonly desc: string; readonly x: number; readonly z: number; readonly r: number }[] = [
  { id: "bosque", codigo: "H01", nombre: "Bosque de niebla y copas", desc: "Copas enormes con lianas, sotobosque húmedo y niebla entre los troncos", x: -560, z: -90, r: 250 },
  { id: "pradera", codigo: "H02", nombre: "Pradera de viento y flores", desc: "Claros de hierba alta y manchas de flores, sin nada que corte el viento", x: 10, z: -70, r: 220 },
  { id: "humedal", codigo: "H03", nombre: "Humedales y lagunas", desc: "La laguna con sus lotos, los carrizos de la orilla y los ríos que llegan a ella", x: 150, z: 400, r: 240 },
  { id: "farallones", codigo: "H04", nombre: "Farallones y refugios rocosos", desc: "Paredes de roca con cristales violetas, repisas y bocas de cueva", x: 670, z: -90, r: 230 },
  { id: "meseta", codigo: "H05", nombre: "Meseta de nubes y corrientes altas", desc: "Tres escalones de roca y flor con la niebla a sus pies, donde nace el río", x: 130, z: -520, r: 260 },
];

export interface Nodo {
  /** B01–B10, the order of the folder's index. */
  readonly n: number;
  readonly id: string;
  readonly nombre: string;
  /** Its island's middle; `y`, its ground. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly desc: string;
}
/** The ten islands, all of them over the highest of the colossal one, their rock and their manta too (Berón 2027-01-01: «deben mostrarse sobre la altura de la isla colosal»), clockwise from the north, where the plate «Santuario de las nubes» draws them («Planta · 10 edificios», Berón 2027-01-01). */
export const NODOS: readonly Nodo[] = [
  { n: 1, id: "maestro", nombre: "Edificio Maestro", x: -65, y: 281, z: -985, desc: "El primer edificio del santuario: su núcleo de piedra y las ampliaciones blancas con velas; conserva las diez funciones" },
  { n: 2, id: "residencias", nombre: "Residencias", x: 835, y: 270, z: -725, desc: "Residentes y turistas por igual: las habitaciones y, delante, la plaza de fiestas, juegos, tiendas y ferias, el parque y la piscina" },
  { n: 3, id: "alimentacion", nombre: "Centro de alimentación", x: 1175, y: 256, z: -195, desc: "Cultivo vertical, hongos y algas, carne cultivada y cosecha" },
  { n: 4, id: "huerto", nombre: "Huerto solar", x: 1135, y: 267, z: 355, desc: "La torre de alas y pétalos fotovoltaicos" },
  { n: 5, id: "taller", nombre: "Taller", x: 720, y: 246, z: 740, desc: "Metales, cerámicas y componentes, con sus hornos" },
  { n: 6, id: "hidrica", nombre: "Gestión hídrica", x: 75, y: 236, z: 1025, desc: "Cuencos de agua de piso en piso: captación, tratamiento y reserva" },
  { n: 7, id: "entrenamiento", nombre: "Centro de entrenamiento", x: -640, y: 243, z: 850, desc: "El ring al aire libre, las pesas y las pozas" },
  { n: 8, id: "ciencias", nombre: "Centro de ciencias", x: -1080, y: 252, z: 490, desc: "Laboratorios, invernadero y el observatorio de la cima" },
  { n: 9, id: "convivencia", nombre: "Centro de convivencia", x: -1145, y: 264, z: -65, desc: "El anfiteatro y los nidos para seres de toda especie" },
  { n: 10, id: "hospital", nombre: "Hospital", x: -925, y: 275, z: -615, desc: "Cinco torres alrededor de su atrio y su laguna" },
];
/** An island made here (it waits for its model, and those far off), as big as the models' (nubes-modelos/data/medidas.json): half its width, its lake (from its middle, and its radius) and how deep its rock goes, m. The building looks to +z, over its lake. */
export const ISLA = { r: 80, lago: { x: 34, z: 32, r: 22 }, hondo: 55 } as const;
/** The mini under the colossal island: where (its back, under the lowest of the rock) and how many times those of the islands it is. */
export const MANTA_COLOSAL = { x: 0, y: -430, z: 0, k: 3.2 } as const;
/** How far under an island's ground its manta's back is, m (the wars put it there too). */
export const MANTA_BAJO = 24;
/** Where an island's rock is not like the others' (`manta_de_gas` in tools/blender/rts_nubes.py): its manta, that much further up and ahead, m. */
export const MANTA_PROPIA: Readonly<Record<string, { readonly sube: number; readonly delante: number }>> = { residencias: { sube: 12, delante: 9.6 } };
/** Where one stands before the door of each building, in its island's own metres, read off its model (the building is toward −z). */
export const PUERTA_ISLA: Readonly<Record<string, { readonly x: number; readonly z: number }>> = {
  maestro: { x: -5.4, z: 25.3 },
  residencias: { x: -2.9, z: -25.5 },
  alimentacion: { x: -8.1, z: 16 },
  huerto: { x: -10.3, z: 13.5 },
  taller: { x: -25.8, z: 15 },
  hidrica: { x: -1.6, z: 4 },
  entrenamiento: { x: 18.7, z: 25.5 },
  ciencias: { x: -25.8, z: 6.5 },
  convivencia: { x: 2.2, z: 10.5 },
  hospital: { x: -20.2, z: 0.5 },
};
/** The carpets' stop of each island, in its own metres, on level ground before its building; and the prairie's. */
export const PARADA_ISLA: Readonly<Record<string, { readonly x: number; readonly y: number; readonly z: number }>> = {
  maestro: { x: -6, y: 1.20, z: 52.5 },
  residencias: { x: -2.1, y: 0.68, z: 1.5 },
  alimentacion: { x: -9, y: -0.05, z: 24 },
  huerto: { x: -1.5, y: -0.05, z: 15 },
  taller: { x: -18, y: 0.30, z: 12 },
  hidrica: { x: -10.5, y: -0.05, z: 12 },
  entrenamiento: { x: 24, y: -0.05, z: 31.5 },
  ciencias: { x: -30, y: -0.05, z: 13.5 },
  convivencia: { x: -13.5, y: -0.05, z: 15 },
  hospital: { x: -25.5, y: -0.05, z: 7.5 },
};
export const PARADA_PRADERA = { x: -32, z: 130 } as const;
/** Turned so that its building looks at the territory. */
export const giroDe = (n: { readonly x: number; readonly z: number }): number => Math.atan2(-n.x, -n.z);

/** The colossal Commander of Gas, a dragon that flies round over the islands (docs/design/nubes-abierto.md «El comandante»): its way's radius, its height and how much it rises and falls, how many times a turn; its speed, m/s; how many times its model it is; where it starts. */
export const DRAGON_NUBES = { r: 1180, y: 805, sube: 45, ondas: 2, ms: 14, k: 5, desde: -2.35 } as const;

/** The rivers: points [x, z, height of the water], and half their width, m. Two points with little way and much height between them are a fall. */
export interface Rio {
  readonly id: string;
  readonly medio: number;
  readonly p: readonly (readonly [number, number, number])[];
}
export const RIOS: readonly Rio[] = [
  {
    id: "meseta",
    medio: 8,
    p: [[250, -660, 117], [300, -610, 116], [335, -585, 115.5], [338, -574, 80], [352, -500, 79], [362, -440, 78], [366, -428, 44], [392, -360, 43], [410, -302, 42], [414, -290, 13], [425, -200, 10], [455, -90, 8], [430, 20, 6.4], [380, 110, 4.8], [330, 170, 3], [300, 240, 1.2], [270, 320, 0]],
  },
  { id: "farallon", medio: 6, p: [[640, 40, 74], [590, 62, 72], [560, 72, 71], [552, 75, 24], [500, 92, 16], [440, 104, 8], [385, 112, 4.8]] },
  { id: "bosque", medio: 6, p: [[-600, -210, 34], [-520, -90, 27], [-430, 10, 20], [-370, 110, 12], [-280, 190, 7], [-170, 250, 3.4], [-80, 320, 1], [0, 370, 0]] },
  { id: "salida", medio: 9, p: [[40, 440, 0], [-80, 486, -0.3], [-210, 500, -0.7], [-330, 560, -1.2], [-420, 640, -2], [-500, 740, -3]] },
  { id: "salida-sur", medio: 7, p: [[240, 500, 0], [262, 590, -0.5], [250, 680, -1.2], [268, 800, -2.4]] },
];
/** The lagoon: one basin of two ellipses, its depth, and its islets. */
export const LAGUNA = { partes: [{ x: 200, z: 420, rx: 215, rz: 112 }, { x: 40, z: 412, rx: 130, rz: 74 }], hondo: 7.5, islotes: [{ x: 130, z: 380, r: 30, alto: 2.4 }, { x: 290, z: 452, r: 24, alto: 2 }] } as const;

/** Small islands with nobody on them, far off (the plates). */
export const ISLAS_LEJOS = [
  { x: -1500, y: 210, z: -1250, r: 120 },
  { x: 240, y: 260, z: -1900, r: 170 },
  { x: 1750, y: 170, z: -1150, r: 150 },
  { x: 2050, y: -40, z: 420, r: 190 },
  { x: 1180, y: 120, z: 1650, r: 130 },
  { x: -130, y: -70, z: 1950, r: 160 },
  { x: -1560, y: 90, z: 1350, r: 140 },
  { x: -2150, y: 150, z: 250, r: 200 },
] as const;

/** Where she arrives: on the meadow's south edge, the lagoon behind and the plateau ahead. */
export const LLEGADA = { x: -40, z: 130 } as const;
/** The clearing before her, of short grass: what is there is seen (who is about, and the animals that come to it). */
export const CALVERO = { x: -30, z: 98, r: 46 } as const;
/** Where the kingdom's two final bosses stand, in the meadow not far from where she arrives (ours). */
export const JEFES_NUBES = { x: 62, z: -48, aparte: 6 } as const;
/** The sea of clouds under everything: the lowest she flies, m. */
export const MAR_DE_NUBES_Y = -820;
