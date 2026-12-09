import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CENTRE_DECK, GIANT, HOLLOW, NAVE, colossalTrees } from "./montana";
import { blockCorners } from "./arboles-colosales";
import { CELL } from "../domain/abeja";
import { PUPA_AREA, PUPA_POINT, PUPA_RULES, bajadaAbeja, celdaPlan, hollowObstacles, pupaOfArea, pupaPlan, pupaSolid } from "./pupa-abeja";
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

describe("la celda de la abeja flotando en el centro de la pirámide y su posadero en la tarima del centro, sin isla (pupa-abeja.md, D18)", () => {
  it("la celda flota en el eje, a media altura entre el suelo y el vértice, sin colgar de nada, con las proporciones de una celda de obrera", () => {
    // Berón 2026-12-07 13:15: «la abeja ya no va en la punta y pasa a estar en el centro vertical de la pirámide, flotando».
    const c = p.cell;
    expect(c.x).toBeCloseTo(HOLLOW.x, 6);
    expect(c.z).toBeCloseTo(HOLLOW.z, 6);
    expect(c.midY).toBeCloseTo((GIANT.deckY + NAVE.apexY) / 2, 6);
    expect(c.top - c.h / 2).toBeCloseTo(c.midY, 6);
    expect(c.r).toBe(PUPA_RULES.r);
    expect(c.h / c.beeLength).toBeCloseTo(CELL.depth, 5);
    expect((Math.sqrt(3) * c.r) / c.beeLength).toBeCloseTo(CELL.width, 5);
    // Nothing up to the apex: its solid is the cell alone.
    expect(pupaSolid(p).y1).toBeCloseTo(c.top, 6);
    expect(pupaSolid(p).y0).toBeCloseTo(c.top - c.h, 6);
    // The scene reads the same cell.
    expect(celdaPlan()).toEqual(c);
  });

  it("ni la celda ni su bajada al posadero tocan los árboles colosales (troncos, ramas, hojas, racimos) ni la tarima", () => {
    const c = p.cell;
    const L = c.beeLength;
    const clear = PUPA_RULES.treeClear;
    const pts: { x: number; y: number; z: number; pad: number; trunk: boolean }[] = [];
    for (const t of colossalTrees()) {
      for (const b of t.wood) for (const q of blockCorners(b)) pts.push({ ...q, pad: 0, trunk: b.kind === "tallo" || b.kind === "raiz" });
      for (const f of t.leaves) pts.push({ ...f.c, pad: Math.max(f.size.w, f.size.h, f.size.d) / 2, trunk: false });
    }
    // T37: the cedars at half the base's radius spread their tiers over the middle (from 215 m up); this cell, 558 m
    // up, swings its way down through their height, so only their trunks are checked on her way (T25 brings the comb
    // down to 90 m, under every crown: then check the whole trees again).
    const trunks = pts.filter((q) => q.trunk);
    expect(pts.length).toBeGreaterThan(1000);
    // The cell: a hexagonal tube on the axis.
    for (const q of pts) {
      const inBand = q.y + q.pad > c.top - c.h - clear && q.y - q.pad < c.top + clear;
      if (inBand) expect(Math.hypot(q.x - c.x, q.z - c.z) - q.pad - c.r, `${q.x.toFixed(0)}, ${q.y.toFixed(0)}, ${q.z.toFixed(0)}`).toBeGreaterThan(clear);
    }
    // Her way down from the cell's mouth to her perch, her body (half her length and her wings round her middle) clear.
    for (let i = 0; i <= 100; i++) {
      const f = i / 100;
      const b = bajadaAbeja(p, f);
      expect(b.y, `f ${f}`).toBeLessThanOrEqual(c.top - c.h);
      // Level from the cell's mouth on (s3-bee-pupa.ts): her legs ~0,15 of her length under her middle.
      expect(b.y - 0.15 * L, `f ${f}`).toBeGreaterThan(GIANT.deckY);
      let near = Infinity;
      for (const q of trunks) near = Math.min(near, Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z) - q.pad);
      expect(near - 0.6 * L, `f ${f}`).toBeGreaterThan(clear);
    }
    const end = bajadaAbeja(p, 1);
    expect(Math.hypot(end.x - p.x, end.z - p.z)).toBeLessThan(1e-6);
  });

  it("sin isla (D18, T35), su bajada puede acabar agarrada al tronco donde reposa (T38): de la boca de la celda a ese punto, siempre bajando", () => {
    const fin = { x: HOLLOW.x + 120, y: 60, z: HOLLOW.z - 200 };
    expect(bajadaAbeja(p, 0, fin)).toEqual(bajadaAbeja(p, 0));
    const end = bajadaAbeja(p, 1, fin);
    expect(end.x).toBeCloseTo(fin.x, 6);
    expect(end.y).toBeCloseTo(fin.y, 6);
    expect(end.z).toBeCloseTo(fin.z, 6);
    for (let i = 1; i <= 50; i++) expect(bajadaAbeja(p, i / 50, fin).y).toBeLessThan(bajadaAbeja(p, (i - 1) / 50, fin).y);
  });

  it("el posadero está en el centro del lago, bajo la celda, y no toca nada del campus", () => {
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

  it("se sube andando de la tarima del centro a su galería, y el «Ir» de Áreas la encuentra", () => {
    const pier = L.walkChecks.find((c) => c.id.startsWith("La abeja"))!;
    let b = placeAt(L.world, pier.pts[0]!.x, pier.pts[0]!.y, pier.pts[0]!.z)!;
    expect(b).toBeDefined();
    for (const q of pier.pts.slice(1)) b = walk(L.world, b, q);
    expect(b.area).toBe(PUPA_AREA);
    // From the deck's carpet station, the way graph reaches the lookout; no pier of its own (Berón 2026-11-28).
    expect(shortestWay(L.graph, `${CENTRE_DECK.area}:estacion`, PUPA_POINT)).toBeDefined();
    expect(L.graph.points.some((q) => q.id.startsWith(`${PUPA_AREA}:muelle`))).toBe(false);
    expect(area.point).toBe(PUPA_POINT);
  });

  it("el camino del grafo desde la estación del centro hasta el mirador se anda entero sin caer al lago", () => {
    const way = shortestWay(L.graph, `${CENTRE_DECK.area}:estacion`, PUPA_POINT)!;
    expect(way.length).toBeGreaterThanOrEqual(2);
    let b = placeAt(L.world, way[0]!.x, way[0]!.y, way[0]!.z)!;
    for (const q of way.slice(1)) {
      b = walk(L.world, b, q);
      expect(b.motion, q.id).not.toBe("agua");
      expect(Math.hypot(b.x - q.x, b.z - q.z), q.id).toBeLessThan(0.3);
    }
    expect(b.area).toBe(PUPA_AREA);
  });

  it("«Ir» andando desde la estación del centro (el juego, k = 1): cada paso del camino sobre suelo, nunca en el lago", () => {
    const G = buildLayout(1);
    const way = shortestWay(G.graph, `${CENTRE_DECK.area}:estacion`, PUPA_POINT)!;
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

  it("el posadero toma el sitio que deja el campus; la celda no depende de él", () => {
    const narrow = pupaPlan([{ x0: HOLLOW.x + 20, x1: HOLLOW.x + 40, z0: HOLLOW.z - 5, z1: HOLLOW.z + 5, y0: 100, y1: 200 }]);
    expect(narrow.gallery.x1).toBeLessThan(HOLLOW.x + 20);
    expect(narrow.cell).toEqual(p.cell);
    expect(hollowObstacles({ floors: [], solids: [] })).toEqual([]);
  });
});
