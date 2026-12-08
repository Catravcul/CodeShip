import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, NAVE, ceilingAt } from "./montana";
import {
  CULTURES,
  EGYPT_GODS,
  GARDINER,
  GLYPH_PHRASES,
  MURAL_PLANETS,
  MURAL_PLANET_SOURCE,
  MURAL_SCALE,
  MURAL_SCENES,
  OLYMPIANS,
  SUN_MURAL,
  hallHit,
  muralCoords,
  muralDir,
  muralDiscs,
  muralPoint,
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
const insideHall = (p: Vec) => Math.max(Math.abs(p.x - HOLLOW.x), Math.abs(p.z - HOLLOW.z)) < NAVE.half && p.y < ceilingAt(p.x, p.z) && p.y > NAVE.bottomY;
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
/** Its area on the hall's walls and roof, m² (its body). */
const area = (d: MuralDisc) => {
  const R = 16;
  const S = 64;
  const P = (i: number, j: number) => {
    const a = (j * 2 * Math.PI) / S;
    return muralPoint(d, (i / R) * Math.sin(a), (i / R) * Math.cos(a));
  };
  let A = 0;
  const tri = (a: Vec, b: Vec, c: Vec) => {
    const u = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const v = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
    return Math.hypot(u.y * v.z - u.z * v.y, u.z * v.x - u.x * v.z, u.x * v.y - u.y * v.x) / 2;
  };
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) A += tri(P(i, j), P(i + 1, j), P(i + 1, j + 1)) + tri(P(i, j), P(i + 1, j + 1), P(i, j + 1));
  return A;
};

describe("D2: la pirámide es el espacio; los murales son planetas que orbitan la cima (Berón 2026-12-08)", () => {
  it("un mural por planeta, en su orden, y en la cima el más grande: el Sol, con Cristo curando a la gente", () => {
    expect(planets.map((d) => d.id)).toEqual(ORDER);
    expect(sun.thetaDeg).toBe(0);
    for (const p of planets) expect(sun.rhoDeg, p.id).toBeGreaterThan(p.rhoDeg);
    expect(SUN_MURAL.painting.title).toMatch(/Cristo/);
    expect(SUN_MURAL.painting.label).toBe("ficción");
    expect(SUN_MURAL.painting.source.length).toBeGreaterThan(40);
  });

  it("cada uno de su tamaño según la escala entre planetas, comprimida (no la real: es demasiada)", () => {
    const k = MURAL_SCALE.k;
    expect(k).toBeGreaterThan(0);
    expect(k).toBeLessThan(0.5);
    const merc = planets[0]!;
    for (const d of [...planets, sun]) {
      const body = [...MURAL_PLANETS, SUN_MURAL].find((b) => b.id === d.id)!;
      expect(d.rhoDeg / merc.rhoDeg, d.id).toBeCloseTo((body.diameter / MURAL_PLANETS[0]!.diameter) ** k, 6);
    }
    // Bigger planet, bigger mural; Jupiter the biggest planet; to scale the Sun would be 285 Mercuries.
    const by = [...planets].sort((a, b) => a.rhoDeg - b.rhoDeg).map((d) => d.id);
    expect(by.at(-1)).toBe("jupiter");
    expect(by[0]).toBe("mercurio");
    expect(sun.rhoDeg / merc.rhoDeg).toBeLessThan(4);
  });

  it("al menos el doble de grandes que los murales de antes (160 × 120 m)", () => {
    for (const d of planets) expect(area(d), d.id).toBeGreaterThanOrEqual(2 * 160 * 120);
  });

  it("orbitan la cima: cada uno más lejos del vértice que el anterior, repartidos por las cuatro paredes", () => {
    for (let i = 1; i < planets.length; i++) expect(planets[i]!.thetaDeg, planets[i]!.id).toBeGreaterThan(planets[i - 1]!.thetaDeg);
    const sides = new Set(planets.map((d) => roofSide(muralPoint(d, 0, 0))));
    expect(sides).toEqual(new Set([0, 1, 2, 3]));
    // The Sun wraps the apex: its middle is the apex.
    const c = muralPoint(sun, 0, 0);
    expect(c.x).toBeCloseTo(HOLLOW.x, 6);
    expect(c.z).toBeCloseTo(HOLLOW.z, 6);
    expect(c.y).toBeGreaterThan(NAVE.apexY - 3);
  });

  it("no se tocan entre sí ni con el Sol (con su anillo, Saturno)", () => {
    for (const a of discs)
      for (const b of discs) {
        if (a === b) continue;
        for (const q of outline(a, 1.06)) expect(muralCoords(b, q).r, `${a.id} toca ${b.id}`).toBeGreaterThan(1.06);
      }
    expect(planets.find((d) => d.id === "saturno")!.sx).toBeGreaterThan(1.3);
  });

  it("sobre los pisos que nacen de los muros y las compuertas, y pegados a la nave por dentro", () => {
    const top = Math.max(...onWalls.map((r) => r.y1));
    for (const d of discs) {
      const low = Math.min(...outline(d, 1.06).map((q) => hallHit(q).y));
      expect(low, d.id).toBeGreaterThan(top + 20);
      for (const q of outline(d, 1, 12)) {
        const p = muralPoint(d, ...uvOf(d, q));
        expect(insideHall(p), d.id).toBe(true);
        // At most a couple of metres in front of the walls or the roof.
        const h = hallHit(q);
        expect(Math.hypot(h.x - p.x, h.y - p.y, h.z - p.z), d.id).toBeLessThan(MURAL_SCALE.pullM + 0.5);
      }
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
