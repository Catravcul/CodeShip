import { describe, expect, it } from "vitest";
import { cellLayer, contornoNube, contornoNubeRedonda, cumuloBajoPiso, estandarte, lenticulares, nubeRodillo, orograficas, puffCount, wrapAround, type CellLayer, type Cloud } from "./nubes";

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

describe("D62: los cúmulos de los pisos; D74: la nube en rodillo de la pista (D76: sin bancos ni mar de nubes)", () => {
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

  it("D74 (T67): una nube en rodillo (volutus) bajo una franja larga: su cima plana bajo ella, de su grosor, a lo largo de toda la franja", () => {
    const r = { x0: -2000, x1: 2000, z0: 100, z1: 220 };
    const c = nubeRodillo(9, r, 340, 110);
    expect(c.kind).toBe("rodillo");
    const s = span(c);
    expect(s.hi).toBeLessThanOrEqual(340);
    expect(s.hi).toBeGreaterThan(335);
    expect(s.lo).toBeGreaterThanOrEqual(340 - 110 - 1e-6);
    expect(s.lo).toBeLessThan(340 - 80);
    // It covers the strip end to end, every 100 m, and is cheap.
    for (let x = r.x0; x <= r.x1; x += 100) expect(c.puffs.some((p) => Math.abs(c.x + p.dx - x) < p.sx && c.y + p.dy + p.sy > 330), String(x)).toBe(true);
    expect(c.puffs.length).toBeLessThan(160);
    expect(nubeRodillo(9, r, 340, 110)).toEqual(c);
  });

});

describe("D103 (T80): la cima de la nube en rodillo, con forma de nube (no un rectángulo)", () => {
  const dentro = (p: { x: number; z: number }, poly: readonly { x: number; z: number }[]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i]!;
      const b = poly[j]!;
      if (a.z > p.z !== b.z > p.z && p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x) c = !c;
    }
    return c;
  };
  for (const r of [{ x0: -600, x1: 600, z0: -40, z1: 40 }, { x0: 100, x1: 160, z0: -500, z1: 500 }]) {
    it(`la pista entera dentro, el borde en bultos redondos que salen como mucho un bulto: ${JSON.stringify(r)}`, () => {
      const L = 30;
      const poly = contornoNube(r, L);
      expect(poly.length).toBeGreaterThan(60);
      for (let x = r.x0; x <= r.x1; x += (r.x1 - r.x0) / 20) for (let z = r.z0; z <= r.z1; z += (r.z1 - r.z0) / 8) expect(dentro({ x, z }, poly), `${x},${z}`).toBe(true);
      const cx = (r.x0 + r.x1) / 2;
      const cz = (r.z0 + r.z1) / 2;
      const hx = (r.x1 - r.x0) / 2;
      const hz = (r.z1 - r.z0) / 2;
      // Fuera del rectángulo, sin pasar de su media anchura y un bulto más.
      const lejos = poly.map((p) => Math.max(Math.abs(p.x - cx) - hx, Math.abs(p.z - cz) - hz));
      for (const d of lejos) expect(d).toBeGreaterThan(0);
      expect(Math.max(...lejos)).toBeLessThanOrEqual(Math.min(hx, hz) + L * 1.4);
      // No es un rectángulo: el borde va y viene (sus bultos).
      const lado = poly.filter((p) => (hx >= hz ? Math.abs(p.x - cx) < hx * 0.8 : Math.abs(p.z - cz) < hz * 0.8)).map((p) => (hx >= hz ? Math.abs(p.z - cz) : Math.abs(p.x - cx)));
      expect(Math.max(...lado) - Math.min(...lado)).toBeGreaterThan(L * 0.3);
    });
  }
});

describe("D105 (T84): sin anillos rígidos alrededor de los pisos del 3: su cima y su borde, de nube", () => {
  it("la cima de cada piso: todo su suelo dentro, el borde en bultos redondos (no un círculo)", () => {
    const c = { x: 1200, z: -300 };
    const r = 55;
    const L = 0.3 * r;
    const poly = contornoNubeRedonda(c, r, L, 4);
    expect(poly.length).toBeGreaterThan(60);
    const d = poly.map((p) => Math.hypot(p.x - c.x, p.z - c.z));
    for (const x of d) expect(x).toBeGreaterThanOrEqual(r - 1e-9);
    expect(Math.max(...d)).toBeLessThanOrEqual(r + L);
    // No es un círculo: el radio va y viene en cada bulto.
    expect(Math.max(...d) - Math.min(...d)).toBeGreaterThan(L * 0.3);
    expect(contornoNubeRedonda(c, r, L, 4)).toEqual(poly);
  });

  it("el cúmulo bajo un piso acaba en un borde de bultos redondos que asoman bajo la cima (no un plato con canto)", () => {
    const top = { x: 100, y: 350, z: -40 };
    const r = 60;
    const c = cumuloBajoPiso(11, top, r, 80);
    // Los bultos del borde: su cima casi a la del piso, su centro cerca del borde y redondos (tan altos como anchos, o casi).
    const borde = c.puffs.filter((p) => c.y + p.dy + p.sy > 345 && Math.hypot(p.dx, p.dz) > 0.8 * r);
    expect(borde.length).toBeGreaterThanOrEqual(10);
    for (const p of borde) expect(p.sy / Math.max(p.sx, p.sz)).toBeGreaterThan(0.5);
    // Rodean todo el piso: ningún hueco de más de 45° sin bulto.
    const az = borde.map((p) => Math.atan2(p.dz, p.dx)).sort((a, b) => a - b);
    for (let i = 0; i < az.length; i++) expect(((az[(i + 1) % az.length]! - az[i]! + 2 * Math.PI) % (2 * Math.PI)) || 2 * Math.PI).toBeLessThan(Math.PI / 4);
    // Y salen más allá de la cima de bultos (que no se vea su canto desde el lado).
    expect(Math.min(...borde.map((p) => Math.hypot(p.dx, p.dz) + Math.max(p.sx, p.sz)))).toBeGreaterThan(r * 1.05);
  });
});
