import { describe, expect, it } from "vitest";
import { blocked, placeAt } from "@modules/aerial-sanctuary/domain/walk";
import { MICROS } from "../data/microcosmos";
import { academiaWorld, K, zonaAt } from "./mundo";
import { mapaMicrocosmos, sitioEn } from "./mapa";

const inRect = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

describe("the Mapa of a microcosm (application/mapa.ts; Berón 2026-12-16: «los controles son globales»)", () => {
  for (const d of Object.values(MICROS)) {
    describe(d.nombre, () => {
      const { map, sitios } = mapaMicrocosmos(d);
      const w = academiaWorld(true, d);
      it("has its places: every building, room, court, open place, water and altar, once each", () => {
        expect(sitios.length).toBeGreaterThan(0);
        expect(map.nodes).toBe(sitios);
        const ids = sitios.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        const want = [...d.EDIFICIOS.flatMap((b) => [b.id, ...b.rooms.map((r) => r.id), ...(b.courts ?? []).map((c) => c.id)]), ...d.LUGARES_ABIERTOS.map((l) => l.id), ...d.AGUAS.map((a) => a.id), ...d.ALTARES.map((a) => a.id), "portal"];
        expect([...ids].sort()).toEqual([...new Set(want)].sort());
      });
      it("every place has a point to go to in its world: a floor (or the water's bank), not in a wall or a thing", () => {
        for (const s of sitios) {
          const fy = d.EDIFICIOS.find((b) => inRect(b, s.llegar.x, s.llegar.z))?.floor ?? 0;
          const b = placeAt(w, s.llegar.x * K, fy * K + 0.01, s.llegar.z * K);
          expect(b, s.id).toBeDefined();
          expect(b!.motion, s.id).toBe("gravedad");
          expect(blocked(w, b!.x, b!.y + 0.01, b!.z, 1.6), s.id).toBe(false);
        }
      });
      it("that point is in the place itself (a room, a court, an open place), or beside it (an altar, a water, the portal)", () => {
        for (const s of sitios) {
          const { x, z } = s.llegar;
          const b = d.EDIFICIOS.find((q) => q.id === s.id);
          if (b) expect(inRect(b, x, z), s.id).toBe(true);
          else if (s.junto) expect(Math.hypot(x - s.centre.x, z - s.centre.z), s.id).toBeLessThan(Math.max(s.half.x, s.half.z) + 8);
          else expect(zonaAt(x, z, d), s.id).toBe(s.id);
        }
      });
      it("the portal's point is out of its heart (going there does not take her out)", () => {
        const p = sitios.find((s) => s.id === "portal")!;
        expect(Math.hypot(p.llegar.x - d.PORTAL.x, p.llegar.z - d.PORTAL.z)).toBeGreaterThan(d.PORTAL.r);
      });
      it("knows where she is: at each place's point, that place (or the room in the building)", () => {
        for (const s of sitios) {
          const at = sitioEn(d, sitios, s.llegar.x, s.llegar.z);
          expect(at, s.id).toBeDefined();
          if (!s.junto && !d.EDIFICIOS.some((b) => b.id === s.id)) expect(at, s.id).toBe(s.id);
        }
      });
    });
  }
});
