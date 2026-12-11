import { LOBES, onMovedCap } from "./site";
import { GALLINA_L } from "@modules/fauna/data/morfologia/cerdo";

/**
 * THE HENS OF THE LAND ISLAND (T63, D67; D93: the pig's oak wood and nest are gone, docs/design/cerdo-gigante.md).
 * Berón 2026-12-11 09:02: «el nido y anillo de robles nunca fue parte de lo planeado, se puede retirar». At the
 * anaconda's scale the pig is 217 m at birth and swims the sea (domain/cerdo-miembro.ts); its hens stay on the tundra
 * of the land island: they forage round its middle by day and sleep huddled together on the ground at night, by the
 * island's birch grove. Real: feral flocks of 4–30 round one cock (Nicol 2015); the red junglefowl roosts off the ground
 * where it can (Wikipedia, Red junglefowl): here, with no trees big enough for them, on the ground (ficción).
 */
const TUNDRA = LOBES.find((l) => l.name === "Isla:Tundra")!;

/** The island's grove of mountain birches (Cold Sanctuary's BuildIceFlora: six in a ring of 16 m; data/paisaje.ts). */
export const ARBOLEDA = { ...onMovedCap(-125, -165), r: 30 } as const;

/** How many and how big: 40 times a real hen (ficción, as the masters' giant forms), 18 m. */
export const GALLINAS = 8;
export const GALLINA_ESCALA = 40;
export const GALLINA_M = GALLINA_L * GALLINA_ESCALA;

/** Where they forage (the tundra's middle, a loop each) and where they sleep (huddled by the birch grove). */
export const CORRAL = { x: TUNDRA.x, z: TUNDRA.z, r: TUNDRA.r * 0.55 } as const;
export const DORMIDERO = (() => {
  const dx = CORRAL.x - ARBOLEDA.x;
  const dz = CORRAL.z - ARBOLEDA.z;
  const d = Math.hypot(dx, dz) || 1;
  return { x: ARBOLEDA.x + (dx / d) * (ARBOLEDA.r + 25), z: ARBOLEDA.z + (dz / d) * (ARBOLEDA.r + 25) };
})();
