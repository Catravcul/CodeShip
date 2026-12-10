import { describe, expect, it } from "vitest";
import { side } from "@modules/sanctuary-one/data/layout";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { CROWN } from "@modules/sanctuary-one/data/castillos";
import { WALL_BLOCKS, WALL_CROWNS, WALL_GAP_M, blockSlot, blockSpot, crownSpot, onWallSpot, spotRect, wallBack } from "./pisos-pared";
import { INNER_HALF } from "./bioma-island";

/** The sphere's horizontal radius at height y (D36). */
const sphereR = (y: number) => Math.sqrt(INNER_HALF * INNER_HALF - y * y);

describe("Los pisos nacen de la pared de la esfera (pisos-pared.ts, E2/E3; D36)", () => {
  it("un sitio en la pared mira hacia la nave; la esquina de atrás más lejos del centro del muro toca la esfera y la otra queda dentro", () => {
    for (const w of ["n", "s", "e", "w"] as const) {
      const s = onWallSpot(w, 100, 20, 12);
      const corner = (u: number) => {
        const q = side(s.side, u, -20);
        return Math.hypot(s.c.x + q.x, s.c.z + q.z);
      };
      const far = Math.max(corner(-20), corner(20));
      const near = Math.min(corner(-20), corner(20));
      expect(far, w).toBeCloseTo(sphereR(12), 6);
      expect(near, w).toBeLessThan(sphereR(12));
      // Its back's middle, a few metres off the wall (its ledge fills them: montana.ts wallLedges).
      expect(sphereR(12) - Math.hypot(s.c.x + side(s.side, 0, -20).x, s.c.z + side(s.side, 0, -20).z), w).toBeLessThan(3);
      expect(wallBack(100, 20, 12)).toBeCloseTo(Math.sqrt(sphereR(12) ** 2 - 120 ** 2), 9);
      // Its along coordinate is the world's x (north, south) or z (east, west).
      expect(w === "n" || w === "s" ? s.c.x : s.c.z, w).toBeCloseTo(100, 6);
    }
  });

  it("molinete: dos pisos por nivel, y el de arriba sobre el hueco, nunca sobre el de abajo", () => {
    const slots = Array.from({ length: 6 }, (_, i) => blockSlot(i));
    expect(slots.map((s) => s.level)).toEqual([0, 0, 1, 1, 2, 2]);
    for (const a of slots) for (const b of slots) if (b.level === a.level + 1) expect(b.col).not.toBe(a.col);
  });

  it("cada edificio del santuario 1 tiene su bloque; ningún piso sale del muro ni se cruza con otro a su altura", () => {
    for (const k of [1, 1.5]) {
      const FS = 40 * k;
      const rects: { id: string; y: number; r: ReturnType<typeof spotRect> }[] = [];
      for (const t of TOWERS) {
        const b = WALL_BLOCKS.find((q) => q.tower === t.id)!;
        expect(b, t.id).toBeDefined();
        t.floors.forEach((_, i) => {
          const s = blockSpot(b, i, FS, k);
          rects.push({ id: `${t.id} ${i}`, y: s.y, r: spotRect(s, FS / 2) });
        });
      }
      for (const c of WALL_CROWNS) rects.push({ id: `${c.tower} cima`, y: c.y0, r: spotRect(crownSpot(c, k), CROWN.half) });
      // Inside the sphere, its back as near the wall as its corner lets it: a gap of a few metres at most (D36: the
      // blocks are centred on each wall's middle, where the round wall is nearly square to them).
      for (const q of rects) {
        const R = sphereR(q.y);
        const cs = [[q.r.x0, q.r.z0], [q.r.x1, q.r.z0], [q.r.x0, q.r.z1], [q.r.x1, q.r.z1]].map(([x, z]) => Math.hypot(x!, z!)).sort((a, b) => b - a);
        expect(cs[0]!, q.id).toBeLessThanOrEqual(R + 1e-6);
        expect(R - cs[1]!, q.id).toBeLessThan(7 * k);
      }
      for (const a of rects)
        for (const b of rects) {
          if (a === b || Math.abs(a.y - b.y) > 10) continue;
          const apart = a.r.x0 >= b.r.x1 + WALL_GAP_M - 1e-6 || b.r.x0 >= a.r.x1 + WALL_GAP_M - 1e-6 || a.r.z0 >= b.r.z1 + WALL_GAP_M - 1e-6 || b.r.z0 >= a.r.z1 + WALL_GAP_M - 1e-6;
          expect(apart, `${a.id} / ${b.id}`).toBe(true);
        }
    }
  });
});
