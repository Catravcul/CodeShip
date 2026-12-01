import { describe, expect, it } from "vitest";
import { side } from "@modules/sanctuary-one/data/layout";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { CROWN } from "@modules/sanctuary-one/data/castillos";
import { WALL_BLOCKS, WALL_CROWNS, WALL_GAP_M, blockSlot, blockSpot, crownSpot, onWallSpot, spotRect } from "./pisos-pared";
import { INNER_HALF } from "./bioma-island";

describe("Los pisos nacen de los muros de la pirámide (pisos-pared.ts, E2/E3)", () => {
  it("un sitio en un muro mira hacia la nave y su borde de atrás toca la cara del muro", () => {
    for (const w of ["n", "s", "e", "w"] as const) {
      const s = onWallSpot(w, 100, 20, 12);
      const back = side(s.side, 0, -20);
      const at = { x: s.c.x + back.x, z: s.c.z + back.z };
      expect(Math.max(Math.abs(at.x), Math.abs(at.z)), w).toBeCloseTo(INNER_HALF, 6);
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
      for (const q of rects) for (const v of [q.r.x0, q.r.x1, q.r.z0, q.r.z1]) expect(Math.abs(v), q.id).toBeLessThanOrEqual(INNER_HALF + 1e-6);
      for (const a of rects)
        for (const b of rects) {
          if (a === b || Math.abs(a.y - b.y) > 10) continue;
          const apart = a.r.x0 >= b.r.x1 + WALL_GAP_M - 1e-6 || b.r.x0 >= a.r.x1 + WALL_GAP_M - 1e-6 || a.r.z0 >= b.r.z1 + WALL_GAP_M - 1e-6 || b.r.z0 >= a.r.z1 + WALL_GAP_M - 1e-6;
          expect(apart, `${a.id} / ${b.id}`).toBe(true);
        }
    }
  });
});
