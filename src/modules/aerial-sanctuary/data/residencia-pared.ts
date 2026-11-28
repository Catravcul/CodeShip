import type { Solid } from "../domain/walk";
import type { Vec3 } from "../domain/gravity-control";
import { model, type Part } from "@modules/sanctuary-one/data/catalog";
import { ROOM_OWNERS } from "@modules/sanctuary-one/data/models/residencia";

/**
 * THE RESIDENCE ON THE WALL (docs/design/gravedad-s3.md, edificios-y-pisos.md E17; Berón 2026-11-28: «dentro de la
 * pirámide se supone que al poder volar los humanos sería posible crear las construcciones en las paredes, podríamos
 * probar con el piso gigante de residencia, así ese edificio podría llegar al techo y podríamos probar de ocupar las
 * camas para dormir»). FICCIÓN: a giant floor built on the hall's north wall, from the shore to the roof, whose «floor»
 * is the wall itself: its rooms stand out of it, each the open room of sanctuary 1's residence as it is (Cold
 * Sanctuary's ResidentialBuilder Cabin: 9 × 7 m with the bunk bed of 8, the bedside table, the wardrobe and the mat;
 * the model `res-habitacion-*`, the same data), turned so that its up is the wall's normal. Only with the gravity
 * control (domain/gravity-control.ts) can one walk on it or fly to it: her bed is up the wall.
 */

/**
 * The wall it is built on: its inner face's plane and the normal out of it (into the hall). A north wall (a face across
 * z, its normal −z), whose frame is the shortest turn from the world's up to that normal (a quarter turn about x, as the
 * gravity control turns her: domain/gravity-control.ts qFromTo), so the rooms stand as she does on it.
 */
export interface WallFrame {
  readonly axis: 2;
  readonly at: number;
  readonly side: -1;
}

export interface WallRoom {
  readonly id: string;
  /** The model it is (sanctuary 1's), and its origin's world point on the wall: local x along the wall, local z up. */
  readonly model: string;
  readonly origin: Vec3;
  /** Its row (0 at the bottom) and column. */
  readonly row: number;
  readonly col: number;
  /** Whose room (sanctuary 1's residents), or none: a free room. */
  readonly owner?: string;
}

export interface WallResidencePlan {
  readonly wall: WallFrame;
  /** The wall's up in the world (the normal out of it) and the residence's wooden board on it, m. */
  readonly up: Vec3;
  readonly board: Solid;
  readonly rooms: readonly WallRoom[];
  /** Its solids (the board and what of each room one stands on or bumps into). */
  readonly solids: readonly Solid[];
  /** Her bed (a free room's lower bunk) and the room of the sleep routine: where she stands and where she lies. */
  readonly bed: { readonly room: string; readonly stand: Vec3; readonly lie: Vec3; readonly yaw: number };
  readonly routine: { readonly room: string; readonly stand: Vec3 };
}

/** The size of the residence (ours: as many rooms as fit up to the roof, a corridor of 3 m between columns). */
export const WALL_RESIDENCE = {
  cols: 4,
  /** Gaps between rooms, m: across (a corridor) and up (a landing). */
  gapX: 3,
  gapUp: 2.5,
  /** The board's thickness over the wall and the height of its first row over the shore, m. */
  board: 0.4,
  firstRow: 2,
  /** Her room: the row and column (up the wall: she flies or walks up to it). */
  bedRow: 3,
  bedCol: 1,
} as const;

/** Model frame → world, on a wall: local x along it, local y out of it (its up), local z up the wall. */
export function onWall(w: WallFrame, origin: Vec3, l: Vec3): Vec3 {
  return { x: origin.x + l.x, y: origin.y + l.z, z: origin.z + l.y * w.side };
}

/** A model part's box on the wall (axis-aligned: a quarter turn keeps boxes as boxes). */
function partBox(w: WallFrame, origin: Vec3, p: Part): Solid {
  const [cx, cy, cz, sx, sy, sz] = p;
  const a = onWall(w, origin, { x: cx - sx / 2, y: cy - sy / 2, z: cz - sz / 2 });
  const b = onWall(w, origin, { x: cx + sx / 2, y: cy + sy / 2, z: cz + sz / 2 });
  return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) };
}

/**
 * The residence on the wall `w`, centred at `along` (the world coordinate along the wall), from the shore at `bottomY` up
 * to `topY` (under the roof where it meets the wall).
 */
export function wallResidence(w: WallFrame, along: number, bottomY: number, topY: number): WallResidencePlan {
  const R = WALL_RESIDENCE;
  const room0 = model("res-habitacion-1");
  const W = room0.size.x;
  const H = room0.size.z;
  const pitchX = W + R.gapX;
  const pitchUp = H + R.gapUp;
  const rows = Math.floor((topY - bottomY - R.firstRow) / pitchUp);
  const width = R.cols * pitchX + R.gapX;
  const face = w.at + w.side * R.board;
  const up: Vec3 = { x: 0, y: 0, z: w.side };
  // The board: the residence's floor on the wall, from the shore to the roof.
  const board: Solid = { x0: along - width / 2, x1: along + width / 2, z0: Math.min(w.at, face), z1: Math.max(w.at, face), y0: bottomY, y1: topY };
  const rooms: WallRoom[] = [];
  const solids: Solid[] = [board];
  let owner = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < R.cols; c++) {
      const id = `residencia-pared:${r}-${c}`;
      const a = along - width / 2 + R.gapX + W / 2 + c * pitchX;
      const y = bottomY + R.firstRow + H / 2 + r * pitchUp;
      const origin = { x: a, y, z: face };
      const mine = r === R.bedRow && c === R.bedCol;
      const room: WallRoom = { id, model: `res-habitacion-${((r + c) % 2) + 1}`, origin, row: r, col: c, ...(!mine && owner < ROOM_OWNERS.length ? { owner: ROOM_OWNERS[owner++] } : {}) };
      rooms.push(room);
      // What one stands on or bumps into (decks, beds, wardrobe, table), not the rails and rungs.
      for (const p of model(room.model).parts ?? []) {
        const dims = [p[3], p[4], p[5]].filter((d) => d >= 0.3).length;
        if (dims >= 2) solids.push(partBox(w, origin, p));
      }
    }
  const mine = rooms.find((q) => q.row === R.bedRow && q.col === R.bedCol)!;
  const next = rooms.find((q) => q.row === R.bedRow && q.col === R.bedCol + 1)!;
  // As sanctuary 1's crown (data/montana.ts): she lies on the lower bunk, its first place, head to the room's back.
  return {
    wall: w,
    up,
    board,
    rooms,
    solids,
    bed: { room: mine.id, stand: onWall(w, mine.origin, { x: -2.6, y: 0.25, z: 0.6 }), lie: onWall(w, mine.origin, { x: -3.95, y: 0.85, z: 2.3 }), yaw: Math.PI },
    routine: { room: next.id, stand: onWall(w, next.origin, { x: 2.8, y: 0.27, z: -1.65 }) },
  };
}
