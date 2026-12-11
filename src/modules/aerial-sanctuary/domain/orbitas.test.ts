import { describe, expect, it } from "vitest";
import { OBLICUIDAD_J2000, angleDeg, circular, comprimido, eclipticaAEcuatorial, eclipticaAEsfera, ecuatorialAEcliptica, ecuatorialAGalactica, galacticaAEsfera, giro, poloDe, type V3 } from "./orbitas";

const len = (v: V3) => Math.hypot(v.x, v.y, v.z);
const RAD = Math.PI / 180;
/** The galactic longitude and latitude of a galactic vector, degrees. */
const lb = (v: V3) => ({ l: ((Math.atan2(v.y, v.x) / RAD) % 360 + 360) % 360, b: Math.asin(v.z / len(v)) / RAD });

describe("órbitas: el cielo real pasado a la esfera (D43, T50)", () => {
  it("el tiempo comprimido guarda el orden y el sentido: un año, `base`; más largo, más lento; retrógrado, negativo", () => {
    expect(comprimido(365.25, { base: 60, k: 0.2 })).toBeCloseTo(60, 9);
    expect(comprimido(4332.6, { base: 60, k: 0.2 })).toBeGreaterThan(comprimido(686.98, { base: 60, k: 0.2 }));
    expect(comprimido(-243.02, { base: 60, k: 0.2 })).toBeLessThan(0);
    // The square root keeps four years as twice one.
    expect(comprimido(4 * 365.25, { base: 10, k: 0.5 })).toBeCloseTo(20, 9);
  });

  it("de ecuatoriales a galácticas (Hipparcos): Sagitario A* cae en el centro de la galaxia y el polo norte galáctico arriba", () => {
    const sgr = ecuatorialAGalactica(poloDe(266.4168, -29.0078));
    expect(lb(sgr).b).toBeCloseTo(-0.05, 1);
    expect(Math.min(lb(sgr).l, 360 - lb(sgr).l)).toBeLessThan(0.1);
    expect(lb(ecuatorialAGalactica(poloDe(192.8595, 27.1283))).b).toBeCloseTo(90, 2);
    // The north ecliptic pole: l 96,4°, b 29,8° (the ecliptic is ~60° from the galaxy's plane).
    const nep = ecuatorialAGalactica(eclipticaAEcuatorial({ x: 0, y: 0, z: 1 }));
    expect(lb(nep).l).toBeCloseTo(96.38, 1);
    expect(lb(nep).b).toBeCloseTo(29.81, 1);
  });

  it("de galácticas a la esfera: el norte galáctico arriba, el centro hacia el agujero negro desde donde está el Sol", () => {
    const phi0 = -90;
    expect(galacticaAEsfera({ x: 0, y: 0, z: 1 }, phi0)).toEqual(expect.objectContaining({ y: 1 }));
    // The Sun at phi0 = −90° (south of the middle, −z): the galaxy's centre is to its north (+z).
    const gc = galacticaAEsfera({ x: 1, y: 0, z: 0 }, phi0);
    expect(gc.z).toBeCloseTo(1, 9);
    // Its motion (l = 90°) and its place give an angular momentum towards the south galactic pole (−y): the galaxy turns
    // clockwise seen from its north pole.
    const r = { x: 0, y: 0, z: -1 };
    const v = galacticaAEsfera({ x: 0, y: 1, z: 0 }, phi0);
    expect(r.z * v.x - r.x * v.z).toBeLessThan(0);
  });

  it("una órbita circular con su inclinación y su nodo: en su radio, a lo sumo su inclinación fuera del plano", () => {
    for (let L = 0; L < 360; L += 30) {
      const p = circular({ a: 10, incDeg: 7, nodeDeg: 48.3, L0Deg: L }, 0, 1);
      expect(len(p)).toBeCloseTo(10, 9);
      expect(Math.abs(p.z)).toBeLessThanOrEqual(10 * Math.sin(7 * RAD) + 1e-9);
    }
    // Counter-clockwise seen from the plane's north (prograde): a quarter of its period later, a quarter turn on.
    const a = circular({ a: 1, incDeg: 0, nodeDeg: 0, L0Deg: 0 }, 0, 100);
    const b = circular({ a: 1, incDeg: 0, nodeDeg: 0, L0Deg: 0 }, 25, 100);
    expect(a.x * b.y - a.y * b.x).toBeCloseTo(1, 9);
  });

  it("el giro sobre su polo (IAU): el polo queda quieto y el meridiano da la vuelta en su periodo, al revés si es negativo", () => {
    const p = poloDe(272.76, 67.16);
    const e0 = giro(p, 0, 10);
    const e1 = giro(p, 2.5, 10);
    expect(angleDeg(e0.y, p)).toBeLessThan(1e-6);
    expect(angleDeg(e0.x, e1.x)).toBeCloseTo(90, 6);
    const back = giro(p, 2.5, -10);
    // The same quarter turn the other way.
    const c = e1.x;
    const d = back.x;
    expect(angleDeg(c, d)).toBeCloseTo(180, 6);
    // The meridian starts at the node of the body's equator on the sky's equator (IAU): in that equator.
    expect(Math.abs(e0.x.z)).toBeLessThan(1e-9);
  });

  it("D78 (T68): de ecuatoriales a la eclíptica (la vuelta de eclipticaAEcuatorial) y de la eclíptica a la nave (su norte arriba)", () => {
    const v = { x: 0.3, y: -0.5, z: 0.81 };
    const w = ecuatorialAEcliptica(eclipticaAEcuatorial(v));
    expect(w.x).toBeCloseTo(v.x, 12);
    expect(w.y).toBeCloseTo(v.y, 12);
    expect(w.z).toBeCloseTo(v.z, 12);
    // The ecliptic's north pole, up; a turn (right-handed): x × y = z stays so in the hall.
    const n = eclipticaAEsfera({ x: 0, y: 0, z: 1 });
    expect(angleDeg(n, { x: 0, y: 1, z: 0 })).toBeCloseTo(0, 9);
    const x = eclipticaAEsfera({ x: 1, y: 0, z: 0 });
    const y = eclipticaAEsfera({ x: 0, y: 1, z: 0 });
    expect(x.y * y.z - x.z * y.y).toBeCloseTo(n.x, 12);
    expect(x.z * y.x - x.x * y.z).toBeCloseTo(n.y, 12);
    expect(x.x * y.y - x.y * y.x).toBeCloseTo(n.z, 12);
    // The Earth's pole, 23,44° from the hall's vertical.
    expect(angleDeg(eclipticaAEsfera(ecuatorialAEcliptica({ x: 0, y: 0, z: 1 })), { x: 0, y: 1, z: 0 })).toBeCloseTo(OBLICUIDAD_J2000, 6);
  });
});
