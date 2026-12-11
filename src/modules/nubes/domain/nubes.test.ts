import { describe, expect, it } from "vitest";
import { bancosAlrededor, cellLayer, cumuloBajoPiso, estandarte, lenticulares, marDeNubes, orograficas, puffCount, wrapAround, type CellLayer, type Cloud } from "./nubes";

const SC: CellLayer = { kind: "estratocumulo", count: 12, half: 2000, base: 700, thick: 220, width: [300, 600], puffs: [4, 6], shade: [0.82, 1] };

/** The lowest and highest points of a cloud's puffs (their ellipsoids), world y. */
const span = (c: Cloud) => ({ lo: Math.min(...c.puffs.map((p) => c.y + p.dy - p.sy)), hi: Math.max(...c.puffs.map((p) => c.y + p.dy + p.sy)) });

describe("cellLayer: a layer of separate cells (stratocumulus, altostratus)", () => {
  it("is the same every time from the same seed", () => {
    expect(cellLayer(7, SC)).toEqual(cellLayer(7, SC));
    expect(cellLayer(7, SC)).not.toEqual(cellLayer(8, SC));
  });

  it("has its count of clouds, each with its puffs, inside the tile", () => {
    const l = cellLayer(1, SC);
    expect(l).toHaveLength(12);
    for (const c of l) {
      expect(c.kind).toBe("estratocumulo");
      expect(c.puffs.length).toBeGreaterThanOrEqual(4);
      expect(c.puffs.length).toBeLessThanOrEqual(6);
      expect(Math.abs(c.x)).toBeLessThanOrEqual(2000);
      expect(Math.abs(c.z)).toBeLessThanOrEqual(2000);
    }
  });

  it("keeps every puff between the layer's base and top", () => {
    for (const c of cellLayer(3, SC)) {
      const s = span(c);
      expect(s.lo).toBeGreaterThanOrEqual(SC.base - 1e-6);
      expect(s.hi).toBeLessThanOrEqual(SC.base + SC.thick + 1e-6);
    }
  });

  it("is flat and wide, not round: every puff wider than tall", () => {
    for (const c of cellLayer(4, SC)) for (const p of c.puffs) expect(Math.min(p.sx, p.sz)).toBeGreaterThan(p.sy);
  });

  it("leaves sky between the cells (they do not overlap, also across the tile's wrap)", () => {
    const l = cellLayer(5, SC);
    const side = 2 * SC.half;
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        let dx = Math.abs(l[i]!.x - l[j]!.x);
        let dz = Math.abs(l[i]!.z - l[j]!.z);
        dx = Math.min(dx, side - dx);
        dz = Math.min(dz, side - dz);
        expect(Math.hypot(dx, dz)).toBeGreaterThan(SC.width[0] * 0.9);
      }
  });

  it("shades the lower puffs darker (the base of a cloud is grey)", () => {
    for (const c of cellLayer(6, SC)) {
      const low = c.puffs.reduce((a, b) => (b.dy < a.dy ? b : a));
      const high = c.puffs.reduce((a, b) => (b.dy > a.dy ? b : a));
      expect(low.shade).toBeLessThanOrEqual(high.shade);
      for (const p of c.puffs) {
        expect(p.shade).toBeGreaterThanOrEqual(SC.shade[0] - 1e-9);
        expect(p.shade).toBeLessThanOrEqual(SC.shade[1] + 1e-9);
      }
    }
  });
});

describe("wrapAround: a layer that never ends (the tile repeats round the camera)", () => {
  it("brings a coordinate to within half a tile of the camera", () => {
    expect(wrapAround(100, 0, 500)).toBe(100);
    expect(wrapAround(900, 0, 500)).toBe(-100);
    expect(wrapAround(-900, 0, 500)).toBe(100);
    expect(wrapAround(100, 4000, 500)).toBe(4100);
    for (const v of [-7777, -1, 0, 333, 12345]) {
      const w = wrapAround(v, 250, 500);
      expect(Math.abs(w - 250)).toBeLessThanOrEqual(500);
      expect(Math.abs(((w - v) / 1000) % 1)).toBeLessThan(1e-9);
    }
  });
});

describe("the mountain's clouds (Karakórum): orographic, lenticular and banner", () => {
  const peak = { x: 1000, y: 520, z: 400 };
  const wind = { x: 1, z: 0 };
  /** A cone: 520 m at the summit, down to the sea 800 m away. */
  const ground = (x: number, z: number) => Math.max(0, 520 - 0.65 * Math.hypot(x - peak.x, z - peak.z));

  it("stacks the lenses above the summit, a little downwind, each higher than the last", () => {
    const l = lenticulares(peak, wind, { count: 3, above: 70, gap: 28, length: 300, width: 160, thick: 20, downwind: 120 });
    expect(l).toHaveLength(3);
    for (let i = 0; i < l.length; i++) {
      const c = l[i]!;
      expect(c.kind).toBe("lenticular");
      expect(span(c).lo).toBeGreaterThan(peak.y);
      expect(c.x).toBeGreaterThan(peak.x);
      if (i) expect(c.y).toBeGreaterThan(l[i - 1]!.y);
      // A lens: long along the wind, thin.
      for (const p of c.puffs) expect(p.sx).toBeGreaterThan(4 * p.sy);
    }
  });

  it("flies the banner from the summit's lee side, growing downwind (Schween et al. 2007)", () => {
    const b = estandarte(2, peak, wind, { length: 260, thick: [18, 60], puffs: 7 });
    expect(b.kind).toBe("estandarte");
    expect(b.puffs).toHaveLength(7);
    const xs = b.puffs.map((p) => b.x + p.dx);
    // All on the lee side (downwind of the summit), attached to it: the first puff reaches back to the summit.
    for (const x of xs) expect(x).toBeGreaterThan(peak.x);
    expect(Math.min(...b.puffs.map((p) => b.x + p.dx - p.sx))).toBeLessThan(peak.x + 15);
    // It grows downwind and hangs about the summit's height.
    for (let i = 1; i < b.puffs.length; i++) expect(b.puffs[i]!.sy).toBeGreaterThanOrEqual(b.puffs[i - 1]!.sy);
    expect(Math.abs(b.y - peak.y)).toBeLessThan(60);
  });

  it("puts the orographic clouds on the windward slope, clear of the ground", () => {
    const o = orograficas(3, peak, wind, ground, { count: 4, from: 120, to: 320, spread: 0.9, clear: 20, width: [80, 140], thick: 40, puffs: [3, 5] });
    expect(o).toHaveLength(4);
    for (const c of o) {
      expect(c.kind).toBe("orografica");
      expect(c.x).toBeLessThan(peak.x);
      for (const p of c.puffs) expect(c.y + p.dy - p.sy).toBeGreaterThanOrEqual(ground(c.x + p.dx, c.z + p.dz) + 20 - 1e-6);
    }
  });

  it("counts puffs (one instance each: the draw budget)", () => {
    expect(puffCount([{ kind: "a", x: 0, y: 0, z: 0, puffs: [{ dx: 0, dy: 0, dz: 0, sx: 1, sy: 1, sz: 1, shade: 1 }] }])).toBe(1);
  });
});

describe("D62: los cúmulos de los pisos, los bancos alrededor de las bases y el mar de nubes", () => {
  it("un cúmulo bajo un piso: su cima, bajo el suelo del piso; su cuerpo, de su grosor y más ancho que el suelo", () => {
    const c = cumuloBajoPiso(11, { x: 100, y: 350, z: -40 }, 60, 80);
    expect(c.kind).toBe("cumulo");
    const s = span(c);
    expect(s.hi).toBeLessThanOrEqual(350);
    expect(s.hi).toBeGreaterThan(345);
    expect(s.lo).toBeGreaterThanOrEqual(350 - 80 - 1e-6);
    expect(s.lo).toBeLessThan(350 - 60);
    const reach = Math.max(...c.puffs.map((p) => Math.hypot(p.dx, p.dz) + Math.max(p.sx, p.sz)));
    expect(reach).toBeGreaterThan(60);
    // Its base flat and greyer than its top.
    const base = c.puffs.filter((p) => c.y + p.dy - p.sy < 350 - 70);
    const top = c.puffs.filter((p) => c.y + p.dy + p.sy > 345);
    expect(Math.max(...base.map((p) => p.shade))).toBeLessThan(Math.min(...top.map((p) => p.shade)));
    expect(cumuloBajoPiso(11, { x: 100, y: 350, z: -40 }, 60, 80)).toEqual(c);
  });

  it("los bancos alrededor de una base: pegados a su borde, sin taparla, poco más altos que el mar", () => {
    const r = { x0: -50, x1: 50, z0: -30, z1: 30 };
    const cs = bancosAlrededor(3, r, { y: -0.6, alto: 6, aparte: 4 });
    expect(cs.length).toBeGreaterThan(6);
    for (const c of cs) {
      const s = span(c);
      expect(s.hi).toBeLessThanOrEqual(-0.6 + 6 + 1e-6);
      for (const p of c.puffs) {
        const x = c.x + p.dx;
        const z = c.z + p.dz;
        // Its middle out of the base and near its edge.
        expect(x < r.x0 - 4 || x > r.x1 + 4 || z < r.z0 - 4 || z > r.z1 + 4).toBe(true);
        expect(Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1)).toBeLessThan(80);
      }
    }
  });

  it("el mar de nubes: lomas bajas sobre el mar, lejos de las islas", () => {
    const isla = { x0: 0, x1: 400, z0: 0, z1: 400 };
    const cs = marDeNubes(5, { half: 3000, count: 60, y: -0.6, alto: 5, width: [120, 260] }, [isla]);
    expect(cs.length).toBe(60);
    for (const c of cs) {
      const s = span(c);
      expect(s.hi).toBeLessThanOrEqual(-0.6 + 5 + 1e-6);
      const reach = Math.max(...c.puffs.map((p) => Math.hypot(p.dx, p.dz) + Math.max(p.sx, p.sz)));
      const dx = Math.max(isla.x0 - c.x, 0, c.x - isla.x1);
      const dz = Math.max(isla.z0 - c.z, 0, c.z - isla.z1);
      expect(Math.hypot(dx, dz)).toBeGreaterThan(reach);
    }
  });
});
