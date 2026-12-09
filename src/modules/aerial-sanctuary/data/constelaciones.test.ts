import { describe, expect, it } from "vitest";
import { HOLLOW, NAVE, ceilingAt } from "./montana";
import {
  CONSTELLATIONS,
  CONSTELLATION_SCALE,
  CONSTELLATION_SOURCE,
  SGR_A_DRAWN_REACH_DEG,
  SGR_A_SKY,
  SKY_STARS,
  constellationLabel,
  constellationPaths,
  apexDir,
  apexWorld,
  fromSgrDeg,
  skyChart,
  skyStar,
} from "./constelaciones";
import { muralCoords, muralDiscs } from "./muros-nave";
import { DOME, domePoint } from "./cielo-nave";

const deg = (c: { x: number; y: number }) => Math.hypot(c.x, c.y) * DOME.thetaMaxDeg;
const chartOf = (hip: number) => {
  const s = skyStar(hip);
  return skyChart(s.raDeg, s.decDeg);
};
/** The arrow's tip of Sagittarius (3 Sgr): it points at Sagittarius A* and lies under its drawing. */
const ARROW_TIP = 87072;

describe("D17, D31: las constelaciones reales alrededor de Sagitario A*, en la punta de arriba", () => {
  it("Sagitario, Escorpio y Ofiuco, y sus vecinas, con sus estrellas unidas por líneas (Stellarium, IAU, Hipparcos)", () => {
    const ids = CONSTELLATIONS.map((c) => c.id);
    for (const id of ["sagitario", "escorpio", "ofiuco"]) expect(ids).toContain(id);
    expect(ids.length).toBeGreaterThanOrEqual(6);
    const used = new Set(CONSTELLATIONS.flatMap((c) => c.lines.flat()));
    for (const h of used) expect(() => skyStar(h)).not.toThrow();
    expect(new Set(SKY_STARS.map((s) => s.hip))).toEqual(used);
    expect(CONSTELLATION_SOURCE).toMatch(/Stellarium/);
    expect(CONSTELLATION_SOURCE).toMatch(/Hipparcos/);
    expect(CONSTELLATION_SOURCE).toMatch(/IAU/);
    expect(SGR_A_SKY.source).toMatch(/SIMBAD/);
  });

  it("las posiciones son las reales: Antares, Shaula y Rasalhague; el pico de la Tetera a menos de 5° de Sagitario A*", () => {
    const by = (name: string) => SKY_STARS.find((s) => s.name.includes(name))!;
    expect(by("Antares")).toMatchObject({ raDeg: expect.closeTo(247.35, 1), decDeg: expect.closeTo(-26.43, 1) });
    expect(by("Antares").mag).toBeLessThan(1.2);
    expect(by("Shaula").decDeg).toBeCloseTo(-37.1, 1);
    expect(by("Rasalhague").decDeg).toBeCloseTo(12.56, 1);
    const alnasl = by("Alnasl");
    expect(fromSgrDeg(alnasl.raDeg, alnasl.decDeg)).toBeGreaterThan(4);
    expect(fromSgrDeg(alnasl.raDeg, alnasl.decDeg)).toBeLessThan(5);
  });

  it("rodean a Sagitario A*: Sagitario al este, Escorpio al oeste, Ofiuco al norte, como se ven desde la Tierra mirando arriba desde las compuertas (el cielo norte hacia la cara sur, arriba en su vista)", () => {
    const at = (id: string) => constellationLabel(CONSTELLATIONS.find((c) => c.id === id)!);
    expect(at("sagitario").x).toBeGreaterThan(0);
    expect(at("escorpio").x).toBeLessThan(0);
    expect(at("ofiuco").y).toBeLessThan(0);
    // Not mirrored: the chart reads unmirrored from under it (data/cielo-nave.ts DOME), and on the Earth's sky, looking
    // up, the east is a quarter turn counter-clockwise from the north (north up, east left): the same turn here.
    const n = skyChart(SGR_A_SKY.raDeg, SGR_A_SKY.decDeg + 5);
    const e = skyChart(SGR_A_SKY.raDeg + 5, SGR_A_SKY.decDeg);
    expect(n.x * e.y - n.y * e.x).toBeGreaterThan(0);
    // Round it on every side: the figures' middles in all four quarters.
    const quarters = new Set(CONSTELLATIONS.map((c) => {
      const p = constellationLabel(c);
      return `${p.x > 0 ? "E" : "O"}${p.y > 0 ? "N" : "S"}`;
    }));
    expect(quarters.size).toBe(4);
    // The chart keeps the sky's angles, CONSTELLATION_SCALE times.
    const s = skyStar(80763);
    expect(deg(chartOf(80763))).toBeCloseTo(CONSTELLATION_SCALE * fromSgrDeg(s.raDeg, s.decDeg), 6);
  });

  it("todas en las caras de arriba, dentro de la Vía Láctea del lienzo, y ninguna bajo el dibujo de Sagitario A* (salvo la punta de la flecha, que lo señala)", () => {
    for (const s of SKY_STARS) {
      const c = chartOf(s.hip);
      expect(Math.hypot(c.x, c.y), s.name).toBeLessThan(0.82);
      if (s.hip !== ARROW_TIP) expect(deg(c), s.name).toBeGreaterThan(SGR_A_DRAWN_REACH_DEG);
      const p = apexWorld(c);
      expect(p.y, s.name).toBeGreaterThan(NAVE.wallTopY);
      expect(Math.abs(p.y - ceilingAt(p.x, p.z)), s.name).toBeLessThan(2);
      // The upper sky's canvas puts it where the line is.
      const back = domePoint(p);
      expect(back.x, s.name).toBeCloseTo(c.x, 2);
      expect(back.y, s.name).toBeCloseTo(c.y, 2);
    }
    expect(deg(chartOf(ARROW_TIP))).toBeLessThan(SGR_A_DRAWN_REACH_DEG);
    const d = apexDir({ x: 0, y: 0 });
    expect(d).toEqual({ x: 0, y: 1, z: 0 });
    expect(apexWorld({ x: 0, y: 0 }, 0)).toMatchObject({ x: expect.closeTo(HOLLOW.x, 3), y: expect.closeTo(NAVE.apexY, 1), z: expect.closeTo(HOLLOW.z, 3) });
  });

  it("ningún planeta tapa una estrella de las constelaciones", () => {
    for (const s of SKY_STARS)
      for (const m of muralDiscs()) expect(muralCoords(m, apexDir(chartOf(s.hip))).r, `${m.id} tapa ${s.name || s.hip}`).toBeGreaterThan(1.05);
  });

  it("baratas: menos de 1 000 tramos de línea", () => {
    const segs = constellationPaths().reduce((a, p) => a + p.pts.length - 1, 0);
    expect(segs).toBeGreaterThan(80);
    expect(segs).toBeLessThan(1000);
  });
});
