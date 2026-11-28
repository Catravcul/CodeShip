import type { Rect } from "../domain/walk";
import type { FloorPlacer, FloorSpot } from "@modules/sanctuary-one/data/layout";
import { side } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { CROWN } from "@modules/sanctuary-one/data/castillos";
import { TREE } from "./facts";
import { INNER_HALF } from "./bioma-island";

/**
 * THE FLOORS BORN FROM THE PYRAMID'S WALLS (docs/design/montana-hueca.md, edificios-y-pisos.md E2 and E17; Berón
 * 2026-11-28: «los pisos se deben pasar a nacer directamente de las paredes de la pirámide y los edificios vuelven a
 * reemplazarse por árboles colosales que sirven de columnas, recuerda la regla de no perder cosas, en este caso los
 * pisos se mantienen y también las reglas de separación para crear mínimos»). FICCIÓN: each floor of sanctuary 1's
 * buildings, as it is (its plan, its things, its ring, its braces and its carpet station), is born from one of the
 * hall's four walls as it was from its trunk's face: the wall holds it where the trunk did (its +z away from the wall,
 * into the hall). Each building keeps its floors together, in a block of its wall: two floors a level, pinwheeling
 * (Cold Sanctuary's HelixTower: none over the next one, the one above stands over the gap), 22 m a level (E4). The
 * crown of Ciencias (its giant floor with the castles) is on the west wall. The trees stay where they stood, as
 * colossal trees up to the roof (columns), without the branches and orchard tips of sanctuary 1 (Berón 2026-11-28:
 * «los árboles colosales no tienen eso»): their wisteria limbs are drawn by adapters/three/s3-giant-trees.ts.
 */

export type WallId = "n" | "s" | "e" | "w";

/** The hall's inner wall faces (half from the middle): the side a floor born from each faces (its +z: into the hall). */
export const WALL_SIDE: Readonly<Record<WallId, number>> = { s: 0, w: 1, n: 2, e: 3 };

/** Which wall holds each building's floors and where along it its block is centred (from the hall's middle, k = 1 m, scaled). */
export interface WallBlock {
  readonly tower: string;
  readonly wall: WallId;
  /** Along the wall from the hall's middle (k = 1; ×k for the drawing scale): x on the north and south walls, z on the others. */
  readonly along: number;
  /** The first level's height over the lake, m. */
  readonly y0: number;
}
/**
 * Ours (2026-11-28): each building on the wall it faced from its tree (Servicios north, Entrenamiento and the Árbol de
 * los Campos east, Ciencias south, Producción west), clear of the residence (north wall's middle), the training
 * platform (north wall's west half) and the gates' docks (south wall's middle, at the lake).
 */
export const WALL_BLOCKS: readonly WallBlock[] = [
  { tower: "servicios", wall: "n", along: 225, y0: 12 },
  { tower: "entrenamiento", wall: "e", along: 115, y0: 12 },
  { tower: "campos", wall: "e", along: -115, y0: 12 },
  { tower: "ciencias", wall: "s", along: -240, y0: 12 },
  { tower: "produccion", wall: "w", along: -170, y0: 12 },
];
/** The crown's giant floor of a building (Ciencias' residence crown with its castles): its wall and place. */
export const WALL_CROWNS: readonly WallBlock[] = [{ tower: "ciencias", wall: "w", along: 170, y0: 30 }];

/** Between two floors of a level along the wall, m (ours: the 2 m of separation and a jump between them). */
export const WALL_GAP_M = 6;

/** A spot on a wall, hall-relative: its centre `along` it (the world's x on the north and south walls, z on the others), `out` from it (into the hall), at `y`. */
export function onWallSpot(wall: WallId, along: number, out: number, y: number): FloorSpot {
  const s = WALL_SIDE[wall];
  // Each side's frame: its −z is the wall's face; its x runs along it (the world's x or z, turned with the side).
  const lx = s === 1 || s === 2 ? -along : along;
  const p = side(s, lx, -INNER_HALF + out);
  return { c: { x: p.x, z: p.z }, y, side: s };
}

/** Where floor `index` of a building's block stands: its level and its column (0–3) of the pinwheel. */
export function blockSlot(index: number): { level: number; col: number } {
  const level = Math.floor(index / 2);
  return { level, col: (index % 2) * 2 + (level % 2) };
}

/** A floor of the block of `b` (square side FS), hall-relative (add the hall's middle). */
export function blockSpot(b: WallBlock, index: number, FS: number, k: number): FloorSpot {
  const { level, col } = blockSlot(index);
  const pitch = FS + WALL_GAP_M;
  const width = 3 * pitch + FS;
  const along = b.along * k - width / 2 + FS / 2 + col * pitch;
  return onWallSpot(b.wall, along, FS / 2, b.y0 + level * TREE.levelGap.value);
}

/** The crown of `b`, hall-relative. */
export function crownSpot(b: WallBlock, k: number): FloorSpot {
  return onWallSpot(b.wall, b.along * k, CROWN.half, b.y0);
}

/** The placer of sanctuary 1's buildTowers for the hall whose middle is (x, z): every listed floor and crown on its wall. */
export function wallPlacer(x: number, z: number, k: number): FloorPlacer {
  const at = (s: FloorSpot): FloorSpot => ({ ...s, c: { x: x + s.c.x, z: z + s.c.z } });
  return {
    // The colossal trees are trunks alone (no branches nor orchard tips: santuario3-estructura.md, retired 2026-11-28).
    noBranches: true,
    floor: (t: TowerSpec, i: number, FS: number) => {
      const b = WALL_BLOCKS.find((q) => q.tower === t.id);
      return b ? at(blockSpot(b, i, FS, k)) : undefined;
    },
    crown: (t: TowerSpec) => {
      const b = WALL_CROWNS.find((q) => q.tower === t.id);
      return b ? at(crownSpot(b, k)) : undefined;
    },
  };
}

/** A floor's square on the plan from its spot (its side `FS`), and a crown's. */
export const spotRect = (s: FloorSpot, half: number): Rect => ({ x0: s.c.x - half, x1: s.c.x + half, z0: s.c.z - half, z1: s.c.z + half });
