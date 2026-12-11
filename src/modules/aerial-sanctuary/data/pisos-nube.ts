import type { EsferaPisoDef } from "./pisos-esfera";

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
 * Where (nuestro): a ring of 800 m round a point of the sea south of the Isla de las alturas (`CENTRO_NUBES`), clear of
 * every island and of the crew pad, under the mountain's summit (520 m: it is seen from every floor) and over every
 * building of the islands; each floor at its cloud's top, between 330 and 400 m (the cumulus field's tops differ, their
 * bases are level: `pisos-nube.test.ts`). Each building's floors together: Entrenamiento, the Campos and Ciencias to the
 * east, Servicios and Producción to the west; the crown (the residence and the classroom) to the north, nearest the
 * mountain's apron (where one takes off from the islands: montana.ts, «entrenamiento:despegue»), and the special floor, the biggest, alone to the south.
 */

/** The middle of the ring of clouds on the plan (world m) and its radius, m. */
export const CENTRO_NUBES = { x: 1350, z: -1500 } as const;
export const RING_NUBES_M = 800;

/** The rules of a floor's cloud (nuestro). */
export const NUBE_PISO = {
  /** Its flat top round the floor, past the floor's farthest corner, m (walked on: the floor's area). */
  margen: 14,
  /** The middle of the ball a flight goes round (and whose porch it leaves by), over the floor, m. */
  hondo: 12,
  /** Its body under the top (a cumulus mediocris' depth over 9, like the mountain: ~0,6–0,9 km real), m. */
  grosor: [70, 95] as const,
} as const;

const floorOf = (tower: string, piso: number, az: number, y: number): EsferaPisoDef => ({ id: `${tower}:piso-${piso + 1}`, tower, piso, az, rH: RING_NUBES_M, y: y + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo });

/** Each floor's height (its cloud's top), m over the sea: between 330 and 400, as the field's tops differ (nuestro). */
const alto = (i: number): number => 330 + ((i * 37) % 70);
/** `n` azimuths spread evenly from `a0` to `a1`, degrees. */
const arco = (a0: number, a1: number, n: number): number[] => Array.from({ length: n }, (_, i) => a0 + ((a1 - a0) * i) / Math.max(1, n - 1));

const ESTE = arco(298, 428, 10);
const OESTE = arco(112, 242, 8);

/** Every floor on its cloud (nuestro, T62): the same floors as `ESFERAS_PISO`, round `CENTRO_NUBES`. */
export const PISOS_NUBE: readonly EsferaPisoDef[] = [
  // East (from the south-east up to the north-east): Entrenamiento, the Campos, Ciencias.
  ...[0, 1, 2, 3].map((i) => floorOf("entrenamiento", i, ESTE[i]!, alto(i))),
  ...[0, 1, 2, 3].map((i) => floorOf("campos", i, ESTE[4 + i]!, alto(4 + i))),
  ...[0, 1].map((i) => floorOf("ciencias", i, ESTE[8 + i]!, alto(8 + i))),
  // North, nearest the mountain's apron: the crown of Ciencias with its castles (the residence and the classroom).
  { id: "ciencias:cima", tower: "ciencias", cima: true, az: 90, rH: RING_NUBES_M, y: 360 + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo },
  // West (from the north-west down to the south-west): Servicios and Producción.
  ...[0, 1, 2, 3, 4].map((i) => floorOf("servicios", i, OESTE[i]!, alto(10 + i))),
  ...[0, 1, 2].map((i) => floorOf("produccion", i, OESTE[5 + i]!, alto(15 + i))),
  // South: the training's special floor (all its rooms on one platform), its front to the middle.
  { id: "astronautas:piso-especial", tower: "astronautas", especial: true, az: 270, rH: RING_NUBES_M + 60, y: 340 + NUBE_PISO.hondo, hondo: NUBE_PISO.hondo },
];

/** How far the clouds' sky reaches round the ring's middle (flights stay within it), m. */
export const CIELO_NUBES = { r: 3200, minY: 25 } as const;

/** Is (x, z) among the floors' clouds (the ring and 200 m round it: clear of the mountain and the crew pad)? Their life is drawn there with the islands. */
export const enLasNubes = (x: number, z: number): boolean => Math.hypot(x - CENTRO_NUBES.x, z - CENTRO_NUBES.z) < RING_NUBES_M + 200;

/**
 * THE BEE'S CLOUD (D64, T65; Berón 2026-12-11: «los insectos gigantes pertenecen al aire por lo cual se quedan en
 * sanctuary3, ahora la abeja pasaría a nacer en una nube»): a towering cumulus (cumulus congestus, WMO: its tops rise
 * well over its base, «cauliflower» towers) at the ring's middle, where every floor sees it (as the comb was seen from
 * every gate, D13). Her brood cell is inside it, unseen; she comes out of it and rests and sleeps clinging to its
 * flank, never on the ground (D20). Its middle on the plan, its top and depth, and the radius of its flank (her place),
 * m. FICCIÓN (nuestro), as the floors' clouds that hold them; the kind, real.
 */
export const NUBE_ABEJA = {
  x: CENTRO_NUBES.x,
  z: CENTRO_NUBES.z,
  /** Its flat-ish top, over the floors (330–400 m) and under the mountain's summit (520 m). */
  cima: 480,
  /** Its depth: a congestus is deeper than it is wide. */
  grosor: 280,
  /** Its body's radius (its lumps bulge past it). */
  r: 110,
  /** Where the bees cling: their flank's radius, and the first one's azimuth and height under the top. */
  flanco: 118,
  reposoAz: 70,
  reposoBajoCima: 100,
  /** The cell's mouth: its azimuth (to the crown, the floor nearest the take-off) and how far in from the flank. */
  bocaAz: 90,
  bocaDentro: 30,
  source: "nuestro (D64, T65); la clase de nube, real: WMO, International Cloud Atlas (2017), Cumulus congestus",
} as const;
