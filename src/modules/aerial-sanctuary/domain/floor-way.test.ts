import { describe, expect, it } from "vitest";
import { floorWay, openGrid } from "./floor-way";

const crosses = (a: { x: number; z: number }, b: { x: number; z: number }, t: { x0: number; x1: number; z0: number; z1: number }) => {
  for (let j = 0; j <= 200; j++) {
    const x = a.x + ((b.x - a.x) * j) / 200;
    const z = a.z + ((b.z - a.z) * j) / 200;
    if (x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1) return true;
  }
  return false;
};

describe("una manera de cruzar un piso amueblado (floorWay)", () => {
  const floor = [{ x0: 0, x1: 20, z0: 0, z1: 20 }];
  it("en un piso vacío va recto", () => {
    const w = floorWay(floor, [], { x: 2, z: 2 }, { x: 18, z: 18 })!;
    expect(w).toEqual([{ x: 2, z: 2 }, { x: 18, z: 18 }]);
  });
  it("rodea un mueble sin atravesarlo y solo guarda las esquinas", () => {
    const sofa = { x0: 5, x1: 15, z0: 8, z1: 12 };
    const w = floorWay(floor, [sofa], { x: 10, z: 2 }, { x: 10, z: 18 })!;
    expect(w.length).toBeGreaterThan(2);
    expect(w.length).toBeLessThan(8);
    for (let i = 1; i < w.length; i++) expect(crosses(w[i - 1]!, w[i]!, sofa)).toBe(false);
    expect(w.at(-1)).toEqual({ x: 10, z: 18 });
  });
  it("si el destino es el mueble, acaba junto a él (near)", () => {
    const table = { x0: 9, x1: 11, z0: 9, z1: 11 };
    expect(floorWay(floor, [table], { x: 2, z: 2 }, { x: 10, z: 10 })).toBeUndefined();
    const w = floorWay(floor, [table], { x: 2, z: 2 }, { x: 10, z: 10 }, { near: 2 })!;
    const e = w.at(-1)!;
    expect(Math.hypot(e.x - 10, e.z - 10)).toBeLessThan(2);
    expect(e.x > 9 - 0.4 && e.x < 11 + 0.4 && e.z > 9 - 0.4 && e.z < 11 + 0.4).toBe(false);
  });
  it("pasa de un rectángulo a otro (un rellano) y no sale del piso", () => {
    const two = [...floor, { x0: 20, x1: 26, z0: 8, z1: 12 }];
    const w = floorWay(two, [], { x: 2, z: 2 }, { x: 25, z: 10 })!;
    expect(w.at(-1)).toEqual({ x: 25, z: 10 });
    expect(floorWay(floor, [], { x: 2, z: 2 }, { x: 25, z: 10 })).toBeUndefined();
  });
  it("sin camino (un muro de lado a lado), no hay manera", () => {
    expect(floorWay(floor, [{ x0: -1, x1: 21, z0: 9, z1: 11 }], { x: 10, z: 2 }, { x: 10, z: 18 })).toBeUndefined();
  });
});

describe("la rejilla de un piso (openGrid), rápida en los pisos grandes (T17)", () => {
  /** Its definition, cell by cell: the middle on a floor, a body's half round it on a floor too, and off every thing. */
  const naive = (floors: { x0: number; x1: number; z0: number; z1: number }[], things: typeof floors, c: number, r: number) => {
    const x0 = Math.min(...floors.map((f) => f.x0));
    const z0 = Math.min(...floors.map((f) => f.z0));
    const nx = Math.ceil((Math.max(...floors.map((f) => f.x1)) - x0) / c);
    const nz = Math.ceil((Math.max(...floors.map((f) => f.z1)) - z0) / c);
    const on = (x: number, z: number, e: number) => floors.some((f) => x >= f.x0 - e && x <= f.x1 + e && z >= f.z0 - e && z <= f.z1 + e);
    const open = new Uint8Array(nx * nz);
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        const x = x0 + (i + 0.5) * c;
        const z = z0 + (k + 0.5) * c;
        const free = on(x, z, 0) && on(x - r, z, 1e-6) && on(x + r, z, 1e-6) && on(x, z - r, 1e-6) && on(x, z + r, 1e-6) && !things.some((t) => x > t.x0 - r && x < t.x1 + r && z > t.z0 - r && z < t.z1 + r);
        open[i * nz + k] = free ? 1 : 0;
      }
    return open;
  };
  it("abre las mismas celdas que su definición, con muchos pisos que se tocan y cosas encima", () => {
    let s = 7;
    const R = (a: number, b: number) => {
      s = (s * 16807) % 2147483647;
      return a + ((s % 100000) / 100000) * (b - a);
    };
    for (let n = 0; n < 6; n++) {
      const floors = Array.from({ length: 12 }, () => {
        const x = Math.round(R(0, 60));
        const z = Math.round(R(0, 30));
        return { x0: x, x1: x + Math.round(R(3, 25)), z0: z, z1: z + Math.round(R(3, 15)) };
      });
      const things = Array.from({ length: 30 }, () => {
        const x = R(0, 80);
        const z = R(0, 40);
        return { x0: x, x1: x + R(0.3, 3), z0: z, z1: z + R(0.3, 3) };
      });
      const g = openGrid(floors, things, 0.5, 0.4)!;
      expect([...g.open]).toEqual([...naive(floors, things, 0.5, 0.4)]);
    }
  });
});

/**
 * Its straight stretches keep the body's room from every thing, not only from the grid's cells (D36: the bee's way on the
 * training platform passed 0,2 m from a door's jamb: the line of sight looked at cells, 0,5 m, not at the things).
 */
describe("cada tramo guarda el radio del cuerpo de cada cosa (no solo de las celdas)", () => {
  const floor = [{ x0: 0, x1: 30, z0: 0, z1: 30 }];
  const jambs = [
    { x0: 9.5, x1: 11.5, z0: 9.77, z1: 9.97 },
    { x0: 17.1, x1: 17.3, z0: 12, z1: 14.3 },
    { x0: 5.2, x1: 6.9, z0: 20.4, z1: 20.6 },
    { x0: 21.3, x1: 21.5, z0: 4.1, z1: 6.2 },
  ];
  const gap = (p: { x: number; z: number }, t: (typeof jambs)[number]) => Math.hypot(Math.max(t.x0 - p.x, 0, p.x - t.x1), Math.max(t.z0 - p.z, 0, p.z - t.z1));
  it("con el cuerpo de 0,4 m, ningún tramo pasa a menos de 0,35 m de una cosa", () => {
    let worst = Infinity;
    for (let a = 0; a < 40; a++)
      for (const b of [3, 11, 23]) {
        const from = { x: 1 + ((a * 7.3) % 28), z: 1 + ((a * 3.1) % 28) };
        const to = { x: 1 + ((b * 5.7 + a) % 28), z: 29 - ((b * 2.3 + a * 1.7) % 28) };
        const w = floorWay(floor, jambs, from, to);
        if (!w) continue;
        for (let i = 1; i < w.length; i++)
          for (let j = 0; j <= 400; j++) {
            const p = { x: w[i - 1]!.x + ((w[i]!.x - w[i - 1]!.x) * j) / 400, z: w[i - 1]!.z + ((w[i]!.z - w[i - 1]!.z) * j) / 400 };
            // Its start and end may be where she is or wants to be.
            if (Math.hypot(p.x - from.x, p.z - from.z) < 0.8 || Math.hypot(p.x - to.x, p.z - to.z) < 0.8) continue;
            for (const t of jambs) worst = Math.min(worst, gap(p, t));
          }
      }
    expect(worst).toBeGreaterThanOrEqual(0.35);
  });
});
