/**
 * WHICH SANCTUARY EACH MAP ENTRY IS OF (T108, D136: «el mapa de sanctuary3 y sanctuary2 apuntan a la isla Galápagos? Se
 * supone que deben estar separados, aún no hemos creado una vía de viaje entre sanctuarys»). The 2 and the 3 share one
 * scene (src/aerial-sanctuary.ts) and one layout (data/layout.ts): the 2 is the ship full of water (its sphere, far off on
 * the plan, and what is behind its gates); the 3 is all the rest (the kingdom of the clouds and the island). Each Mapa
 * lists only its own sanctuary's places, so no «Ir» leads to another sanctuary.
 *
 * D138 («tanto los lugares de la planta nuclear como del fondo marino deben aparecer en el mapa de sanctuary2»): the 2's
 * places are in three scenes, its hierarchy in the Mapa: the ship, the nuclear plant (behind its gate) and the trench
 * floor (behind the upper gate). «Ir» to a place behind a gate goes to the gate and through it (`trasCompuerta`).
 */

/** The 2's three scenes, its Mapa's top level. */
export type EscenaS2 = "nave" | "planta" | "fondo";

/** The 2's Mapa's scope group «Escena» (the shape of tasks/application/areas AreaScope). */
export const ESCENAS_S2 = {
  kind: "escena",
  label: "Escena",
  options: [
    { id: "nave", label: "La nave de agua" },
    { id: "planta", label: "La planta nuclear" },
    { id: "fondo", label: "El fondo de la fosa" },
  ],
} as const;

const PLANTA = "planta-nuclear:";
const FONDO = "fondo-hadal:";
/** The water in front of the plant's gate is in the ship (one flies to it). */
const PUNTO_COMPUERTA_PLANTA = "planta-nuclear:compuerta";

/** Which of the 2's scenes an area is in (by its id: data/planta-s2.ts names them). */
export function escenaS2(id: string): EscenaS2 {
  if (id.startsWith(PLANTA) && id !== PUNTO_COMPUERTA_PLANTA) return "planta";
  if (id.startsWith(FONDO)) return "fondo";
  return "nave";
}

/** The gate (data/compuertas.ts) a place of the 2 is behind, and its place there; undefined in the ship. */
export function trasCompuerta(id: string): { readonly compuerta: "compuerta-planta" | "compuerta-arriba"; readonly sitio: string } | undefined {
  const e = escenaS2(id);
  if (e === "planta") return { compuerta: "compuerta-planta", sitio: id.slice(PLANTA.length) };
  if (e === "fondo") return { compuerta: "compuerta-arriba", sitio: id.slice(FONDO.length) };
  return undefined;
}

/**
 * T117 (D154: «se perdía en mapa»): con la escena de una compuerta abierta (`abierta`, el id de su compuerta), el Mapa
 * lleva a un sitio de esa misma escena sin salir de ella («aqui»); a cualquier otro sitio, primero vuelve por la
 * compuerta («fuera») y de allí sigue como desde la nave.
 */
export function irConCompuertaAbierta(id: string, abierta: string): { readonly en: "aqui"; readonly sitio: string } | { readonly en: "fuera" } {
  const t = trasCompuerta(id);
  return t && t.compuerta === abierta ? { en: "aqui", sitio: t.sitio } : { en: "fuera" };
}

export interface LugarMapa {
  readonly id: string;
  readonly centre: { readonly x: number; readonly z: number };
}

/**
 * Whether an area is of sanctuary `nivel`: the 2's are in the ship's scene (`enNave`: data/montana.ts inHallScene) or
 * behind its gates; the 3's, everywhere else.
 */
export function delNivel(a: LugarMapa, nivel: 2 | 3, enNave: (x: number, z: number) => boolean): boolean {
  const s2 = escenaS2(a.id) !== "nave" || enNave(a.centre.x, a.centre.z);
  return nivel === 2 ? s2 : !s2;
}

/** The areas of a sanctuary's Mapa: its own (`delNivel`), less what it has retired (D118 in the 3). */
export function areasDelMapa<A extends LugarMapa>(areas: readonly A[], nivel: 2 | 3, enNave: (x: number, z: number) => boolean, retirada: (id: string) => boolean = () => false): A[] {
  return areas.filter((a) => delNivel(a, nivel, enNave) && !retirada(a.id));
}
