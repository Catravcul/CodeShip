import { NUCLEO, PLACA, PLANTAS, RESIDENTES, SUITE, type Planta, type PlantaId } from "../data/casa";

/** An axis-aligned rectangle on a floor (m): x east, z south. */
export interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

export const dentro = (r: Rect, x: number, z: number, margen = 0): boolean => x > r.x0 - margen && x < r.x1 + margen && z > r.z0 - margen && z < r.z1 + margen;
export const solapan = (a: Rect, b: Rect): boolean => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

/** The plate: 38 × 20 m centred on the origin. */
export const PLACA_RECT: Rect = { x0: -PLACA.ancho.v / 2, x1: PLACA.ancho.v / 2, z0: -PLACA.fondo.v / 2, z1: PLACA.fondo.v / 2 };

/** Floor to floor of a planta, m. */
export const altoDe = (p: Planta): number => p.alto ?? PLACA.alto.v;

/** The floor level of a planta, m (the street is 0; the ring's hall is under it). */
export function alturaPlanta(id: PlantaId): number {
  const p = planta(id);
  if (p.n < 0) return -altoDe(p);
  let y = 0;
  for (const q of PLANTAS) if (q.n >= 0 && q.n < p.n) y += altoDe(q);
  return y;
}

/** Its short name: «Sótano», «Planta 3», «Cubierta». */
export const nombreCorto = (id: PlantaId): string => (id === "cubierta" ? "Cubierta" : planta(id).n < 0 ? "Sótano" : `Planta ${planta(id).n}`);

export function planta(id: PlantaId): Planta {
  const p = PLANTAS.find((q) => q.id === id);
  if (!p) throw new Error(`planta ${id}`);
  return p;
}

/** The planta the lift reaches going up (+1) or down (−1) from `id`, or undefined at the ends. */
export function siguientePlanta(id: PlantaId, dir: 1 | -1): PlantaId | undefined {
  const i = PLANTAS.findIndex((q) => q.id === id);
  return PLANTAS[i + dir]?.id;
}

export interface Suite extends Rect {
  readonly planta: PlantaId;
  /** 1-based number on the building (1–15). */
  readonly numero: number;
  readonly residente: string;
  /** North row (−z) or south row (+z) of the corridor. */
  readonly fila: "norte" | "sur";
  /** Its door, on the corridor wall. */
  readonly puerta: { readonly x: number; readonly z: number };
}

/** The corridor of a residence floor: from the core to the east facade, 2,4 m wide. */
export const PASILLO: Rect = { x0: NUCLEO.x1, x1: PLACA_RECT.x1, z0: -SUITE.pasillo.v / 2, z1: SUITE.pasillo.v / 2 };

/** The common room at the east end of the south row of the 5. */
export const SALA_COMUN: Rect = { x0: NUCLEO.x1 + 3 * SUITE.ancho.v, x1: PLACA_RECT.x1, z0: PASILLO.z1, z1: PLACA_RECT.z1 };

/** The suites of both residence floors: four a row (the 5 keeps its last south bay for the common room). */
export const SUITES: readonly Suite[] = (() => {
  const out: Suite[] = [];
  let numero = 0;
  for (const pid of ["residencia-a", "residencia-b"] as const)
    for (const fila of ["norte", "sur"] as const)
      for (let i = 0; i < 4; i++) {
        if (pid === "residencia-a" && fila === "sur" && i === 3) continue;
        const x0 = NUCLEO.x1 + i * SUITE.ancho.v;
        const r: Rect = fila === "norte" ? { x0, x1: x0 + SUITE.ancho.v, z0: PLACA_RECT.z0, z1: PASILLO.z0 } : { x0, x1: x0 + SUITE.ancho.v, z0: PASILLO.z1, z1: PLACA_RECT.z1 };
        out.push({ ...r, planta: pid, numero: numero + 1, residente: RESIDENTES[numero]!, fila, puerta: { x: x0 + 1.25, z: fila === "norte" ? PASILLO.z0 : PASILLO.z1 } });
        numero++;
      }
  return out;
})();

export const suitesDe = (id: PlantaId): readonly Suite[] => SUITES.filter((s) => s.planta === id);
