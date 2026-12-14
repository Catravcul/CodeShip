import { radioCubierta, type EsferaPisoDef } from "./pisos-esfera";
import type { Burbuja } from "../domain/vuelo-esferas";
import { BIOME_ISLAND, MOUNTAIN } from "./bioma-island";
import { contornoNubeRedonda } from "@modules/nubes/domain/nubes";

/**
 * THE FLOORS ON THEIR OWN CLOUDS (D62, T62; Berón 2026-12-11: «sanctuary3 debería ser temática de aire, de modo que pasa a
 * desarrollarse sobre las nubes, así que quitamos el interior de la montaña y pasamos los pisos a sus propias nubes»).
 * In sanctuary 3 there is no hall inside the mountain any more (the hall, with its spheres, went to sanctuary 2: D61):
 * the same floors (each floor of sanctuary 1's buildings as it is, the crown of Ciencias with its castles and the
 * training's special floor) float in the 3's sky, each on a cumulus of its own, with no glass: the cloud's flat top
 * round the floor is walked on (it holds her: ficción) and its edge stops her as an island's does (montana.ts
 * `dropLimit`, 10 m); one flies to it (the spell «Volar», or «Ir»: application/ruta-volando.ts) and lands on its LANDING,
 * on the side that faces the ring's middle. The same placer as the spheres' (pisos-esfera.ts `placerEsferas`, sanctuary
 * 1's `buildTowers`), with these places: the 2 keeps `ESFERAS_PISO`. FICCIÓN (nuestro); the clouds under them are real
 * kinds (nubes/data/nubes.ts `cumulosDePisos`).
 *
 * Where (nuestro; D73, T67): a crown of 640 m round the summit of the Isla de las alturas (`CENTRO_NUBES`), its floors
 * between 400 and 470 m, just under the summit (520 m), each on its cumulus; the landing on the side that faces the
 * summit. T62 had put them in a ring of 800 m over the sea south of the island, at 330–400 m, and the sea of clouds
 * round it: Berón did not ask for that (D76: the sea is water again). The structures that stood on the sea, a second
 * ring further out and lower (`NUBES_ESTRUCTURAS`, colossal clouds for the big ones), and the runway on a roll cloud to
 * the north (`NUBE_PISTA`).
 */

/**
 * D73 (T67, Berón 2026-12-11: «las nubes deben estar todas alrededor de la punta de la montaña»): the ring's middle is
 * the summit of the Isla de las alturas (data/bioma-island.ts: the island's centre plus its peak), and its radius, m.
 */
export const CENTRO_NUBES = { x: BIOME_ISLAND.centre.value.x + MOUNTAIN.value.peak.x, z: BIOME_ISLAND.centre.value.z + MOUNTAIN.value.peak.z } as const;
export const RING_NUBES_M = 640;

/** The rules of a floor's cloud (nuestro). */
export const NUBE_PISO = {
  /** Its flat top round the floor, past the floor's farthest corner, m (walked on: the floor's area). */
  margen: 14,
  /** The middle of the ball a flight goes round (and whose porch it leaves by), over the floor, m. */
  hondo: 12,
  /** Its body under the top (a cumulus mediocris' depth over 9, like the mountain: ~0,6–0,9 km real), m. */
  grosor: [70, 95] as const,
} as const;

/** The floors' heights (their clouds' tops), m over the sea: a crown just under the summit (520 m), 400 to 470. */
export const ALTO_PISOS = { min: 400, max: 470 } as const;

const floorOf = (tower: string, piso: number, az: number, y: number): EsferaPisoDef => ({ id: `${tower}:piso-${piso + 1}`, tower, piso, az, rH: RING_NUBES_M, y: y + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo });

/** Each floor's height (its cloud's top): zigzag between `ALTO_PISOS.min` and `max`, as a cumulus field's tops differ (nuestro). */
const alto = (i: number): number => ALTO_PISOS.min + ((i * 37) % (ALTO_PISOS.max - ALTO_PISOS.min));

/**
 * The crown of clouds round the summit, in order round it (counter-clockwise seen from above, from the south): each place
 * with the radius its cloud takes at the drawing scale 1,5 (the widest), m. The crown of Ciencias (the residence and the
 * classroom) to the south, in front of the apron where one takes off (montana.ts «entrenamiento:despegue»), and the
 * bee's cloud beside it; then Entrenamiento, the Campos and Ciencias to the east, the special floor (the biggest) to the
 * north, Servicios and Producción to the west.
 */
const CORONA: readonly { readonly id: string; readonly r: number }[] = [
  { id: "ciencias:cima", r: 93 },
  // The bee's: its flank (118 m) and two of her lengths (~86 m) round it, where the bees cling and fly out (D64).
  { id: "nube-abeja", r: 290 },
  ...[1, 2, 3, 4].map((n) => ({ id: `entrenamiento:piso-${n}`, r: 58 })),
  ...[1, 2, 3, 4].map((n) => ({ id: `campos:piso-${n}`, r: 58 })),
  ...[1, 2].map((n) => ({ id: `ciencias:piso-${n}`, r: 58 })),
  { id: "astronautas:piso-especial", r: 194 },
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `servicios:piso-${n}`, r: n <= 3 ? 69 : 58 })),
  ...[1, 2, 3].map((n) => ({ id: `produccion:piso-${n}`, r: 58 })),
];
/** Each place's azimuth (degrees from east towards north): side by side, the room left over shared out, the first at 270 (south). */
export const AZ_CORONA: ReadonlyMap<string, number> = (() => {
  const w = CORONA.map((q) => (2 * Math.asin(Math.min(1, (q.r + 15) / RING_NUBES_M)) * 180) / Math.PI);
  const extra = (360 - w.reduce((s, x) => s + x, 0)) / CORONA.length;
  const m = new Map<string, number>();
  let a = 270;
  CORONA.forEach((q, i) => {
    if (i) a += (w[i - 1]! + w[i]!) / 2 + extra;
    m.set(q.id, a % 360);
  });
  return m;
})();
const az = (id: string): number => AZ_CORONA.get(id)!;

/** Every floor on its cloud round the summit (nuestro, T62, T67): the same floors as `ESFERAS_PISO`. */
export const PISOS_NUBE: readonly EsferaPisoDef[] = [
  ...[0, 1, 2, 3].map((i) => floorOf("entrenamiento", i, az(`entrenamiento:piso-${i + 1}`), alto(i))),
  ...[0, 1, 2, 3].map((i) => floorOf("campos", i, az(`campos:piso-${i + 1}`), alto(4 + i))),
  ...[0, 1].map((i) => floorOf("ciencias", i, az(`ciencias:piso-${i + 1}`), alto(8 + i))),
  { id: "ciencias:cima", tower: "ciencias", cima: true, az: az("ciencias:cima"), rH: RING_NUBES_M, y: 450 + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo },
  ...[0, 1, 2, 3, 4].map((i) => floorOf("servicios", i, az(`servicios:piso-${i + 1}`), alto(10 + i))),
  ...[0, 1, 2].map((i) => floorOf("produccion", i, az(`produccion:piso-${i + 1}`), alto(15 + i))),
  { id: "astronautas:piso-especial", tower: "astronautas", especial: true, az: az("astronautas:piso-especial"), rH: RING_NUBES_M, y: 420 + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo },
];

/**
 * D139 (T106; Berón 2026-12-14: «todos los pisos deben distribuirse en edificios-árbol que también sean molinos o que sea
 * el lanza cohetes»): the kingdom's floors no longer float on their own (`PISOS_NUBE`, D62–D113: kept as history); each
 * is on the trunk of a MOLINO-ÁRBOL (data/molinos-arbol.ts), sanctuary 1's building with its rotor on its west face.
 * Where they stand (nuestro): a ring of `RING_MOLINOS_M` round the summit, over the sea (the island's coast is 390–940 m
 * from the summit: their bases are on the sea, as every tree-building's), on its northern half, from the east-south-east
 * round to the west-north-west (0° to 156°), `MOLINOS_REINO[i].az` (degrees from east towards north). The southern half keeps the
 * structures (`NUBES_ESTRUCTURAS`, 1 050 m) and the launch pad, ≥ 300 m from every molino (Cold Sanctuary's
 * `LaunchHeightRule.MinDistance`); 26° apart: ~450 m between trunks (1,45 rotors: their discs never meet). The old crown
 * (640 m), free: the room left for what comes from sanctuary 6 (T107).
 */
export const RING_MOLINOS_M = 1000;
export interface SitioMolinoDef {
  /** Its id: sanctuary 1's tree it is (its floors), or `molino-<n>` for a molino with only its upkeep floors. */
  readonly id: string;
  readonly building: string;
  readonly az: number;
}
export const MOLINOS_REINO: readonly SitioMolinoDef[] = [
  { id: "ciencias", building: "Ciencias", az: 0 },
  { id: "servicios", building: "Servicios", az: 26 },
  { id: "entrenamiento", building: "Entrenamiento", az: 52 },
  { id: "campos", building: "Árbol de los Campos", az: 78 },
  { id: "molino-1", building: "Molino-árbol 1", az: 104 },
  { id: "produccion", building: "Producción", az: 130 },
  { id: "molino-2", building: "Molino-árbol 2", az: 156 },
];
/** A molino's trunk on the plan, world m. */
export const sitioMolino = (id: string): { x: number; z: number } => {
  const a = (MOLINOS_REINO.find((m) => m.id === id)!.az * Math.PI) / 180;
  return { x: CENTRO_NUBES.x + RING_MOLINOS_M * Math.cos(a), z: CENTRO_NUBES.z + RING_MOLINOS_M * Math.sin(a) };
};
/**
 * T107's room (nuestro, D139): the old crown of floors round the summit, now empty, and the two free floors of the
 * launch pad's columns (data/lanzacohetes.ts). Its middle and radius on the plan, world m (the bee's sphere is outside it).
 */
export const SITIO_LIBRE_T107 = { x: CENTRO_NUBES.x, z: CENTRO_NUBES.z, r: RING_NUBES_M + 60, alto: [380, 480] as const } as const;

/** How far the clouds' sky reaches round the summit (flights stay within it), m; its floor over the sea; the cruise over the summit (flights that would meet the mountain or the bee's cloud go up to it, across and down), m. */
export const CIELO_NUBES = { r: 3200, minY: 25, crucero: 570 } as const;

/** The band of the crown round its radius, m (each floor's cloud within it), and the lowest of its clouds' tops, m. */
const BANDA_CORONA = { ancho: 260, bajo: 300 } as const;
/**
 * Is (x, z) among the floors (since D139 the molinos' ring round the summit, `BANDA_CORONA.ancho` m to each side of its radius)?
 * With `y`, also over the mountain's slopes under it (over `BANDA_CORONA.bajo` m): the floors' life is drawn there.
 */
export const enLasNubes = (x: number, z: number, y?: number): boolean => Math.abs(Math.hypot(x - CENTRO_NUBES.x, z - CENTRO_NUBES.z) - RING_MOLINOS_M) < BANDA_CORONA.ancho && (y === undefined || y > BANDA_CORONA.bajo);

/**
 * D74 (T67, Berón 2026-12-11: «los edificio-árbol se supone que se desmontan, y sus pisos que no estén vacíos pasan a
 * nubes… la pista de aterrizaje también es una construcción, ¿no? De modo que también pasa a una nube; podemos tener
 * nubes colosales para estructuras grandes»): what stood on the sea, each on a cloud of its own in a second ring round
 * the summit, outside the floors' crown and lower (the biggest, the lowest and deepest): the launch cap with its pad
 * (the Electron on it, where its tree's trunk was), the energy park's cap, the air dock, the crew pad (the Falcon 9),
 * and the two control rooms that were the trees' only floors with something on them. Its middle on the ring (azimuth,
 * as the crown's), its top over the sea and its depth, m. Colossal clouds (cumulus congestus and cumulonimbus calvus,
 * WMO) for the caps and the crew pad: their size over 9 like the mountain's (a calvus ~2–3 km wide and deep). FICCIÓN
 * (nuestro) that they hold them; the kinds, real.
 */
export const RING_ESTRUCTURAS_M = 1050;
export type NubeEstructuraId = "lanzadera" | "parque" | "muelle" | "plataforma" | "lanzadera-control" | "parque-control" | "recepcion";
export const NUBES_ESTRUCTURAS: Readonly<Record<NubeEstructuraId, { readonly az: number; readonly cima: number; readonly grosor: number; readonly colosal: boolean; readonly label: string; readonly r?: number }>> = {
  parque: { az: 185, cima: 330, grosor: 240, colosal: true, label: "Parque energético" },
  "parque-control": { az: 212, cima: 385, grosor: 90, colosal: false, label: "Control de energía" },
  muelle: { az: 232, cima: 380, grosor: 85, colosal: false, label: "Muelle aéreo" },
  lanzadera: { az: 255, cima: 360, grosor: 170, colosal: true, label: "Lanzadera de cohetes" },
  // The launch control at more than 300 m from the Electron (Cold Sanctuary's rule; Rocket Lab's own range is wider).
  "lanzadera-control": { az: 292, cima: 390, grosor: 90, colosal: false, label: "Control de misión de la lanzadera" },
  plataforma: { az: 325, cima: 345, grosor: 190, colosal: true, label: "Plataforma de tripulación" },
  // D140 (T107): the Starship tower of the launch pad, ≥ 300 m from everything. D144 (T109): out on this ring, between the
  // launch pad and the Electron's cap, so that its columns come up from the sea (inside the old crown, 500 m from the
  // summit, they stood on the island's slope); nuestro.
  recepcion: { az: 290, cima: 345, grosor: 190, colosal: true, label: "Torre de la Starship (recepción del 6)" },
};
/** A structure's cloud's middle on the plan, world m. */
export const centroEstructura = (id: NubeEstructuraId): { x: number; z: number } => {
  const a = (NUBES_ESTRUCTURAS[id].az * Math.PI) / 180;
  const r = NUBES_ESTRUCTURAS[id].r ?? RING_ESTRUCTURAS_M;
  return { x: CENTRO_NUBES.x + r * Math.cos(a), z: CENTRO_NUBES.z + r * Math.sin(a) };
};
/**
 * The glacier's blue-ice runway (3 km, Union Glacier's) and its apron with the Il-76MDK, on a ROLL CLOUD (WMO 2017:
 * the species volutus, a long horizontal tube detached from other clouds; the Morning Glory of the Gulf of Carpentaria
 * is up to 1 000 km long and 1–2 km deep): tangent to the crown to the north of the summit, its west end over the glacier (which is
 * ice, not a construction: it stays on the sea with its camp, its meteorite field and the survival site). Its middle
 * north of the summit, its top over the sea and its depth, m; it runs east–west as the runway did.
 */
export const NUBE_PISTA = { norte: 1300, cima: 340, grosor: 110, margen: 22, source: "nuestro (D74, T67); la clase de nube, real: WMO, International Cloud Atlas (2017), «Volutus»: https://cloudatlas.wmo.int/en/clouds-species-volutus.html; Morning Glory, golfo de Carpentaria (Australian Bureau of Meteorology)" } as const;
export const centroPista = (): { x: number; z: number } => ({ x: CENTRO_NUBES.x, z: CENTRO_NUBES.z + NUBE_PISTA.norte });

/**
 * THE BEE'S CLOUD (D64, T65; Berón 2026-12-11: «los insectos gigantes pertenecen al aire por lo cual se quedan en
 * sanctuary3, ahora la abeja pasaría a nacer en una nube»): a towering cumulus (cumulus congestus, WMO: its tops rise
 * well over its base, «cauliflower» towers) in the crown round the summit (D73, T67; at the ring's middle until then),
 * beside the crown of Ciencias, taller than every floor's cloud. Her brood cell is inside it, unseen; she comes out of
 * it and rests and sleeps clinging to its flank, never on the ground (D20). Its middle on the plan, its top and depth,
 * and the radius of its flank (her place), m. FICCIÓN (nuestro), as the floors' clouds that hold them; the kind, real.
 */
// D139 (T106): beside the crown of Ciencias, now on the top of its molino: 150 m further out on the same azimuth (away
// from its rotor, on the west face, and from the ring's middle), nuestro.
const AZ_ABEJA = (MOLINOS_REINO.find((m) => m.id === "ciencias")!.az * Math.PI) / 180;
const R_ABEJA = RING_MOLINOS_M + 150;
const XZ_ABEJA = { x: CENTRO_NUBES.x + R_ABEJA * Math.cos(AZ_ABEJA), z: CENTRO_NUBES.z + R_ABEJA * Math.sin(AZ_ABEJA) };
export const NUBE_ABEJA = {
  x: XZ_ABEJA.x,
  z: XZ_ABEJA.z,
  /** Its flat-ish top, over the floors (400–470 m) and under the mountain's summit (520 m). */
  cima: 500,
  /** Its depth: a congestus is deeper than it is wide. */
  grosor: 280,
  /** Its body's radius (its lumps bulge past it). */
  r: 110,
  /** Where the bees cling: their flank's radius, and the first one's azimuth (out, to the open sky) and height under the top. */
  flanco: 118,
  // (A quarter round from its mouth, as before D139: her way out of the cell to her place never crosses the sphere.)
  reposoAz: Math.round((AZ_ABEJA * 180) / Math.PI) + 90,
  reposoBajoCima: 100,
  /** The cell's mouth: its azimuth (to the crown of Ciencias, the floor nearest the take-off) and how far in from the flank. */
  bocaAz: (AZ_ABEJA * 180) / Math.PI + 180,
  bocaDentro: 30,
  source: "nuestro (D64, T65); la clase de nube, real: WMO, International Cloud Atlas (2017), Cumulus congestus",
} as const;

/** The depth of the `i`-th floor's cumulus (in the floors' order), m: as the sky draws it (nubes/data/nubes.ts cieloSobreLasNubes). */
export const grosorNubePiso = (i: number): number => NUBE_PISO.grosor[0] + ((i * 7) % (NUBE_PISO.grosor[1] - NUBE_PISO.grosor[0] + 1));

/**
 * THE FLOORS' CLOUD BODIES, WHAT A FLIGHT GOES ROUND (D103, T80; relevo de T62: «los vuelos rozan el cuerpo de la nube de
 * un piso: su bola es la de su cima»): under each floor's bubble, a ball without a door as big as its cumulus (its body's
 * lumps reach ~0,78 of its top's radius out, and its depth down), its top just under the floor; the flights go round it
 * (domain/vuelo-esferas.ts caminoDeVuelo) instead of through the cloud.
 */
export function cuerposDeNube(esferas: readonly { readonly burbuja: Burbuja; readonly suelo: number; readonly def: { readonly id: string } }[]): Burbuja[] {
  return esferas.map((e, i) => {
    const r = Math.max(0.78 * radioCubierta(e.burbuja, e.suelo), grosorNubePiso(i) / 2);
    return { id: `nube:${e.def.id}`, c: { x: e.burbuja.c.x, y: e.suelo - 1 - r, z: e.burbuja.c.z }, r, puerta: { c: { x: 0, y: -1e6, z: 0 }, r: 0, out: { x: 0, z: 1 } } };
  });
}

/**
 * D105 (T84, Berón 2026-12-11 18:19: «los anillos de pisos del 3 pasan a ser nubes»): each floor's cloud top was a flat
 * white disc round its deck (from afar, a ring round every floor, with the plate's edge): now it is a cloud's top, its edge
 * in round lumps (`LOBULO_CIMA` of its radius) over its cumulus's rim of lumps (nubes.ts `cumuloBajoPiso`). Its deck all
 * inside; the clouds of the structures round the summit, the same.
 */
export const LOBULO_CIMA = 0.3;
export const cimaDeNube = (c: { readonly x: number; readonly z: number }, r: number, i: number): { x: number; z: number }[] => contornoNubeRedonda(c, r, LOBULO_CIMA * r, 7 + i);
