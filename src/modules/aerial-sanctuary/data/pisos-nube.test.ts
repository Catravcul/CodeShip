import { describe, expect, it } from "vitest";
import { buildLayout, SEA_Y } from "./layout";
import { ESFERAS_PISO } from "./pisos-esfera";
import { CENTRO_NUBES, NUBE_PISO, PISOS_NUBE, enLasNubes } from "./pisos-nube";
import { MOUNTAIN } from "./bioma-island";
import { dropLimit, isHallLake, inHallScene } from "./montana";
import { reachable, shortestWay } from "../domain/route";
import { heightAt } from "../domain/mountain";
import { burbujaDe } from "../domain/vuelo-esferas";

/** D62 (T62): el santuario 3 sobre las nubes: cada piso sobre su propia nube, sin la nave ni sus compuertas. */
describe("los pisos sobre sus nubes (D62)", () => {
  it("los mismos pisos que las esferas de la nave (el 2 las conserva), cada uno una vez", () => {
    expect(new Set(PISOS_NUBE.map((d) => d.id))).toEqual(new Set(ESFERAS_PISO.map((d) => d.id)));
    expect(new Set(PISOS_NUBE.map((d) => d.id)).size).toBe(PISOS_NUBE.length);
  });

  for (const k of [1, 1.5]) {
    describe(`a escala ${k}`, () => {
      const L = buildLayout(k, "nubes");
      const H = L.hollow;
      const islands = L.islands.filter((i) => i.id !== "entrenamiento");

      it("sin nave: ni lago, ni compuertas, ni túneles, ni árboles colosales en el 3", () => {
        expect(H.escena).toBe("nubes");
        expect(H.gates).toHaveLength(0);
        expect(L.world.waters.some((w) => isHallLake(w.id))).toBe(false);
        expect(L.areas.some((a) => a.id.includes(":compuerta-") || a.id === "entrenamiento:montana" || a.id === "entrenamiento:lago")).toBe(false);
        expect(L.blocks.some((b) => b.look === "compuerta" || b.look === "portal-compuerta" || b.look === "hormigon-tunel")).toBe(false);
        // Nothing of the floors is in the hall's scene any more.
        expect(L.world.floors.filter((f) => f.area.includes(":piso-") && inHallScene(f.x0, f.z0))).toHaveLength(0);
      });

      it("cada piso sobre su propia nube, en el cielo del santuario, de 330 a 400 m; sin cristal (ni borde)", () => {
        expect(H.esferas).toHaveLength(PISOS_NUBE.length);
        for (const e of H.esferas) {
          expect(e.suelo, e.def.id).toBeGreaterThanOrEqual(330);
          expect(e.suelo, e.def.id).toBeLessThanOrEqual(400);
          expect(enLasNubes(e.burbuja.c.x, e.burbuja.c.z), e.def.id).toBe(true);
          // Its cloud's top round it, walked on (the floor's area).
          expect(L.world.floors.some((f) => f.id.startsWith(`${e.def.id}:cubierta-`) && Math.abs(f.y - e.suelo) < 0.01), e.def.id).toBe(true);
        }
        // Each cloud its own: no two floors' balls meet.
        for (const a of H.esferas)
          for (const b of H.esferas) {
            if (a === b) continue;
            const d = Math.hypot(a.burbuja.c.x - b.burbuja.c.x, a.burbuja.c.z - b.burbuja.c.z);
            expect(d, `${a.def.id} ${b.def.id}`).toBeGreaterThan(a.burbuja.r + b.burbuja.r);
          }
        // No glass: a hand flight crosses nothing (montana.ts burbujas).
        expect(H.esferas.every((e) => burbujaDe([e.burbuja], { x: e.burbuja.c.x, y: e.suelo + 1, z: e.burbuja.c.z }))).toBe(true);
      });

      it("lejos de cada isla y de la plataforma, bajo la cumbre de la montaña y sobre todo lo de las islas", () => {
        // The mountain's summit (its height over the sea) and the tallest thing on the other islands.
        const summit = heightAt(MOUNTAIN.value, MOUNTAIN.value.peak.x, MOUNTAIN.value.peak.z);
        const bioma = L.islands.find((i) => i.id === "bioma")!.rect;
        const off = (x: number, z: number) => !enLasNubes(x, z) && !inHallScene(x, z) && !(x > bioma.x0 && x < bioma.x1 && z > bioma.z0 && z < bioma.z1);
        const islandTop = Math.max(...L.blocks.filter((b) => off(b.x0, b.z0)).map((b) => b.y1));
        for (const e of H.esferas) {
          expect(e.suelo, e.def.id).toBeLessThan(summit);
          // Its cloud's base (its top less its deepest body) over every building of the islands.
          expect(e.suelo - NUBE_PISO.grosor[1], e.def.id).toBeGreaterThan(islandTop);
          for (const i of islands) {
            const dx = Math.max(i.rect.x0 - e.burbuja.c.x, 0, e.burbuja.c.x - i.rect.x1);
            const dz = Math.max(i.rect.z0 - e.burbuja.c.z, 0, e.burbuja.c.z - i.rect.z1);
            if (i.id === "bioma") continue;
            expect(Math.hypot(dx, dz), `${e.def.id} ${i.id}`).toBeGreaterThan(e.burbuja.r + 100);
          }
        }
        // The ring's middle over the open sea.
        expect(CENTRO_NUBES.z).toBeLessThan(L.islands.find((i) => i.id === "bioma")!.rect.z0);
      });

      it("se llega volando desde la explanada de la montaña a cada piso, y se vuelve (Áreas «Ir»)", () => {
        const from = "entrenamiento:helipuerto:centro";
        const seen = reachable(L.graph, from);
        for (const e of H.entradas) expect(seen.has(e.point), e.id).toBe(true);
        const despegue = L.graph.points.find((p) => p.id === "entrenamiento:despegue")!;
        expect(despegue.fly).toBeTruthy();
        for (const a of L.areas.filter((q) => q.id.endsWith(":piso-1") || q.id === "ciencias:cima" || q.id === "astronautas:piso-especial")) {
          const w = shortestWay(L.graph, from, a.point);
          expect(w, a.id).toBeDefined();
          expect(w!.some((p) => p.fly), a.id).toBe(true);
        }
      });

      it("el borde de su nube la para como el de una isla (no se cae al mar de nubes andando)", () => {
        const e = H.esferas[0]!;
        const at = { x: e.burbuja.c.x, y: e.suelo, z: e.burbuja.c.z, motion: "suelo" as const, area: e.def.id };
        expect(dropLimit(at as never, at as never)).toBeLessThan(e.suelo - SEA_Y);
      });
    });
  }
});
