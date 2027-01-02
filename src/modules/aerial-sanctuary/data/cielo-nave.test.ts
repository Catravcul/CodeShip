import { describe, expect, it } from "vitest";
import { HOLLOW, NAVE } from "./montana";
import { sistemaSolarEn } from "./centro-galactico";
import { DOME, GALAXY_ON_SKY, MILKY, SGR_A, SKY, domePoint, domePointAbajo, galaxyDome, milkyWay } from "./cielo-nave";
import { ESFERA, sphereDir, spherePoint } from "./esfera";

const dist = (a: { x: number; y: number }, b: { x: number; y: number } = { x: 0, y: 0 }) => Math.hypot(a.x - b.x, a.y - b.y);
/** The direction from the island of a point of the chart. */
const chartDir = (c: { x: number; y: number }) => {
  const th = Math.hypot(c.x, c.y) * ((DOME.thetaMaxDeg * Math.PI) / 180);
  const h = Math.hypot(c.x, c.y) || 1;
  return { x: (c.x / h) * Math.sin(th), y: Math.cos(th), z: (c.y / h) * Math.sin(th) };
};

describe("Toda la nave es el espacio: un solo cielo del pie de los muros al vértice, y el suelo (D2, 2026-12-08)", () => {
  const len = (p: { x: number; y: number }) => Math.hypot(p.x, p.y);

  it("sin paneles: empieza en la superficie del lago (el ecuador de la esfera, D36); bajo ella, el cielo de la mitad de abajo (data/esfera.ts)", () => {
    expect(SKY.fromY).toBe(NAVE.waistY);
    expect("floorY" in SKY).toBe(false);
  });

  it("una sola proyección desde el centro de la esfera (D36): el polo de arriba en el centro, cada lado hacia el suyo, el ángulo desde el polo proporcional al radio en el mapa", () => {
    const apex = domePoint({ x: HOLLOW.x, y: NAVE.apexY, z: HOLLOW.z });
    expect(len(apex)).toBeLessThan(1e-9);
    // x towards the east, y towards the north (seen from under it, north up, the east is on the right).
    const at = (t: number, f: number) => domePoint(spherePoint(sphereDir(t, f)));
    expect(at(80, 90).y).toBeGreaterThan(0.8);
    expect(at(80, 280).y).toBeLessThan(-0.8);
    expect(at(80, 0).x).toBeGreaterThan(0.8);
    expect(at(80, 180).x).toBeLessThan(-0.8);
    // On the sphere the chart is exact: its radius is the angle from the pole over thetaMaxDeg, never folded.
    for (const f of [0, 45, 133, 270])
      for (let t = 5; t <= 90; t += 5) expect(len(at(t, f))).toBeCloseTo(t / DOME.thetaMaxDeg, 9);
    expect(DOME.thetaMaxDeg).toBeLessThanOrEqual(90);
  });

  it("D31: la Vía Láctea, un mapa centrado en Sagitario A* en el vértice; el sitio del Sol hacia la cara norte; el sistema solar, lejos del techo (D43)", () => {
    const m = milkyWay();
    expect(len(galaxyDome(m.sgrA))).toBeLessThan(1e-9);
    expect(SGR_A).toMatchObject({ x: HOLLOW.x, y: NAVE.apexY, z: HOLLOW.z });
    expect(len(domePoint(SGR_A))).toBeLessThan(1e-9);
    // D63 (T59): its rim nearly at the equator, inside the chart, all round.
    expect(len(galaxyDome({ x: MILKY.diameterLy / 2, y: 0 })) * DOME.thetaMaxDeg).toBeCloseTo(GALAXY_ON_SKY.rimDeg, 6);
    expect(GALAXY_ON_SKY.rimDeg).toBeGreaterThan(82);
    expect(GALAXY_ON_SKY.rimDeg).toBeLessThan(DOME.thetaMaxDeg);
    // The Sun's place, 27 000 ly out, towards the north face (in front of whoever comes in by the south gates).
    const sun = galaxyDome(m.sun);
    expect(sun.y).toBeGreaterThan(Math.abs(sun.x));
    // Off the north–south axis, so the bee's cell on the axis does not hide it from the south gates.
    expect(Math.abs(sun.x)).toBeGreaterThan(0.1);
    expect(len(sun) * DOME.thetaMaxDeg).toBeCloseTo((GALAXY_ON_SKY.rimDeg * MILKY.sunLy) / (MILKY.diameterLy / 2), 6);
    // Nothing of the solar system on the sky: it goes round the black hole in the middle (D43, T50), far under the roof.
    for (const b of sistemaSolarEn(0)) expect(b.centro.y, b.id).toBeLessThan(NAVE.apexY / 2);
    // No mirror: the arms still trail (clockwise seen from under the north galactic pole).
    const a = galaxyDome({ x: 1000, y: 0 });
    const b = galaxyDome({ x: 0, y: 1000 });
    expect(a.x * b.y - a.y * b.x).toBeGreaterThan(0);
  });
});

describe("La Vía Láctea y Sagitario A*", () => {
  const m = milkyWay();
  it("Sagitario A* en el centro de la galaxia, con su masa y la imagen del EHT; el Sol a 27 000 años luz", () => {
    expect(m.sgrA.x).toBe(0);
    expect(m.sgrA.y).toBe(0);
    expect(m.sgrA.massSun).toBeCloseTo(4.3e6, -5);
    expect(m.sgrA.source).toMatch(/EHT|Event Horizon/);
    expect(m.sun.distLy).toBeGreaterThan(25_000);
    expect(dist(m.sun)).toBeCloseTo(m.sun.distLy, -2);
  });

  it("dos brazos mayores (Escudo-Centauro y Perseo), dos menores (Norma y Sagitario) y el de Orión con el Sol; Perseo por fuera del Sol, Sagitario por dentro", () => {
    const names = m.arms.map((a) => a.id).sort();
    expect(names).toEqual(["norma", "orion", "perseo", "sagitario", "escudo-centauro"].sort());
    expect(m.arms.filter((a) => a.major).map((a) => a.id).sort()).toEqual(["escudo-centauro", "perseo"]);
    for (const a of m.arms) for (const p of a.pts) expect(dist(p), a.id).toBeLessThanOrEqual(MILKY.diameterLy / 2 + 1);
    const along = (id: string) => {
      const a = m.arms.find((x) => x.id === id)!;
      // Where the arm crosses the Sun's direction (+y): its point nearest that ray.
      return a.pts.filter((p) => p.y > 0 && Math.abs(p.x) < 1800).map((p) => dist(p));
    };
    expect(Math.min(...along("perseo"))).toBeGreaterThan(dist(m.sun));
    expect(along("sagitario").some((r) => r < dist(m.sun))).toBe(true);
    const orion = m.arms.find((a) => a.id === "orion")!;
    expect(Math.min(...orion.pts.map((p) => dist(p, m.sun)))).toBeLessThan(600);
  });

  it("D63: la Vía Láctea envuelve la esfera entera: la de abajo es su espejo por el plano del lago (la galaxia vista desde su polo sur) y las dos se unen en el ecuador", () => {
    expect(DOME.thetaMaxDeg).toBe(90);
    const len = (p: { x: number; y: number }) => Math.hypot(p.x, p.y);
    const C = ESFERA.centre;
    for (const f of [0, 37, 90, 151, 222, 300]) {
      const a = (f * Math.PI) / 180;
      // On the equator both charts give the same point (no seam), at the chart's rim.
      const eq = { x: C.x + Math.cos(a) * ESFERA.r, y: C.y, z: C.z + Math.sin(a) * ESFERA.r };
      expect(domePointAbajo(eq).x).toBeCloseTo(domePoint(eq).x, 9);
      expect(domePointAbajo(eq).y).toBeCloseTo(domePoint(eq).y, 9);
      expect(len(domePoint(eq))).toBeCloseTo(1, 9);
      // Under the lake, the mirror of the point over it.
      const up = spherePoint(sphereDir(40, f));
      const down = { x: up.x, y: 2 * C.y - up.y, z: up.z };
      expect(domePointAbajo(down).x).toBeCloseTo(domePoint(up).x, 9);
      expect(domePointAbajo(down).y).toBeCloseTo(domePoint(up).y, 9);
    }
    // Its lower pole, the galaxy's middle seen from the other side.
    expect(len(domePointAbajo({ x: C.x, y: C.y - ESFERA.r, z: C.z }))).toBeLessThan(1e-9);
  });
});
