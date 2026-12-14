import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "../data/layout";
import { areaRetirada, mundoDeZona, zonaDeArea, type ZonaS3 } from "../data/reino-nubes";
import { placeAt, type WalkWorld } from "../domain/walk";

/**
 * A2 (docs/pendientes.md; Berón 2026-12-14 21:44: «he aparecido en el aire cayendo… debería haber un test para comprobar
 * cada teletransporte»): every place of the Mapa, teleported to, leaves her standing on a floor at its height, not in the
 * air nor through it. The 3 is tested zone by zone (each zone is its own scene and world); the 2's ship as one world.
 */
const malos = (L: ReturnType<typeof buildLayout>, world: WalkWorld, entra: (area: string) => boolean): string[] => {
  const pts = new Map(L.graph.points.map((p) => [p.id, p]));
  const out: string[] = [];
  for (const a of L.areas) {
    const p = pts.get(a.point);
    if (!p || !entra(a.id)) continue;
    const b = placeAt(world, p.x, p.y, p.z);
    // A place one flies to (`fly`, porAire) may be in the air: she arrives flying (placeAtPoint), not falling.
    if (!b && p.fly) continue;
    if (!b || Math.abs(b.y - p.y) > 1.5) out.push(`${a.id} (${a.label}): ${b ? `de ${p.y.toFixed(1)} a ${b.y.toFixed(1)}` : "sin suelo"}`);
  }
  return out;
};

describe("A2: cada teletransporte deja de pie sobre un suelo", () => {
  const L = buildLayout(WORLD_SCALE, "nubes");
  const suelo = (x: number, z: number) => {
    for (const g of L.world.grounds ?? []) {
      const y = g.heightAt(x, z);
      if (y !== undefined) return y;
    }
    return undefined;
  };
  const zonaArea = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
  for (const zona of ["reino", "isla"] as ZonaS3[]) {
    it(`el 3, ${zona}: ningún sitio del Mapa deja en el aire`, () => {
      const world = mundoDeZona(L.world, zona, (a) => zonaArea.get(a), suelo);
      expect(malos(L, world, (a) => zonaArea.get(a) === zona && !areaRetirada(a))).toEqual([]);
    });
  }
  it("el 2 (nave): ningún sitio del Mapa deja en el aire", () => {
    const N = buildLayout(WORLD_SCALE, "nave");
    expect(malos(N, N.world, () => true)).toEqual([]);
  });
});
