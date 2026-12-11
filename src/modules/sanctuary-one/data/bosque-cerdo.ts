import { LOBES, onMovedCap } from "./site";
import { ADULTO_M, ESCALA } from "../domain/cerdo";
import { GALLINA_L } from "@modules/fauna/data/morfologia/cerdo";

/**
 * THE OAK WOOD OF THE GIANT PIG (T63; Berón 2026-12-11, D67; docs/design/cerdo-gigante.md): the land equivalent of the
 * octopus' water globe. Where the octopus was born from an egg hanging in a sphere of water, slept in it and went out to
 * the sea, the pig is born in a nest of branches and grass in the middle of a ring of giant oaks on the land island,
 * sleeps in it, and goes out by land; its hens forage round it by day and roost in the oaks at night.
 *
 * Real: sows build a nest of grass and branches before farrowing, and pigs sleep in nests (Jensen 1986, Applied Animal
 * Behaviour Science 16: 131); oak woods are their land (the montanera: they fatten on acorns under the oaks; the
 * dehesa); hens descend from the red junglefowl, which roosts in trees at night (Wikipedia, Red junglefowl).
 * Ficción (D67): a wood on the tundra island, and its size: the pig 40 times a real one, the oaks 70 m (a real oak
 * reaches 25–35 m; one 40 times bigger would not fit on the island), the hens 18 m.
 */
const TUNDRA = LOBES.find((l) => l.name === "Isla:Tundra")!;

export interface Roble {
  readonly x: number;
  readonly z: number;
  /** Height to the top of the crown and the crown's radius (m). */
  readonly alto: number;
  readonly copa: number;
  /** The height of its lowest strong branch, where the hens roost (m). */
  readonly rama: number;
}

/** The nest in the wood's middle (the centre of the island's tundra), its radius: the grown pig lying curled fits. */
export const NIDO = { x: TUNDRA.x, z: TUNDRA.z, r: ADULTO_M * 0.62 } as const;

/**
 * The island's grove of mountain birches (Cold Sanctuary's BuildIceFlora: six in a ring of 16 m; data/paisaje.ts) falls
 * at the wood's south edge: it stays, as part of the wood, and no oak stands in it (`ARBOLEDA.r`: its ring and crowns).
 */
export const ARBOLEDA = { ...onMovedCap(-125, -165), r: 30 } as const;

/** The oaks grow with the pig (D85): they were made for it at ×40 (64–76 m), now `ESCALA` / 40 times that. */
const K_ROBLE = ESCALA / 40;
/** The oaks: a ring round the nest, each a little different (ours), but none in the birch grove. */
export const ROBLES: readonly Roble[] = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2 + 0.3;
  const r = NIDO.r + (18 + (i % 2) * 4) * K_ROBLE;
  const alto = (64 + ((i * 7) % 5) * 3) * K_ROBLE;
  return { x: NIDO.x + Math.cos(a) * r, z: NIDO.z + Math.sin(a) * r, alto, copa: (15 + (i % 3) * 2) * K_ROBLE, rama: alto * 0.42 };
}).filter((o) => Math.hypot(o.x - ARBOLEDA.x, o.z - ARBOLEDA.z) > ARBOLEDA.r);

/** The hens with it (ours: a small flock, as feral flocks of 4–30 round one cock; Nicol 2015). Their scale is the pig's. */
export const GALLINAS = 8;
export const GALLINA_M = GALLINA_L * ESCALA;

/** The wood as an area (Mapa / Áreas): where it is and what it holds. */
export const BOSQUE_AREA = "tierra:bosque-cerdo";
export const BOSQUE = {
  id: BOSQUE_AREA,
  label: "El robledal del cerdo",
  desc: `Un anillo de ${ROBLES.length} robles gigantes (y la arboleda de abedules de la isla) en la isla de tierra con el nido de hierba y ramas del cerdo gigante en medio: en él crece el embrión dentro de su bolsa, nace el lechón y duermen los cerdos; alrededor escarban sus ${GALLINAS} gallinas, que de noche duermen en las ramas`,
  x: NIDO.x,
  z: NIDO.z,
} as const;

/** Between two oaks, just outside the nest (`k`: after the k-th oak), at `extra` m past the nest's edge. */
const entreRobles = (k: number, extra: number) => {
  const a = (k + 0.5) * ((Math.PI * 2) / 7) + 0.3;
  return { x: NIDO.x + Math.cos(a) * (NIDO.r + extra), z: NIDO.z + Math.sin(a) * (NIDO.r + extra) };
};
/** Where the amniotic sac lies in the nest: to the north side, away from the birches, so the pigs asleep in it never lie on it. */
export const CUNA = { x: NIDO.x, z: NIDO.z + NIDO.r * 0.55 } as const;
/** The wallow (mud), between two oaks; its radius. */
export const BARRO = { ...entreRobles(0, 20), r: 13 } as const;

/** Where its jornada takes it (land points): the nest, the wood, the gardens of the south island, the shores it watches. */
const SUR_MILPA = LOBES.find((l) => l.name === "Sur:Milpa")!;
export const PUNTOS = {
  nido: { x: NIDO.x, z: NIDO.z },
  /** Where the pigs sleep in the nest, side by side in contact (as pigs do), away from the sac. */
  camas: [0, 1, 2, 3].map((i) => ({ x: NIDO.x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 13, z: NIDO.z - 10 })),
  barro: { x: BARRO.x, z: BARRO.z },
  /** Where it learns and plays with Doménica: by the nest, between two oaks. */
  juego: entreRobles(2, 12),
  bosque: ROBLES.map((r) => ({ x: NIDO.x + (r.x - NIDO.x) * 0.8, z: NIDO.z + (r.z - NIDO.z) * 0.8 })),
  huertos: { x: SUR_MILPA.x, z: SUR_MILPA.z },
  guardia: [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + 0.8;
    return { x: TUNDRA.x + Math.cos(a) * TUNDRA.r * 0.7, z: TUNDRA.z + Math.sin(a) * TUNDRA.r * 0.7 };
  }),
} as const;
