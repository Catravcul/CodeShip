import type { Rect } from "./casa";

/**
 * LA GRANJA ECOLÓGICA (Berón 2026-12-18: «te comparto un plano para crear una granja ecológica, prueba a crearla al
 * detalle en blender», con su lámina: docs/design/referencias/granja-ecologica.jpg). La granja que produce la comida de la
 * Casa Santuario de forma sostenible, en su parcela junto a la plaza: 20 × 20 m y 12 m hasta la punta del cristal, como
 * la lámina (planta, fachadas frontal y lateral, sección, materiales: madera, piedra orgánica, cristal ecológico,
 * vegetación y agua). Modelada en Blender por código (tools/blender/granja_ecologica.py → public/modelos/
 * granja-ecologica.glb) y puesta en la plaza por adapters/three/granja-ecologica.ts.
 *
 * Lo que tiene, de la lámina: cultivos orgánicos (trigo y seis surcos de huerta), riego inteligente (goteo por surco y
 * su depósito con sensor), energía solar (la pérgola de paneles), huerto vertical (las repisas del granero y de su
 * fachada) y reciclaje de recursos (compostadores, barriles de lluvia, la noria y el molino). Todo es nuestro (ficción
 * sobre la lámina de Berón); las medidas son las de la lámina.
 */
export const LAMINA_GRANJA = "Berón 2026-12-18: su lámina «Granja Ecológica · Produce comida de forma sostenible» (docs/design/referencias/granja-ecologica.jpg)";

/** Its plot (m) and its height to the crystal's tip, as the sheet gives them. */
export const MEDIDAS_GRANJA = { ladoM: 20, altoM: 12 } as const;

/** What the sheet asks of it, each with where it is in the model. */
export const RASGOS_GRANJA = [
  { id: "cultivos", nombre: "Cultivos orgánicos", donde: "el campo de trigo y los seis surcos (lechuga, col, zanahoria, tomate, calabaza, fresa)" },
  { id: "riego", nombre: "Riego inteligente", donde: "una línea de goteo por surco y el depósito con su sensor solar al final del camino" },
  { id: "solar", nombre: "Energía solar", donde: "la pérgola de paneles sobre los compostadores" },
  { id: "huerto-vertical", nombre: "Huerto vertical", donde: "las repisas del entresuelo del granero y las de su fachada" },
  { id: "reciclaje", nombre: "Reciclaje de recursos", donde: "los compostadores, los barriles de lluvia, la noria y el molino" },
] as const;

/**
 * Where it stands in the plaza of the Casa Santuario (m; the plaza's x, z): west of the tower, its front (the door, the
 * pond) turned a quarter to the east, towards the tower.
 */
export const GRANJA_EN = { x: -57, z: 0, yaw: Math.PI / 2 } as const;

/**
 * Its solid parts in the model's own plan (Blender metres: x east, y towards its back), as built by the script: the
 * raised terrace with the house, the barn, the pavilion and the windmill; the fenced fields; the channel and its wheel;
 * the compost bins. Circles: the house's round terrace, the pond, the herb spiral, the stall, the well.
 */
export const SOLIDOS_GRANJA = {
  rects: [
    [-9.7, 9.7, 2.4, 9.7],
    [3.9, 9.6, -2.5, 2.2],
    [3.9, 9.6, -9.6, -3.7],
    [-9.5, -7.3, -5.0, 2.4],
    [0.8, 3.4, -9.6, -8.4],
  ],
  circs: [
    [-1.0, 4.2, 5.6],
    [-6.2, -6.9, 2.6],
    [-3.8, -2.6, 1.2],
    [-6.0, -0.45, 0.9],
    [-1.0, -5.4, 0.65],
  ],
} as const satisfies { readonly rects: readonly (readonly [number, number, number, number])[]; readonly circs: readonly (readonly [number, number, number])[] };

export interface Colocacion {
  readonly x: number;
  readonly z: number;
  /** Its turn about the vertical (rad, three.js rotation.y). */
  readonly yaw: number;
}

/** A point of the model's plan (Blender x, y) where it lands in the scene: glTF puts Blender's y at -z, then the turn. */
export function enEscena(bx: number, by: number, en: Colocacion): { x: number; z: number } {
  const lx = bx;
  const lz = -by;
  const c = Math.cos(en.yaw);
  const s = Math.sin(en.yaw);
  return { x: en.x + lx * c + lz * s, z: en.z - lx * s + lz * c };
}

/** Its solids where it stands (rectangles stay rectangles for quarter turns: the bounds of their turned corners). */
export function solidosGranja(en: Colocacion = GRANJA_EN): { rects: Rect[]; circs: { x: number; z: number; r: number }[] } {
  const rects = SOLIDOS_GRANJA.rects.map(([x0, x1, y0, y1]) => {
    const p = [enEscena(x0, y0, en), enEscena(x1, y0, en), enEscena(x1, y1, en), enEscena(x0, y1, en)];
    return { x0: Math.min(...p.map((q) => q.x)), x1: Math.max(...p.map((q) => q.x)), z0: Math.min(...p.map((q) => q.z)), z1: Math.max(...p.map((q) => q.z)) };
  });
  const circs = SOLIDOS_GRANJA.circs.map(([x, y, r]) => ({ ...enEscena(x, y, en), r }));
  return { rects, circs };
}
