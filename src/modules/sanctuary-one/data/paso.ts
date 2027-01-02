import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { PRODUCCION_MODELS } from "./models/produccion";
import { BASE_MODELS } from "./models/base";
import type { ModelDef } from "./models/kit";
import { escalaFuera } from "./overrides";

/**
 * How wide the tree's water is in sanctuary 1 (Berón 2026-11-20: «las ramas y el tronco deben ser más anchos, quizás
 * las ramas ×2 y los troncos ×1,5… la regla base es que el submarino esté hecho a escala y pueda pasar por las ramas
 * con espacio sobrante para que puedan haber también personas y animales circulando, y la regla debe ser dinámica»).
 * The rule: the trunk and every trunk door let the largest water vehicle of the sanctuary through with a person or an
 * animal swimming beside it on each side and over it; and the trunk is never less than Cold Sanctuary's ×1,5. The
 * branches only lead to the orchard tips (no submarine goes there, 2026-11-21) and keep Cold Sanctuary's size. Ours. The vehicles are the models with `travels: "agua"` (a test checks none is left out).
 */

/** Room beside the vehicle for someone swimming past it (each side), and over it, m. */
export const PASSAGE = { beside: 2, over: 2 } as const;

/** The water vehicles the rule looks at: those of the catalogue's vehicle makers (produccion.ts). */
export const WATER_VEHICLES: readonly ModelDef[] = PRODUCCION_MODELS.filter((m) => m.travels === "agua");

/** The largest of them (its width, height and length, m). */
export const LARGEST_SUB = WATER_VEHICLES.reduce((a, m) => ({ x: Math.max(a.x, m.size.x), y: Math.max(a.y, m.size.y), z: Math.max(a.z, m.size.z) }), { x: 0, y: 0, z: 0 });

/** The opening something must have to let it through with people beside and over it (width, height). */
export const NEEDED = { w: LARGEST_SUB.x + 2 * PASSAGE.beside, h: LARGEST_SUB.y + PASSAGE.over } as const;

/**
 * K3 (Berón 2026-12-15: «los troncos de los edificios-árbol deben ser lo suficientemente grandes para que toda la fauna
 * marina pueda pasar e incluso haya margen para que no haya bloqueos o tránsito… para la ballena… un edificio-árbol
 * especial… el que tiene la residencia? … al tener un piso en la cima más grande… el tronco más grande»). The marine
 * species that swim up the trunks to their top (viajes.ts COMIDA_MARINA; a test checks none is left out).
 */
/** K8: the Arctic ones (the bottlenose dolphin and the Weddell seal are kept for a future biome: guardadas-polo.ts). */
export const MARINOS_TRONCO = ["ballena", "orca", "beluga", "foca-anillada", "morsa"] as const;

/**
 * Each of them grown, at its outdoor scale (D82, D175: ×2 with no cap), m, and the trunk side it needs (ours): its
 * body laid across the trunk where it turns at the top, with `PASSAGE.beside` free at each end, and two of them side
 * by side (one up, one down) with that room between them and at each wall, so none waits for another to pass.
 */
export interface Swimmer {
  readonly id: string;
  readonly length: number;
  readonly width: number;
  readonly needs: number;
}
export const swimmer = (d: Pick<ModelDef, "id" | "category" | "size">, k = escalaFuera(d)): Swimmer => {
  const length = d.size.z * k;
  const width = Math.max(d.size.x, d.size.y) * k;
  return { id: d.id, length, width, needs: Math.max(length + 2 * PASSAGE.beside, 2 * width + 3 * PASSAGE.beside) };
};
export const SWIMMERS: readonly Swimmer[] = MARINOS_TRONCO.map((id) => swimmer(BASE_MODELS.find((m) => m.id === id)!));
/** Whether a swimmer goes up a trunk of water of half side `half` with that room. */
export const fitsTrunk = (s: Pick<Swimmer, "needs">, half: number): boolean => s.needs <= 2 * half + 1e-9;

/**
 * The trunk's water, half its side (Cold Sanctuary's 20 m × 1,5, and at least the passage): the submarine goes up it,
 * and every marine swimmer that fits it with its room (all but the humpback at ×2: the orca of 16 m needs 20 m of 30).
 * A swimmer bigger than that does not make every trunk grow (five trees' floors, bases, carpets, the 3's molinos): it
 * has its own tree, the crown's.
 */
export const TRUNK_HALF = Math.max(TREE.waterHalf.value * 1.5, NEEDED.w);
/**
 * The crown's tree's trunk (K3): the tree with the giant floor on top (the Residencia's, organizacion.ts rule 1) has
 * the biggest, for the largest marine swimmer with its room (the humpback at ×2, 30 m long: 34 m of side). Ours.
 */
export const CROWN_TRUNK_HALF = Math.max(TRUNK_HALF, ...SWIMMERS.map((s) => s.needs / 2));
/** A tree's trunk half: the crown's tree's is the big one. */
export const trunkHalfOf = (t: { readonly cima?: unknown }): number => (t.cima ? CROWN_TRUNK_HALF : TRUNK_HALF);
/**
 * An orchard tip's branch: Cold Sanctuary's 10,6 m tube again (Berón 2026-11-21: «las ramas pueden volver a ser más
 * pequeñas pues solo llevan a anillos frutales de modo que no pasará por allí el submarino»). Half its width and height.
 */
export const ORCHARD_BRANCH = { halfWidth: TREE.tubeHalf.value, halfHeight: TREE.tubeHalf.value } as const;
