import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { NAVE, HOLLOW, ceilingAt } from "./montana";
import { GATE_H_M } from "./bioma-island";
import { GARDINER, GLYPH_PHRASES, OLYMPIANS, PLANETS, SOLAR, WALL_ART, WALL_LEN, facePoint, insideFace, solarGroup, wallArt, wallPoint, wallRectOf } from "./muros-nave";

const L = buildLayout(1);
/** What stands on a wall high enough to cover the art (as the scene keeps it free: adapters/three/s3-mountain.ts). */
const keep = L.world.floors.flatMap((f) => wallRectOf({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 2, y1: f.y + 8 }).filter((r) => r.y1 > WALL_ART.register.y0 - 10));

describe("El arte de los muros de la nave (montana-hueca.md)", () => {
  it("los paneles son más grandes que antes (24 m de baldosa) y los registros caen en sus juntas", () => {
    expect(WALL_ART.panelM).toBeGreaterThan(24);
    expect(WALL_LEN % WALL_ART.panelM).toBe(0);
    expect((WALL_ART.register.y0 - NAVE.bottomY) % WALL_ART.panelM).toBe(0);
    expect((WALL_ART.register.y1 - NAVE.bottomY) % WALL_ART.panelM).toBe(0);
  });

  it("los pisos nacidos de los muros quedan bajo el registro: ninguna placa ni la cornisa los tocan (la residencia del muro se retiró)", () => {
    expect(keep).toEqual([]);
    const art = wallArt(keep);
    for (const p of [...art.plaques, ...art.cornice]) {
      const hit = keep.some((k) => k.wall === p.wall && p.u0 < k.u1 && k.u0 < p.u1 && p.y0 < k.y1 && k.y0 < p.y1);
      expect(hit, `${p.wall} ${p.u0}`).toBe(false);
    }
  });

  it("a intervalos: tres placas por muro, con pared desnuda entre ellas", () => {
    const art = wallArt(keep);
    expect(art.plaques.length).toBe(12);
    for (let w = 0; w < 4; w++) {
      const on = art.plaques.filter((p) => p.wall === w).sort((a, b) => a.u0 - b.u0);
      expect(on.length, `muro ${w}`).toBe(3);
      for (let i = 1; i < on.length; i++) expect(on[i]!.u0 - on[i - 1]!.u1).toBeGreaterThanOrEqual(2 * WALL_ART.panelM);
      // Less than half the register is covered: intervals, not the whole wall.
      expect(on.reduce((s, p) => s + p.u1 - p.u0, 0)).toBeLessThan(WALL_LEN / 2);
    }
    // The north wall's plaques, under the sun: hieroglyphs, symmetric about the middle.
    const n = art.plaques.filter((p) => p.wall === 2).sort((a, b) => a.u0 - b.u0);
    expect(n.every((p) => p.kind === "egipcio")).toBe(true);
    expect(n[0]!.u0 + n[2]!.u1).toBe(WALL_LEN);
  });

  it("jeroglíficos y dioses alternan en cada muro; cada frase y cada uno de los doce olímpicos se ve", () => {
    const art = wallArt(keep);
    for (const w of [0, 1, 3]) expect(art.plaques.filter((p) => p.wall === w).map((p) => p.kind)).toEqual(["griego", "egipcio", "griego"]);
    const gods = art.plaques.filter((p) => p.kind === "griego").flatMap((p) => p.content);
    expect(gods.sort()).toEqual(OLYMPIANS.map((o) => o.id).sort());
    expect(OLYMPIANS.length).toBe(12);
    const phrases = art.plaques.filter((p) => p.kind === "egipcio").flatMap((p) => p.content);
    expect(phrases.sort()).toEqual(GLYPH_PHRASES.map((p) => p.id).sort());
    // Fewer plaques left (a wall taken): still every god and every phrase.
    const less = wallArt([...keep, { wall: 1, u0: 0, u1: WALL_LEN, y0: 0, y1: 200 }]);
    expect(less.plaques.flatMap((p) => p.content).length).toBe(OLYMPIANS.length + GLYPH_PHRASES.length);
  });

  it("cada signo es de la lista de Gardiner, una sola vez en ella", () => {
    const codes = GARDINER.map((g) => g.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const p of GLYPH_PHRASES) for (const s of p.signs) expect(codes, `${p.id} ${s}`).toContain(s);
    for (const c of codes) expect(c).toMatch(/^(Aa|[A-IK-Z])\d+[A-Z]?$/);
  });

  it("las placas quedan sobre las compuertas y sobre los árboles de la orilla, bajo la cornisa", () => {
    expect(WALL_ART.register.y0).toBeGreaterThan(GATE_H_M + 40);
    expect(WALL_ART.register.y1).toBeLessThan(NAVE.wallTopY - WALL_ART.cornice.h);
  });

  it("el sol y sus ocho planetas en la cara norte del techo, dentro de ella y por encima de los muros", () => {
    const g = solarGroup();
    expect(g.face).toBe(2);
    expect(g.planets.map((p) => p.id)).toEqual(PLANETS.map((p) => p.id));
    const bodies = [{ id: "sol", ...g.sun }, ...g.planets];
    for (const b of g.planets) expect(insideFace(b.u, b.v) - b.outer, b.id).toBeGreaterThan(10);
    // Each orbit's whole circle fits on the face.
    for (const o of SOLAR.orbits) expect(insideFace(0, SOLAR.v) - o).toBeGreaterThan(5);
    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]!;
        const b = bodies[j]!;
        expect(Math.hypot(a.u - b.u, a.v - b.v), `${a.id} ${b.id}`).toBeGreaterThan(a.outer + b.outer + 4);
      }
    const low = facePoint(2, 0, SOLAR.v - SOLAR.orbits.at(-1)!);
    expect(low.y).toBeGreaterThan(NAVE.wallTopY);
    // Its points lie on the roof.
    const p = facePoint(2, 100, 300);
    expect(p.y).toBeCloseTo(ceilingAt(p.x, p.z), 6);
    expect(p.z).toBeGreaterThan(HOLLOW.z);
  });

  it("wallPoint y wallRectOf están de acuerdo", () => {
    const p = wallPoint(2, 100, 50);
    const r = wallRectOf({ x0: p.x - 1, x1: p.x + 1, y0: 40, y1: 60, z0: p.z - 1, z1: p.z });
    expect(r).toHaveLength(1);
    expect(r[0]!.wall).toBe(2);
    expect((r[0]!.u0 + r[0]!.u1) / 2).toBeCloseTo(100, 6);
    // Far outside the hall (an island's floor): no wall.
    expect(wallRectOf({ x0: 0, x1: 10, y0: 0, y1: 5, z0: 0, z1: 10 })).toEqual([]);
  });

  it("los pisos de la nave hoy no tocan el registro: están todas las placas", () => {
    expect(wallArt(keep).plaques.length).toBe(12);
  });
});
