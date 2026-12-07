import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, ceilingAt } from "./montana";
import { CELL } from "../domain/abeja";
import { PUPA_AREA, PUPA_POINT, PUPA_RULES, celdaPlan, hollowObstacles, pupaOfArea, pupaPlan, pupaSolid } from "./pupa-abeja";
import { SKY } from "./cielo-nave";
import { placeAt, step, type Body, type WalkWorld } from "../domain/walk";
import { shortestWay } from "../domain/route";

function walk(w: WalkWorld, from: Body, to: { x: number; z: number }): Body {
  let b = from;
  for (let i = 0; i < 4000; i++) {
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    if (d < 0.05) break;
    const s = Math.min(0.25, d) / d;
    const next = step(w, b, { dx: (to.x - b.x) * s, dz: (to.z - b.z) * s });
    if (next === b) break;
    b = next;
  }
  return b;
}

const L = buildLayout(1.5);
const area = L.areas.find((a) => a.id === PUPA_AREA)!;
const p = pupaOfArea(area);

describe("la celda de la abeja bajo la punta de la pirámide y su posadero en la isla (pupa-abeja.md)", () => {
  it("la celda cuelga bajo el vértice, en los 30 m que deja el cielo, con las proporciones de una celda de obrera", () => {
    const c = p.cell;
    expect(c.x).toBeCloseTo(HOLLOW.x, 6);
    expect(c.z).toBeCloseTo(HOLLOW.z, 6);
    expect(c.apexY).toBe(ceilingAt(HOLLOW.x, HOLLOW.z));
    // The sky keeps those metres free (data/cielo-nave.ts): the same number.
    expect(PUPA_RULES.apexFree).toBe(SKY.apexFreeM);
    expect(c.apexY - c.top).toBeCloseTo(SKY.apexFreeM, 6);
    expect(c.r).toBeGreaterThanOrEqual(PUPA_RULES.minR);
    expect(c.h / c.beeLength).toBeCloseTo(CELL.depth, 5);
    expect((Math.sqrt(3) * c.r) / c.beeLength).toBeCloseTo(CELL.width, 5);
    // Its six top corners stay under the roof's faces, with air.
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      expect(ceilingAt(c.x + Math.cos(a) * c.r, c.z + Math.sin(a) * c.r) - c.top, `esquina ${i}`).toBeGreaterThanOrEqual(PUPA_RULES.roofClear - 1e-6);
    }
    // The scene reads the same cell.
    expect(celdaPlan()).toEqual(c);
  });

  it("el posadero está en el centro de la isla, bajo la celda, y no toca nada del campus", () => {
    expect(p.x).toBeCloseTo(HOLLOW.x, 6);
    expect(p.z).toBeCloseTo(HOLLOW.z, 6);
    const s = pupaSolid(p);
    const g = p.gallery;
    // Wide enough for her to stand on (her stance), not wider.
    expect(g.x1 - p.x).toBeLessThanOrEqual(PUPA_RULES.stance * p.cell.beeLength + 1e-6);
    const others = L.world.floors.filter((f) => f.area !== PUPA_AREA && f.area !== "entrenamiento:lago");
    for (const f of others) {
      const inside = f.x0 < g.x1 && f.x1 > g.x0 && f.z0 < g.z1 && f.z1 > g.z0 && f.y < p.galleryY + 3;
      expect(inside, f.id).toBe(false);
      // Nothing walkable up by the cell either.
      expect(f.x0 < s.x1 && f.x1 > s.x0 && f.z0 < s.z1 && f.z1 > s.z0 && f.y > s.y0 - 3 && f.y < s.y1, f.id).toBe(false);
    }
    // Every tree stands round it, farther than its perch.
    for (const t of L.hollow.trees) expect(Math.hypot(t.x - p.x, t.z - p.z), t.def.id).toBeGreaterThan(g.x1 - p.x);
  });

  it("se sube andando de la hierba de la isla a su galería (una tarima), y el «Ir» de Áreas la encuentra", () => {
    const pier = L.walkChecks.find((c) => c.id.startsWith("La abeja"))!;
    let b = placeAt(L.world, pier.pts[0]!.x, pier.pts[0]!.y, pier.pts[0]!.z)!;
    expect(b).toBeDefined();
    for (const q of pier.pts.slice(1)) b = walk(L.world, b, q);
    expect(b.area).toBe(PUPA_AREA);
    // From the island's carpet station, the way graph reaches the lookout; no pier of its own (Berón 2026-11-28).
    expect(shortestWay(L.graph, "entrenamiento:isla:estacion", PUPA_POINT)).toBeDefined();
    expect(L.graph.points.some((q) => q.id.startsWith(`${PUPA_AREA}:muelle`))).toBe(false);
    expect(area.point).toBe(PUPA_POINT);
  });

  it("el camino del grafo desde la estación de la isla hasta el mirador se anda entero sin caer al lago", () => {
    const way = shortestWay(L.graph, "entrenamiento:isla:estacion", PUPA_POINT)!;
    expect(way.length).toBeGreaterThanOrEqual(2);
    let b = placeAt(L.world, way[0]!.x, way[0]!.y, way[0]!.z)!;
    for (const q of way.slice(1)) {
      b = walk(L.world, b, q);
      expect(b.motion, q.id).not.toBe("agua");
      expect(Math.hypot(b.x - q.x, b.z - q.z), q.id).toBeLessThan(0.3);
    }
    expect(b.area).toBe(PUPA_AREA);
  });

  it("«Ir» andando desde la estación de la isla (el juego, k = 1): cada paso del camino sobre suelo, nunca en el lago", () => {
    const G = buildLayout(1);
    const way = shortestWay(G.graph, "entrenamiento:isla:estacion", PUPA_POINT)!;
    expect(way.slice(1).every((q) => !q.carpet && !q.gate), way.map((q) => q.id).join(" → ")).toBe(true);
    for (let i = 1; i < way.length; i++) {
      const a = way[i - 1]!;
      const c = way[i]!;
      const n = Math.max(1, Math.ceil(Math.hypot(c.x - a.x, c.z - a.z) / 0.5));
      for (let k = 0; k <= n; k++) {
        const x = a.x + ((c.x - a.x) * k) / n;
        const z = a.z + ((c.z - a.z) * k) / n;
        const y = a.y + ((c.y - a.y) * k) / n;
        expect(G.world.floors.some((f) => x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1 && Math.abs(f.y - y) < 1.6), `${a.id} → ${c.id} en ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(true);
      }
    }
    let b = placeAt(G.world, way[0]!.x, way[0]!.y, way[0]!.z)!;
    for (const q of way.slice(1)) {
      b = walk(G.world, b, q);
      expect(b.motion, q.id).not.toBe("agua");
    }
    expect(b.area).toBe(PUPA_AREA);
  }, 60000);

  it("su tamaño sale del sitio (el techo para la celda, el campus para el posadero), no de números fijos", () => {
    const narrow = pupaPlan([{ x0: HOLLOW.x + 20, x1: HOLLOW.x + 40, z0: HOLLOW.z - 5, z1: HOLLOW.z + 5, y0: 100, y1: 200 }]);
    expect(narrow.gallery.x1).toBeLessThan(HOLLOW.x + 20);
    expect(narrow.cell).toEqual(p.cell);
    expect(hollowObstacles({ floors: [], solids: [] })).toEqual([]);
  });
});
