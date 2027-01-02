import type { PoderGuardian } from "../domain/poder";

/**
 * THE POWER OF EACH GUARDIAN (docs/design/poder-guardianes.md): its light, its bolts or rings and its ghosts, each one
 * something of its own zone (the places its scene has, or its real region has). By the guardian's id in the catalogue
 * (src/guardianes-catalogo.ts), and by `catastrofe-<escenario>` for those that are a natural catastrophe. Ours, over Berón's
 * order: he named clouds, rivers, rainbows, mountains, trees, lagoons, stones and tornadoes.
 */
const AMBAR = { borde: 0xffd08a, dentro: 0xc8651c } as const;
const HIELO = { borde: 0xb4e4ff, dentro: 0x2f7fe0 } as const;
const NAVE = { borde: 0xc8b8ff, dentro: 0x5a3fd0 } as const;
const PLANCTON = { borde: 0x8ff4ff, dentro: 0x1478b8 } as const;
const NUBES = { borde: 0xe4f4ff, dentro: 0x5a78e8 } as const;
const ISLA = { borde: 0xc4ffd8, dentro: 0x1f9f78 } as const;
const OASIS = { borde: 0xffc8f0, dentro: 0x9a3fd0 } as const;
const SELVA = { borde: 0xd8ff9a, dentro: 0x4a9a2a } as const;

export const PODERES = {
  "dragon-sabana": { luz: AMBAR, rayos: 5, ondas: 0, grueso: 0.07, fantasmas: ["volcan", "acacia", "kopje", "tornado", "laguna"] },
  "dragon-hielo": { luz: HIELO, rayos: 0, ondas: 4, grueso: 0.07, fantasmas: ["montana", "parhelio", "iceberg", "aurora", "iceberg"] },
  kraken: { luz: NAVE, rayos: 4, ondas: 3, grueso: 0.14, fantasmas: ["arbol", "remolino", "ola", "agujero-negro"] },
  ichthyotitan: { luz: PLANCTON, rayos: 0, ondas: 5, grueso: 0.08, fantasmas: ["volcan", "corriente", "remolino", "chimeneas"] },
  dragon: { luz: NUBES, rayos: 8, ondas: 0, grueso: 0.07, fantasmas: ["arcoiris", "nube", "montana", "nube"] },
  quetzalcoatlus: { luz: ISLA, rayos: 0, ondas: 3, grueso: 0.06, fantasmas: ["volcan", "ola", "arbol", "tornado", "laguna"] },
  "dragon-oasis": { luz: OASIS, rayos: 0, ondas: 4, grueso: 0.05, fantasmas: ["arbol", "cristales", "cascada", "laguna", "estalactitas"] },
  "tiranosaurio-colosal": { luz: SELVA, rayos: 0, ondas: 4, grueso: 0.07, fantasmas: ["arbol", "montana", "rio", "volcan", "laguna"] },
  /** (Of the 1, seen over the Amazon: she is not in the catalogue of guardians.) */
  anaconda: { luz: SELVA, rayos: 0, ondas: 2, grueso: 0.035, fantasmas: ["arbol", "rio", "nube", "arcoiris", "laguna"] },
  "catastrofe-sabana": { luz: AMBAR, rayos: 3, ondas: 0, grueso: 0.3, fantasmas: ["tornado", "kopje", "acacia", "volcan"] },
  "catastrofe-polo-dragon": { luz: HIELO, rayos: 0, ondas: 2, grueso: 0.3, fantasmas: ["iceberg", "montana", "parhelio", "aurora"] },
  "catastrofe-reino": { luz: NUBES, rayos: 5, ondas: 0, grueso: 0.3, fantasmas: ["nube", "arcoiris", "montana"] },
  "catastrofe-fondo": { luz: PLANCTON, rayos: 0, ondas: 3, grueso: 0.3, fantasmas: ["corriente", "chimeneas", "remolino", "volcan"] },
  "catastrofe-oasis": { luz: OASIS, rayos: 0, ondas: 2, grueso: 0.3, fantasmas: ["cristales", "estalactitas", "arbol", "cascada"] },
  "catastrofe-earth-medium": { luz: SELVA, rayos: 0, ondas: 2, grueso: 0.3, fantasmas: ["nube", "arbol", "montana", "rio"] },
  "catastrofe-selva": { luz: SELVA, rayos: 0, ondas: 2, grueso: 0.3, fantasmas: ["arbol", "nube", "rio", "laguna"] },
} as const satisfies Readonly<Record<string, PoderGuardian>>;
export type PoderId = keyof typeof PODERES;
/** Whose power the guardian of each sanctuary shows in a war, where another's body may stand for it. */
export const PODER_EN_GUERRA: Readonly<Record<string, PoderId>> = { sabana: "dragon-sabana", "polo-dragon": "dragon-hielo", nave: "kraken", fondo: "ichthyotitan", reino: "dragon", isla: "quetzalcoatlus", oasis: "dragon-oasis", selva: "anaconda", "earth-medium": "tiranosaurio-colosal" };
export const poderDe = (id: string): PoderGuardian | undefined => (PODERES as Readonly<Record<string, PoderGuardian>>)[id];
