import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { GATE_H_M, GATE_HALF_M, gates } from "./bioma-island";
import { GATE_TUNNEL, HOLLOW, NAVE, ceilingAt, floorAt, gateAlongWall } from "./montana";
import {
  CULTURES,
  EGYPT_GODS,
  GARDINER,
  GLYPH_PHRASES,
  MURAL_EYE,
  MURAL_FRAME,
  MURAL_PLANETS,
  MURAL_PLANET_SOURCE,
  MURAL_SCALE,
  MURAL_SCENES,
  OLYMPIANS,
  SANCTUARY_GOAL,
  SUN_MURAL,
  SUN_STORIES,
  hallHit,
  muralCoords,
  muralDir,
  muralDiscs,
  muralPoint,
  orbitPoints,
  wallPoint,
  wallRectOf,
  type ArtKind,
  type MuralDisc,
  type Vec,
} from "./muros-nave";

/** Which side of the hall a point is towards (0 south, 1 east, 2 north, 3 west), as the walls. */
const roofSide = (p: Vec) => {
  const dx = p.x - HOLLOW.x;
  const dz = p.z - HOLLOW.z;
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 0 : 2;
  return dx > 0 ? 1 : 3;
};
const insideHall = (p: Vec) => Math.max(Math.abs(p.x - HOLLOW.x), Math.abs(p.z - HOLLOW.z)) < NAVE.half && p.y < ceilingAt(p.x, p.z) && p.y > floorAt(p.x, p.z);
/** The disc coordinates of a direction (for muralPoint). */
const uvOf = (d: MuralDisc, q: Vec): [number, number] => {
  const c = muralCoords(d, q);
  return [c.u, c.v];
};

const L = buildLayout(1);
// Whatever stands on the walls today: the floors born from them (from their walking face to a storey over it).
const onWalls: ReturnType<typeof wallRectOf> = [];
for (const f of L.world.floors) onWalls.push(...wallRectOf({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 2, y1: f.y + 8 }));
const kinds = Object.keys(CULTURES) as ArtKind[];
const discs = muralDiscs();
const sun = discs.find((d) => d.id === "sol")!;
const planets = discs.filter((d) => d.id !== "sol");
const ORDER = ["mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"];
/** A disc's outline (its body, `grow` times as big), as directions from the eye. */
const outline = (d: MuralDisc, grow = 1, n = 48) =>
  Array.from({ length: n }, (_, k) => {
    const a = (k * 2 * Math.PI) / n;
    return muralDir(d, Math.sin(a) * d.sx * grow, Math.cos(a) * d.sy * grow);
  });
const deg = (a: Vec, b: Vec) => (Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z))) * 180) / Math.PI;
describe("D2, D15–D17, D31: los murales son planetas a escala que orbitan el Sol de la punta de abajo, bajo el agua (Berón 2026-12-08 y 2026-12-09)", () => {
  it("un mural por planeta, en su orden; en la punta de abajo el Sol (D31), fuera de la regla: la mitad de grande que antes (D15)", () => {
    expect(planets.map((d) => d.id)).toEqual(ORDER);
    expect(sun.thetaDeg).toBe(180);
    expect(SUN_MURAL.beforeDeg).toBeCloseTo(10.5 * (109.2 / 0.383) ** 0.15, 1);
    expect(sun.rhoDeg).toBeCloseTo(SUN_MURAL.beforeDeg / 2, 6);
    // Out of the rule: to scale it would be ~10 Jupiters; here smaller than Jupiter.
    expect(sun.rhoDeg).toBeLessThan(planets.find((d) => d.id === "jupiter")!.rhoDeg);
  });

  it("el Sol muestra varias historias por fila, como Júpiter (D15): curar, abrir los ojos (otros pueblos, robar), proteger a la mujer y las parábolas", () => {
    const ids = SUN_STORIES.map((s) => s.id);
    expect(ids).toEqual(["betesda", "samaritano", "zaqueo", "adultera", "sembrador"]);
    const bands = new Set(SUN_STORIES.map((s) => s.band));
    expect(bands.size).toBeGreaterThanOrEqual(4);
    // Some band carries two stories, as Jupiter's (two a band); none more.
    const per = [...bands].map((b) => SUN_STORIES.filter((s) => s.band === b).length);
    expect(Math.max(...per)).toBe(2);
    for (const s of SUN_STORIES) {
      expect(s.label, s.id).toBe("ficción");
      expect(s.source, s.id).toMatch(/(Mateo|Marcos|Lucas|Juan) \d+:\d+/);
      expect(s.why.length, s.id).toBeGreaterThan(30);
      expect(s.reference, s.id).toMatch(/dominio público/);
    }
    expect(SUN_STORIES.find((s) => s.id === "betesda")!.title).toMatch(/Cristo/);
    expect(SUN_STORIES.find((s) => s.id === "samaritano")!.source).toMatch(/Lucas 10/);
    expect(SUN_STORIES.find((s) => s.id === "zaqueo")!.source).toMatch(/Lucas 19/);
    expect(SUN_STORIES.find((s) => s.id === "adultera")!.source).toMatch(/Juan 8/);
    expect(SUN_STORIES.find((s) => s.id === "adultera")!.why).toMatch(/Magdalena/);
    expect(SUN_STORIES.find((s) => s.id === "sembrador")!.source).toMatch(/Mateo 13/);
    // The sanctuary's goal, in Berón's words.
    expect(SANCTUARY_GOAL).toMatch(/protejan y cuiden y nutran/);
  });

  it("a escala entre planetas (D15): radio ∝ diámetro^k con k ≈ 0,5; Mercurio claramente pequeño junto a Júpiter y Saturno, y todos se leen", () => {
    const k = MURAL_SCALE.k;
    expect(k).toBeGreaterThanOrEqual(0.45);
    expect(k).toBeLessThanOrEqual(0.6);
    const merc = planets[0]!;
    for (const d of planets) {
      const body = MURAL_PLANETS.find((b) => b.id === d.id)!;
      expect(d.rhoDeg / merc.rhoDeg, d.id).toBeCloseTo((body.diameter / MURAL_PLANETS[0]!.diameter) ** k, 6);
    }
    const rho = (id: string) => planets.find((d) => d.id === id)!.rhoDeg;
    // T24 had Mercury at 60 % of Jupiter («extremadamente grande junto a Júpiter»): now under a quarter.
    expect(rho("mercurio") / rho("jupiter")).toBeLessThan(0.25);
    expect(rho("mercurio") / rho("saturno")).toBeLessThan(0.25);
    expect(rho("tierra") / rho("jupiter")).toBeLessThan(0.35);
    const by = [...planets].sort((a, b) => a.rhoDeg - b.rhoDeg).map((d) => d.id);
    expect(by.at(-1)).toBe("jupiter");
    expect(by[0]).toBe("mercurio");
    // All read: the smallest is still ~9° across from the middle (over 100 m on the hall), each band over 25 m tall.
    for (const d of planets) {
      expect(d.rhoDeg, d.id).toBeGreaterThanOrEqual(4.5);
      const bands = Math.ceil(d.scenes.length / d.perBand);
      const top = muralPoint(d, 0, 0.8);
      const bottom = muralPoint(d, 0, -0.8);
      expect(Math.hypot(top.x - bottom.x, top.y - bottom.y, top.z - bottom.z) / bands, d.id).toBeGreaterThan(25);
    }
  });

  it("orbitan el Sol de la punta de abajo: cada uno más lejos que el anterior, por las cuatro paredes, todos bajo el agua y hasta las caras de abajo (D16, D17, D31)", () => {
    // Measured from the Sun (at the lower point, 180° from the apex).
    const fromSun = (d: MuralDisc) => 180 - d.thetaDeg;
    for (let i = 1; i < planets.length; i++) expect(fromSun(planets[i]!), planets[i]!.id).toBeGreaterThan(fromSun(planets[i - 1]!));
    const sides = new Set(planets.map((d) => roofSide(muralPoint(d, 0, 0))));
    expect(sides).toEqual(new Set([0, 1, 2, 3]));
    // The Sun wraps the lower point: its middle is the nadir, and it reads upright from the south gates looking down
    // (its top towards the north wall).
    const c = muralPoint(sun, 0, 0);
    expect(c.x).toBeCloseTo(HOLLOW.x, 6);
    expect(c.z).toBeCloseTo(HOLLOW.z, 6);
    expect(c.y).toBeLessThan(NAVE.nadirY + 3);
    expect(muralPoint(sun, 0, 0.5).z).toBeGreaterThan(c.z + 50);
    // D31 «lo más colorido bajo el agua»: every mural wholly under the lake's surface (seen through the clear water),
    // its top a few metres under it; some down on the lower faces.
    const ys = (d: MuralDisc) => outline(d, 1.06).map((q) => hallHit(q).y);
    for (const d of discs) expect(Math.max(...ys(d)), d.id).toBeLessThan(NAVE.waistY - 5);
    expect(planets.filter((d) => Math.min(...ys(d)) < NAVE.wallFootY - 100).length, "hasta las caras de abajo").toBeGreaterThanOrEqual(4);
    // Their orbits under it too.
    for (const d of planets) expect(Math.max(...orbitPoints(d.thetaDeg, 96).map((p) => p.y)), d.id).toBeLessThan(NAVE.waistY - 5);
  });

  it("D31: sin color de fondo propio: todos los marcos (casquetes, cinturones, separaciones) de un mismo color neutro que resalta las escenas; los anillos de Saturno se quedan", () => {
    for (const d of discs) expect("colour" in d, d.id).toBe(false);
    for (const p of MURAL_PLANETS) expect("colour" in p, p.id).toBe(false);
    expect("colour" in SUN_MURAL).toBe(false);
    // Neutral: hardly any hue (its channels within a few points of each other).
    const n = parseInt(MURAL_FRAME.hex.slice(1), 16);
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    expect(Math.max(...rgb) - Math.min(...rgb)).toBeLessThanOrEqual(24);
    expect(MURAL_FRAME.why.length).toBeGreaterThan(20);
    expect(planets.find((d) => d.id === "saturno")!.sx).toBeGreaterThan(1.3);
  });

  it("no se tocan entre sí ni con el Sol (con su anillo, Saturno)", () => {
    for (const a of discs)
      for (const b of discs) {
        if (a === b) continue;
        for (const q of outline(a, 1.06)) expect(muralCoords(b, q).r, `${a.id} toca ${b.id}`).toBeGreaterThan(1.06);
      }
    expect(planets.find((d) => d.id === "saturno")!.sx).toBeGreaterThan(1.3);
  });

  it("pegados a la nave por dentro, sin tapar la boca de ningún túnel ni esconder su centro tras un piso del muro", () => {
    const top = GATE_H_M + GATE_TUNNEL.value.clear;
    const z0 = HOLLOW.z - NAVE.half;
    for (const d of discs) {
      for (const q of outline(d, 1, 12)) {
        const p = muralPoint(d, ...uvOf(d, q));
        expect(insideHall(p), d.id).toBe(true);
        // At most a couple of metres in front of the walls or the roof.
        const h = hallHit(q);
        expect(Math.hypot(h.x - p.x, h.y - p.y, h.z - p.z), d.id).toBeLessThan(MURAL_SCALE.pullM + 0.5);
      }
      // Its whole body (and Saturn's rings) clear of the gates' mouths on the south wall.
      for (let i = 0; i <= 10; i++)
        for (const q of outline(d, (i / 10) * 1.06, 48)) {
          const h = hallHit(q);
          const inMouth = h.z < z0 + 2 && h.y > -2 && h.y < top + 6 && gates().some((g) => Math.abs(h.x - gateAlongWall(g.x)) < GATE_HALF_M + 6);
          expect(inMouth, `${d.id} tapa una compuerta`).toBe(false);
        }
      const c = hallHit(muralDir(d, 0, 0));
      for (const r of onWalls) {
        const behind = wallRectOf({ x0: c.x - 1, x1: c.x + 1, z0: c.z - 1, z1: c.z + 1, y0: c.y, y1: c.y }).some((w) => w.wall === r.wall && w.u0 < r.u1 && w.u1 > r.u0 && c.y > r.y0 && c.y < r.y1);
        expect(behind, `${d.id} tras un piso`).toBe(false);
      }
    }
  });

  it("sus órbitas, un hilo alrededor del eje del Sol (D17): sobre las paredes, a la distancia de su planeta del vértice", () => {
    for (const d of planets) {
      const ring = orbitPoints(d.thetaDeg, 96);
      expect(ring).toHaveLength(96);
      for (const p of ring) {
        expect(insideHall(p), d.id).toBe(true);
        const v = { x: p.x - MURAL_EYE.x, y: p.y - MURAL_EYE.y, z: p.z - MURAL_EYE.z };
        const theta = (Math.acos(v.y / Math.hypot(v.x, v.y, v.z)) * 180) / Math.PI;
        expect(theta, d.id).toBeCloseTo(d.thetaDeg, 4);
        const h = hallHit(v);
        expect(Math.hypot(h.x - p.x, h.y - p.y, h.z - p.z), d.id).toBeLessThan(MURAL_SCALE.pullM);
      }
      // Its planet's middle sits on it.
      const c = muralPoint(d, 0, 0);
      expect(Math.min(...orbitPoints(d.thetaDeg, 720).map((p) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z))), d.id).toBeLessThan(40);
    }
  });

  it("muralCoords es la inversa de muralDir", () => {
    for (const d of discs)
      for (const [u, v] of [[0, 0], [0.5, 0.2], [-0.3, -0.9], [1.2, 0]] as const) {
        const c = muralCoords(d, muralDir(d, u, v));
        expect(c.u, d.id).toBeCloseTo(u, 6);
        expect(c.v, d.id).toBeCloseTo(v, 6);
      }
  });

  it("todas las escenas, cada una una vez y en un planeta de su cultura; la que más tiene (Egipto), en Júpiter", () => {
    const shown = MURAL_PLANETS.flatMap((p) => p.scenes);
    expect([...shown].sort()).toEqual(MURAL_SCENES.map((s) => s.id).sort());
    for (const p of MURAL_PLANETS) for (const id of p.scenes) expect(MURAL_SCENES.find((s) => s.id === id)!.kind, `${p.id} ${id}`).toBe(p.kind);
    expect(MURAL_PLANETS.find((p) => p.id === "jupiter")!.kind).toBe("egipcio");
    for (const k of kinds) expect(MURAL_PLANETS.some((p) => p.kind === k), k).toBe(true);
    expect(new Set(MURAL_SCENES.map((s) => s.id)).size).toBe(MURAL_SCENES.length);
    for (const s of MURAL_SCENES) expect(s.from.length, s.id).toBeGreaterThan(5);
    for (const k of kinds) expect(CULTURES[k].source.length).toBeGreaterThan(20);
    // Each planet's colour and real diameter (NASA).
    for (const p of MURAL_PLANETS) expect(p.diameter, p.id).toBeGreaterThan(0.3);
    expect(MURAL_PLANET_SOURCE).toMatch(/NASA/);
  });
});

describe("Las culturas de los murales y sus escenas (montana-hueca.md)", () => {
  it("Egipto: doce escenas en las bandas de Júpiter, con humanos y dioses con cabeza de animal", () => {
    const eg = MURAL_SCENES.filter((s) => s.kind === "egipcio");
    expect(eg.length).toBeGreaterThanOrEqual(12);
    const gods = new Set(EGYPT_GODS.map((g) => g.id));
    const used = new Set(eg.flatMap((s) => s.figures).filter((f) => gods.has(f)));
    for (const id of ["anubis", "horus", "thot", "sobek", "bastet", "osiris", "isis"]) expect(used, id).toContain(id);
    expect(EGYPT_GODS.filter((g) => g.head !== "humano").length).toBeGreaterThanOrEqual(7);
    for (const s of eg) expect(s.figures.some((f) => ["difunto", "reina", "noble", "faraon", "sacerdote", "esposa"].includes(f)) || s.id === "barca-ra", s.id).toBe(true);
  });

  it("China Song: el rollo de Qingming entero, en su orden, en lugar de la cantería y los tocapus incas (que no eran pinturas)", () => {
    const qm = MURAL_SCENES.filter((s) => s.kind === "song").map((s) => s.id);
    expect(qm).toEqual(["qm-afueras", "qm-rio", "qm-puente", "qm-puerta", "qm-calles", "qm-gentes"]);
    expect(Object.keys(CULTURES)).not.toContain("inca");
    // The scroll's six sections on one planet (the Earth: the life of a city), a band each, in order.
    expect(MURAL_PLANETS.find((p) => p.kind === "song")!.scenes).toEqual(qm);
  });

  it("Grecia: los doce olímpicos en el orden del friso este, cada uno distinto de los demás", () => {
    expect(OLYMPIANS.length).toBe(12);
    const gr = MURAL_SCENES.filter((s) => s.kind === "griego").flatMap((s) => s.figures);
    const ids = OLYMPIANS.map((o) => o.id);
    expect(gr.filter((f) => ids.includes(f))).toEqual(["hermes", "dioniso", "demeter", "ares", "hera", "zeus", "atenea", "hefesto", "poseidon", "apolo", "artemisa", "afrodita"]);
    const look = (o: (typeof OLYMPIANS)[number]) => `${o.seat}|${o.beard}|${o.hair}|${o.dress}|${o.attribute}`;
    expect(new Set(OLYMPIANS.map(look)).size).toBe(12);
    expect(OLYMPIANS.find((o) => o.id === "zeus")!.seat).toBe("trono");
  });

  it("los jeroglíficos: signos de la lista de Gardiner, una sola vez en ella", () => {
    const codes = GARDINER.map((g) => g.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const p of GLYPH_PHRASES) for (const s of p.signs) expect(codes, `${p.id} ${s}`).toContain(s);
    for (const c of codes) expect(c).toMatch(/^(Aa|[A-IK-Z])\d+[A-Z]?$/);
  });

  it("wallPoint y wallRectOf están de acuerdo", () => {
    const p = wallPoint(2, 100, 50);
    const r = wallRectOf({ x0: p.x - 1, x1: p.x + 1, y0: 40, y1: 60, z0: p.z - 1, z1: p.z });
    expect(r).toHaveLength(1);
    expect(r[0]!.wall).toBe(2);
    expect((r[0]!.u0 + r[0]!.u1) / 2).toBeCloseTo(100, 6);
    expect(wallRectOf({ x0: 0, x1: 10, y0: 0, y1: 5, z0: 0, z1: 10 })).toEqual([]);
  });
});
