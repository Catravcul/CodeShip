import { describe, expect, it } from "vitest";
import { HOLLOW, NAVE, ceilingAt } from "./montana";
import { POLANA_MEMBERS } from "@modules/celestial/data/nueva-polana";
import {
  ALFA_CENTAURI,
  AB_ORBIT,
  ASTEROIDS,
  BARNARD,
  EPSILON_ERIDANI,
  MILKY,
  PLANETS,
  SKY,
  SOLAR,
  facePoint,
  milkyWay,
  roofFace,
  skyCharts,
  solarChart,
  type SkyChart,
} from "./cielo-nave";

const charts = skyCharts();
const dist = (a: { x: number; y: number }, b: { x: number; y: number } = { x: 0, y: 0 }) => Math.hypot(a.x - b.x, a.y - b.y);

describe("El cielo de la nave: un sistema en cada cara del techo (montana-hueca.md)", () => {
  it("el sistema solar en la cara norte y un sistema cercano real en cada una de las otras tres", () => {
    expect(charts.map((c) => c.face).sort()).toEqual([0, 1, 2, 3]);
    expect(charts.find((c) => c.face === 2)!.id).toBe("sistema-solar");
    for (const s of [ALFA_CENTAURI, BARNARD, EPSILON_ERIDANI]) {
      expect(charts.find((c) => c.id === s.id)?.face, s.id).toBe(s.face);
      expect(s.distanceLy, s.id).toBeLessThan(12);
      expect(s.planets.length, s.id).toBeGreaterThan(0);
      for (const x of [...s.stars, ...s.planets, ...s.belts]) {
        expect(["real", "en desarrollo"], x.id).toContain(x.label);
        expect(x.source.length, x.id).toBeGreaterThan(15);
      }
    }
  });

  it("los datos cumplen la tercera ley de Kepler (a³/P² = masa, en UA, años y masas solares)", () => {
    const yr = (d: number) => d / 365.25;
    for (const s of [ALFA_CENTAURI, BARNARD, EPSILON_ERIDANI])
      for (const p of s.planets.filter((q) => q.label === "real")) {
        const host = s.stars.find((t) => t.id === p.host)!;
        expect(p.aAU ** 3 / yr(p.periodDays) ** 2 / host.massSun, p.id).toBeCloseTo(1, 1);
      }
    const [a, b] = ALFA_CENTAURI.stars;
    expect(AB_ORBIT.aAU ** 3 / AB_ORBIT.periodYears ** 2 / (a!.massSun + b!.massSun)).toBeCloseTo(1, 1);
    // Barnard: the four planets confirmed in 2025; Proxima b and d; Alpha Cen A's planet only a candidate.
    expect(BARNARD.planets.map((p) => p.id).sort()).toEqual(["barnard-b", "barnard-c", "barnard-d", "barnard-e"]);
    expect(ALFA_CENTAURI.planets.filter((p) => p.label === "real").map((p) => p.id).sort()).toEqual(["proxima-b", "proxima-d"]);
    expect(ALFA_CENTAURI.planets.find((p) => p.id === "alfa-cen-ab")?.label).toBe("en desarrollo");
  });

  it("cada sistema cabe en su disco, sin cuerpos que se toquen, con título y escala escritos", () => {
    for (const c of charts) {
      expect(c.title.length, c.id).toBeGreaterThan(3);
      expect(c.scaleNote.length, c.id).toBeGreaterThan(10);
      const inside = (p: { x: number; y: number }, r: number, what: string) => expect(dist(p) + r, `${c.id} ${what}`).toBeLessThan(SKY.disc.r - 4);
      for (const b of c.bodies) inside(b, b.outer, b.id);
      for (const o of c.orbits) for (const p of o.pts) inside(p, 0, o.id);
      for (const z of c.belts) inside(z, z.r1, z.id);
      for (const i of c.insets) inside(i, i.r, i.id);
      const sep = c.bodies.filter((b) => b.kind !== "asteroide");
      for (let i = 0; i < sep.length; i++)
        for (let j = i + 1; j < sep.length; j++) expect(dist(sep[i]!, sep[j]!), `${c.id} ${sep[i]!.id} ${sep[j]!.id}`).toBeGreaterThan(sep[i]!.outer + sep[j]!.outer);
    }
  });

  it("los discos, en su cara del techo, bajo él y lejos de la Vía Láctea del vértice; se ven desde abajo (≥ 600 m)", () => {
    expect(2 * SKY.disc.r).toBeGreaterThanOrEqual(600);
    for (let face = 0; face < 4; face++)
      for (let k = 0; k < 24; k++) {
        const a = (k * Math.PI) / 12;
        const p = facePoint(face, SKY.disc.r * Math.cos(a), SKY.disc.s + SKY.disc.r * Math.sin(a));
        expect(roofFace(p.x - HOLLOW.x, p.z - HOLLOW.z), `${face} ${k}`).toBe(face);
        expect(ceilingAt(p.x, p.z) - p.y, `${face} ${k}`).toBeCloseTo(SKY.depth, 6);
        expect(Math.max(Math.abs(p.x - HOLLOW.x), Math.abs(p.z - HOLLOW.z)), `${face} ${k}`).toBeGreaterThan(MILKY.r + 10);
        expect(p.y, `${face} ${k}`).toBeGreaterThan(NAVE.wallTopY);
      }
    // u runs along the wall as the murals do (left to right seen from inside), s up the slope to the apex.
    const top = facePoint(2, 0, 10_000);
    expect(top.x).toBeCloseTo(HOLLOW.x, 6);
  });
});

describe("El sistema solar en la cara norte", () => {
  const c: SkyChart = solarChart();
  const planets = c.bodies.filter((b) => b.kind === "planeta");

  it("el Sol en medio; los ocho planetas y los asteroides del santuario 6 (Polana, su familia, Bennu)", () => {
    expect(dist(c.bodies.find((b) => b.id === "sol")!)).toBe(0);
    expect(planets.map((p) => p.id)).toEqual(PLANETS.map((p) => p.id));
    const ast = c.bodies.filter((b) => b.kind === "asteroide").map((b) => b.id);
    expect(ast).toEqual(ASTEROIDS.map((a) => a.id));
    for (const id of ["142-polana", "101955-bennu", ...POLANA_MEMBERS.map((m) => m.id)]) expect(ast, id).toContain(id);
    expect(c.belts.map((b) => b.id).sort()).toEqual(["cinturon-asteroides", "cinturon-kuiper"]);
  });

  it("órbitas reales escaladas en raíz: cada una con su forma (a, e de JPL), su semieje dibujado K·√a", () => {
    const a = Object.fromEntries(c.orbits.map((o) => [o.id, o]));
    expect(a["tierra"]!.aM).toBeCloseTo(SOLAR.K, 1);
    expect(a["neptuno"]!.aM / a["tierra"]!.aM).toBeCloseTo(Math.sqrt(30.07), 1);
    for (const o of c.orbits) {
      const d = o.pts.map((p) => dist(p));
      // The ecliptic's tilt shortens a little; the shape is the real one.
      expect(Math.min(...d) / o.aM, o.id).toBeCloseTo(1 - o.e, 1);
      expect(Math.max(...d) / o.aM, o.id).toBeCloseTo(1 + o.e, 1);
      const b = c.bodies.find((x) => x.id === o.id)!;
      const near = Math.min(...o.pts.map((p) => dist(p, b)));
      expect(near, o.id).toBeLessThan((2 * Math.PI * o.aM) / o.pts.length + 1);
    }
    // Mercury far enough from the Sun to be seen (in linear it would be 4 m away).
    expect(a["mercurio"]!.aM).toBeGreaterThan(20);
  });
});

describe("La Vía Láctea en la punta y Sagitario A* en el vértice", () => {
  const m = milkyWay();
  it("Sagitario A* en el centro (el vértice), con su masa y la imagen del EHT; el Sol a 27 000 años luz, hacia la cara norte", () => {
    expect(m.sgrA.x).toBe(0);
    expect(m.sgrA.y).toBe(0);
    expect(m.sgrA.massSun).toBeCloseTo(4.3e6, -5);
    expect(m.sgrA.source).toMatch(/EHT|Event Horizon/);
    expect(m.sun.distLy).toBeGreaterThan(25_000);
    expect(dist(m.sun) * MILKY.lyPerM).toBeCloseTo(m.sun.distLy, -2);
    expect(roofFace(-m.sun.x, m.sun.y)).toBe(2);
    expect(MILKY.diameterLy / MILKY.lyPerM).toBeLessThanOrEqual(2 * MILKY.r);
  });

  it("dos brazos mayores (Escudo-Centauro y Perseo), dos menores (Norma y Sagitario) y el de Orión con el Sol; Perseo por fuera del Sol, Sagitario por dentro", () => {
    const names = m.arms.map((a) => a.id).sort();
    expect(names).toEqual(["norma", "orion", "perseo", "sagitario", "escudo-centauro"].sort());
    expect(m.arms.filter((a) => a.major).map((a) => a.id).sort()).toEqual(["escudo-centauro", "perseo"]);
    for (const a of m.arms) for (const p of a.pts) expect(dist(p), a.id).toBeLessThanOrEqual(MILKY.r);
    const along = (id: string) => {
      const a = m.arms.find((x) => x.id === id)!;
      // Where the arm crosses the Sun's direction (+y): its point nearest that ray.
      return a.pts.filter((p) => p.y > 0 && Math.abs(p.x) < 6).map((p) => dist(p));
    };
    expect(Math.min(...along("perseo"))).toBeGreaterThan(dist(m.sun));
    expect(along("sagitario").some((r) => r < dist(m.sun))).toBe(true);
    const orion = m.arms.find((a) => a.id === "orion")!;
    expect(Math.min(...orion.pts.map((p) => dist(p, m.sun)))).toBeLessThan(2);
  });

  it("todo plano bajo el techo: los 30 m bajo el vértice quedan libres para la celda de la abeja (T8)", () => {
    expect(SKY.depth).toBeLessThan(2);
    expect(SKY.apexFreeM).toBeGreaterThanOrEqual(30);
  });
});
