import type { Reality } from "@core/reality";
import { bancosAlrededor, cellLayer, cumuloBajoPiso, estandarte, lenticulares, marDeNubes, orograficas, type CellLayer, type Cloud, type RectPlano, type Wind } from "../domain/nubes";

/**
 * THE CLOUDS OF EACH CLIMATE (D8, Berón 2026-12-08: «nubes en los santuarios 1 y 3»), real kinds with their sources:
 * Antarctica for sanctuary 1, the Karakoram of Hunza for sanctuary 3 (outside the mountain only: inside it is space).
 * Shapes: domain/nubes.ts; drawing: adapters/three/nubes.ts; docs/design/nubes.md.
 */
export type Etage = "bajo" | "medio";

export interface CloudKind {
  readonly id: string;
  readonly nombre: string;
  /** Its level (WMO étage), where it is a layer of its own. */
  readonly etage: Etage;
  readonly reality: Reality;
  readonly source: string;
}

const WMO = "WMO, International Cloud Atlas (2017)";

/** The levels in polar regions (WMO, International Cloud Atlas, «Levels», table 6), m above the sea. */
export const ETAGES_POLAR_M: Readonly<Record<Etage, { readonly min: number; readonly max: number }>> = {
  bajo: { min: 0, max: 2000 },
  medio: { min: 2000, max: 4000 },
};

export const CLOUD_KINDS: Readonly<Record<string, CloudKind>> = {
  estratocumulo: {
    id: "estratocumulo",
    nombre: "Estratocúmulos",
    etage: "bajo",
    reality: "real",
    source: `${WMO}, «Stratocumulus» (gris o blanquecino, en bancos o capas de elementos redondeados con huecos de cielo; nubes bajas, del suelo a 2 km en las regiones polares: «Levels»): https://cloudatlas.wmo.int/en/observation-of-clouds-from-aircraft-descriptions-stratocumulus.html, https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html; Bromwich et al. 2012, «Tropospheric clouds in Antarctica», Rev. Geophys. 50, RG1004 (las nubes bajas son las más frecuentes en la costa antártica y el océano Austral): https://pubs.ssec.wisc.edu/pub/view/8886`,
  },
  altoestrato: {
    id: "altoestrato",
    nombre: "Altoestratos",
    etage: "medio",
    reality: "real",
    source: `${WMO}, «Altostratus» (lámina grisácea o azulada, uniforme, que vela el sol como un vidrio esmerilado; nube media, de 2 a 4 km en las regiones polares): https://cloudatlas.wmo.int/en/observation-of-clouds-from-aircraft-descriptions-altostratus.html; Bromwich et al. 2012 (altoestratos de los frentes que llegan del océano Austral): https://pubs.ssec.wisc.edu/pub/view/8886`,
  },
  lenticular: {
    id: "lenticular",
    nombre: "Lenticulares (altocúmulos lenticulares)",
    etage: "medio",
    reality: "real",
    source: `${WMO}, «Lenticularis» y «Orographic influence on the leeward side» (lentes lisas en las crestas de las ondas de montaña, sobre la cumbre o algo a sotavento, a veces apiladas; casi quietas horas; señal de viento fuerte): https://cloudatlas.wmo.int/en/clouds-species-lenticularis.html, https://cloudatlas.wmo.int/en/orographic-influence-on-the-leeward-side.html`,
  },
  estandarte: {
    id: "estandarte",
    nombre: "Nube estandarte",
    etage: "bajo",
    reality: "real",
    source: "Schween et al. 2007, «Definition of 'banner clouds' based on time lapse movies», Atmos. Chem. Phys. 7, 2047 (pegada a sotavento de una cumbre empinada, se alarga con el viento como una bandera; Zugspitze, Cervino, Everest): https://acp.copernicus.org/articles/7/2047/2007/; Voigt y Wirth, Universidad de Maguncia, «Dynamics of orographic banner clouds»: https://www.blogs.uni-mainz.de/fb08-ipa-en/bannerwolken",
  },
  cumulo: {
    id: "cumulo",
    nombre: "Cúmulos (mediocris)",
    etage: "bajo",
    reality: "real",
    source: `${WMO}, «Cumulus» (nubes separadas y densas de contornos netos, que crecen hacia arriba en montículos como una coliflor; su base, oscura y casi horizontal) y «Mediocris» (de altura moderada): https://cloudatlas.wmo.int/en/cumulus.html, https://cloudatlas.wmo.int/en/clouds-species-mediocris.html. Que sostengan un piso, ficción (D62)`,
  },
  orografica: {
    id: "orografica",
    nombre: "Cúmulos orográficos",
    etage: "bajo",
    reality: "real",
    source: `${WMO}, «Orographic influence on the windward side» (el aire forzado a subir por la ladera de barlovento se condensa en nubes pegadas a ella, bajo la cumbre): https://cloudatlas.wmo.int/en/orographic-influences-on-the-windward-side.html`,
  },
};

/**
 * SANCTUARY 1, ANTARCTICA (real scale, 1 m = 1 m): broken stratocumulus at 1 150–1 390 m and, above, a few sheets of
 * altostratus at 2.2–2.5 km, in a tile of 6 km that repeats round her (the camera sees 5 km), drifting with the wind.
 * Over everything she reaches: the globe (624 m since T40, a sphere; 944 m in T39) and the carpets' sky way over it, the trees' crowns
 * and the map's view (420 m, tools/rendimiento-s1.mjs): `nubes.test.ts` checks it against the globe as built.
 */
export const ANTARTIDA = {
  seed: 1911,
  /** Where the wind takes the clouds, m/s (the coast's easterlies, ours as a drift: the clouds move slowly across). */
  drift: { x: -4, z: 1.5 } as Wind,
  layers: [
    { kind: "estratocumulo", count: 22, half: 3000, base: 1150, thick: 240, width: [450, 800], puffs: [5, 7], shade: [0.72, 1] },
    { kind: "altoestrato", count: 6, half: 3000, base: 2200, thick: 260, width: [1100, 1600], puffs: [2, 3], shade: [0.8, 0.9] },
  ] as readonly CellLayer[],
} as const;

/** Sanctuary 1's sky: its layers of cells (in the tile round (0, 0): the drawing repeats it round her). */
export const cieloAntartida = (): Cloud[] => ANTARTIDA.layers.flatMap((L, i) => cellLayer(ANTARTIDA.seed + i, L));

/**
 * SANCTUARY 3, THE KARAKORAM (the island's mountain: 1 m of height = 9 m of real slope, data/bioma-island.ts): the
 * westerlies blow over the summit (Kapnick et al. 2014, Nature Geoscience 7, 834: the Karakoram's snow comes in winter
 * with the westerly disturbances; https://pubs.usgs.gov/publication/70185703), so the orographic clouds hug the west
 * (windward) slope, the banner streams east from the summit and the lenses stand above it, a little east. Sizes are the
 * real ones over 9, like the mountain. Ours as a still picture: no drift (lenticulars and banners stay put while the
 * wind lasts).
 */
export const KARAKORUM = {
  seed: 5080,
  wind: { x: 1, z: -0.15 } as Wind,
  lenticular: { count: 3, above: 75, gap: 26, length: 360, width: 190, thick: 22, downwind: 110 },
  estandarte: { length: 300, thick: [22, 80] as const, puffs: 8 },
  cumulo: {
    id: "cumulo",
    nombre: "Cúmulos (mediocris)",
    etage: "bajo",
    reality: "real",
    source: `${WMO}, «Cumulus» (nubes separadas y densas de contornos netos, que crecen hacia arriba en montículos como una coliflor; su base, oscura y casi horizontal) y «Mediocris» (de altura moderada): https://cloudatlas.wmo.int/en/cumulus.html, https://cloudatlas.wmo.int/en/clouds-species-mediocris.html. Que sostengan un piso, ficción (D62)`,
  },
  orografica: { count: 5, from: 170, to: 330, spread: 0.6, clear: 18, width: [90, 150] as const, thick: 46, puffs: [4, 5] as const },
} as const;

/** Sanctuary 3's sky round its summit (world m), over its ground (`groundAt`, world m). */
export function cieloKarakorum(peak: { x: number; y: number; z: number }, groundAt: (x: number, z: number) => number): Cloud[] {
  const K = KARAKORUM;
  return [...orograficas(K.seed, peak, K.wind, groundAt, K.orografica), estandarte(K.seed + 1, peak, K.wind, K.estandarte), ...lenticulares(peak, K.wind, K.lenticular)];
}

/**
 * SANCTUARY 3 OVER THE CLOUDS (D62, T62; Berón 2026-12-11: «sanctuary3 debería ser temática de aire… pasamos los pisos a
 * sus propias nubes, y los edificios árbol y demás estructuras que veo sobre el mar también deben migrarse a nubes»):
 * - each floor on a CUMULUS of its own (`cumulo`): its flat top at the floor, ~70–95 m deep (the mountain's 1:9, as the
 *   Karakoram's clouds: a mediocris of 0,6–0,9 km);
 * - the sea drawn as the top of a SEA OF CLOUDS (stratocumulus seen from above, `estratocumulo`: the sea's plane white
 *   with low lumps over it, to the horizon) and BANKS of it hugging every base on the sea (the tree-buildings' caps, the
 *   park, the dock, the crew pad, the glacier), never over their decks.
 * Kinds real (WMO); their places and that they hold her, ours (ficción). One draw call with the Karakoram's (still).
 */
export const SOBRE_LAS_NUBES = {
  seed: 6220,
  /** The floors' cumulus: their depth (min, max), m. */
  cumulo: { thick: [70, 95] as const },
  /** The sea of clouds' lumps: how many, how far round (m), how high over the sea at most and how wide. */
  mar: { count: 110, half: 4200, alto: 9, width: [140, 320] as const },
  /** The banks round each base: how high over the sea at most, how far from its edge. */
  bancos: { alto: 8, aparte: 3 },
} as const;

/**
 * The 3's clouds over the sea of clouds (world m): a cumulus under each floor (`pisos`: its middle, its floor's height,
 * the round of its top), banks round each base on the sea (`bases`), the sea's lumps clear of every island (`islas`) and
 * towering cumulus of their own depth (`torres`: the bee's cloud, D64).
 */
export function cieloSobreLasNubes(pisos: readonly { readonly x: number; readonly y: number; readonly z: number; readonly r: number }[], bases: readonly RectPlano[], islas: readonly RectPlano[], marY: number, torres: readonly { readonly x: number; readonly y: number; readonly z: number; readonly r: number; readonly grosor: number }[] = []): Cloud[] {
  const S = SOBRE_LAS_NUBES;
  const [t0, t1] = S.cumulo.thick;
  return [
    ...pisos.map((p, i) => cumuloBajoPiso(S.seed + i, p, p.r, t0 + ((i * 7) % (t1 - t0 + 1)))),
    // D64: towering cumulus (cumulus congestus) of their own depth, as the bee's cloud: the same shape, deeper.
    ...torres.map((t, i) => cumuloBajoPiso(S.seed + 300 + i, t, t.r, t.grosor)),
    ...bases.flatMap((b, i) => bancosAlrededor(S.seed + 100 + i, b, { y: marY, alto: S.bancos.alto, aparte: S.bancos.aparte })),
    ...marDeNubes(S.seed + 200, { half: S.mar.half, count: S.mar.count, y: marY, alto: S.mar.alto, width: S.mar.width }, islas),
  ];
}
