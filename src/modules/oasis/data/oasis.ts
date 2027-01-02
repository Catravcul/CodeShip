/**
 * EL OASIS SUBTERRÁNEO, sus medidas y sitios (Berón 2026-12-28 y sus láminas: docs/design/oasis.md). Metros: x este, z sur,
 * y 0 el agua del lago.
 *
 * Real: el karst dinárico (Vjetrenica y el polje de Popovo, Herzegovina), la región con más vida subterránea conocida
 * (Culver y Sket 2000, J. Cave Karst Stud. 62: 11–17), y cómo crece el travertino: agua caliente con carbonato que lo suelta
 * al perder CO₂ en cada borde (Pentecost 2005, «Travertine»; Mammoth y Pamukkale). Ficción: el tamaño (la mayor sala conocida
 * por superficie, Sarawak Chamber, mide unos 600 × 435 m y 115 m de alto), que los dos colosales, el de agua y el de fuego,
 * ahuecaron la roca y juntaron sus elementos para el oasis; y su luz, de la vida que brilla.
 */
export interface Punto {
  readonly x: number;
  readonly z: number;
}
export interface Poza extends Punto {
  readonly id: string;
  readonly r: number;
  /** The height of its rim, m. */
  readonly alto: number;
}

export const CAVERNA = {
  /** The wall's mean radius, and the vault's height over the lake at its middle and where it meets the wall, m. */
  radio: 625,
  techoCentro: 265,
  techoPared: 75,
  /** How deep the lake is, m. */
  hondo: 18,
} as const;

/** The lake: one great basin and the bay under the tree's falls (its middle and half axes, m). */
export const LAGO = [
  { x: 60, z: 40, rx: 230, rz: 170 },
  { x: 20, z: -140, rx: 80, rz: 62 },
] as const;

/** Its islands, with the umbrella trees of the plate. */
export const ISLAS = [
  { x: -40, z: -20, r: 34, alto: 5 },
  { x: 95, z: 110, r: 28, alto: 4 },
  { x: 215, z: 20, r: 24, alto: 3.5 },
] as const;

/** The plateau of the great tree: three steps of rock (each from its radius in, so much higher). */
export const ARBOL = { x: 20, z: -290, r: 118, escalones: [{ r: 118, sube: 13 }, { r: 92, sube: 12 }, { r: 64, sube: 13 }], alto: 104, copa: 108 } as const;
/** The plateau at the north-west, with its one long fall into the pool at its foot. */
export const MESETA = { x: -285, z: -215, r: 92, alto: 46 } as const;
/** Where she arrives: a ledge over the lake at the south, the tree ahead, the terraces left, the buildings right (the plate). */
export const MIRADOR = { x: 72, z: 318, r: 46, alto: 24 } as const;

/** Lesser ledges of mossy rock round the lake, with their own trees and lights. */
export const REPISAS = [
  { x: 175, z: 300, r: 46, alto: 15 },
  { x: 300, z: 205, r: 50, alto: 20 },
  { x: 330, z: -110, r: 54, alto: 22 },
  { x: 205, z: -250, r: 62, alto: 26 },
  { x: -120, z: -205, r: 48, alto: 17 },
  { x: -390, z: -60, r: 58, alto: 30 },
  { x: -330, z: 235, r: 60, alto: 26 },
  { x: -120, z: 345, r: 52, alto: 17 },
] as const;

/** The travertine terraces, hot pools stepping down from the fire colossal to the lake; and the pool under the plateau's fall. */
export const POZAS: readonly Poza[] = [
  { id: "poza-fuego", x: -232, z: 45, r: 36, alto: 27 },
  { id: "poza-2", x: -190, z: 104, r: 31, alto: 22 },
  { id: "poza-3", x: -243, z: 128, r: 25, alto: 19 },
  { id: "poza-4", x: -146, z: 152, r: 30, alto: 16.5 },
  { id: "poza-5", x: -196, z: 188, r: 27, alto: 13 },
  { id: "poza-6", x: -106, z: 205, r: 29, alto: 10.5 },
  { id: "poza-7", x: -148, z: 242, r: 27, alto: 7.5 },
  { id: "poza-8", x: -56, z: 246, r: 29, alto: 5 },
  { id: "poza-9", x: 0, z: 276, r: 24, alto: 2.6 },
  { id: "poza-cascada", x: -200, z: -118, r: 30, alto: 8 },
];

/** The two colossals who made the oasis: they were there before it, its second nucleus. */
export const COLOSALES = [
  { id: "colosal-fuego", modelo: "oasis-comandante-fuego", nombre: "El colosal de fuego", x: -335, z: 20, alto: 92, mira: { x: -232, z: 45 } },
  { id: "colosal-agua", modelo: "oasis-comandante", nombre: "El colosal de agua", x: 150, z: -70, alto: 92, mira: { x: 0, z: 60 } },
] as const;

/** The buildings, clinging to the eastern wall (angle from the east towards the south, rad; `alto` of their foot, m). */
export const EDIFICIOS = [
  { id: "maestro", modelo: "oasis-maestro", nombre: "Edificio Maestro", a: 0.05, y: 44, talla: 105 },
  { id: "residencias", modelo: "oasis-residencias", nombre: "Residencias", a: 0.34, y: 30, talla: 88 },
  { id: "ciencias", modelo: "oasis-ciencias", nombre: "Centro de ciencias", a: -0.27, y: 32, talla: 88 },
  { id: "entrenamiento", modelo: "oasis-entrenamiento", nombre: "Centro de entrenamiento", a: 0.6, y: 26, talla: 80 },
  { id: "convivencia", modelo: "oasis-convivencia", nombre: "Centro de convivencia", a: -0.55, y: 40, talla: 80 },
  { id: "alimentacion", modelo: "oasis-alimentacion", nombre: "Centro de alimentación", a: 0.84, y: 36, talla: 76 },
  { id: "cultivo", modelo: "oasis-cultivo", nombre: "Huerto colgante", a: -0.82, y: 36, talla: 76 },
] as const;
/** The wall comes in here, so the buildings have rock to cling to: its radius and its half width (rad). */
export const SALIENTE = { radio: 505, medio: 1.02 } as const;
