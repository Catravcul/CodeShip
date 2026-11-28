import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { NAVE, HOLLOW, ceilingAt } from "./montana";
import { GATE_H_M } from "./bioma-island";
import { POLANA_MEMBERS } from "@modules/celestial/data/nueva-polana";
import {
  ASTEROIDS,
  CULTURES,
  EGYPT_GODS,
  GARDINER,
  GLYPH_PHRASES,
  MURAL_SCENES,
  OLYMPIANS,
  PLANETS,
  SOLAR,
  WALL_ART,
  WALL_LEN,
  roofFace,
  roofPoint,
  solarGroup,
  wallArt,
  wallPoint,
  wallRectOf,
  type ArtKind,
} from "./muros-nave";

const L = buildLayout(1);
// Whatever stands on the walls today (as adapters/three/s3-mountain.ts gathers it).
const keep = [...wallRectOf(L.hollow.residencia.board)];
for (const f of L.world.floors) keep.push(...wallRectOf({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 2, y1: f.y + 8 }).filter((r) => r.y1 > WALL_ART.register.y0 - 10));
const kinds = Object.keys(CULTURES) as ArtKind[];

describe("Los murales de los muros de la nave (montana-hueca.md)", () => {
  it("paneles de 40 m; los registros caen en sus juntas, sobre las compuertas y bajo la cornisa", () => {
    expect(WALL_ART.panelM).toBeGreaterThan(24);
    expect(WALL_LEN % WALL_ART.panelM).toBe(0);
    for (const r of WALL_ART.rows) {
      expect((r.y0 - NAVE.bottomY) % WALL_ART.panelM).toBe(0);
      expect(r.y1 - r.y0).toBe(WALL_ART.panelM);
    }
    expect(WALL_ART.rows.length).toBeGreaterThanOrEqual(3);
    expect(WALL_ART.register.y0).toBeGreaterThan(GATE_H_M + 20);
    expect(WALL_ART.register.y1).toBeLessThan(NAVE.wallTopY - WALL_ART.cornice.h);
  });

  it("nada de lo que está en un muro queda tapado: ni la residencia ni los pisos que nacen de él", () => {
    const art = wallArt(keep);
    for (const p of [...art.plaques, ...art.cornice]) {
      const hit = keep.some((k) => k.wall === p.wall && p.u0 < k.u1 && k.u0 < p.u1 && p.y0 < k.y1 && k.y0 < p.y1);
      expect(hit, `${p.wall} ${p.u0} ${p.y0}`).toBe(false);
    }
    // Something on a wall takes only the registers it touches, not the whole mural.
    const one = wallArt([{ wall: 0, u0: 100, u1: 120, y0: 40, y1: 60 }]);
    expect(one.plaques.filter((p) => p.wall === 0 && p.u0 === 80).map((p) => p.row)).toEqual([0, 1]);
  });

  it("cuatro murales por muro de tres registros, con pared de estación desnuda entre ellos", () => {
    const art = wallArt();
    expect(art.plaques.length).toBe(4 * 4 * 3);
    for (let w = 0; w < 4; w++) {
      const us = [...new Set(art.plaques.filter((p) => p.wall === w).map((p) => p.u0))].sort((a, b) => a - b);
      expect(us.length).toBe(4);
      for (let i = 1; i < us.length; i++) expect(us[i]! - us[i - 1]! - WALL_ART.plaqueCols * WALL_ART.panelM).toBeGreaterThanOrEqual(3 * WALL_ART.panelM);
    }
    // The north wall (in front of the gates) is all Egypt; every culture has two murals or more.
    expect(new Set(art.plaques.filter((p) => p.wall === 2).map((p) => p.kind))).toEqual(new Set(["egipcio"]));
    for (const k of kinds) expect(art.plaques.filter((p) => p.kind === k).length, k).toBeGreaterThanOrEqual(6);
  });

  it("cada escena se ve, también con registros quitados; cada una es de su cultura y cita su obra", () => {
    for (const ko of [[], keep, [...keep, { wall: 2, u0: 0, u1: 700, y0: 0, y1: 200 }]]) {
      const shown = wallArt(ko).plaques.flatMap((p) => p.content);
      for (const s of MURAL_SCENES) expect(shown, s.id).toContain(s.id);
    }
    expect(new Set(MURAL_SCENES.map((s) => s.id)).size).toBe(MURAL_SCENES.length);
    for (const s of MURAL_SCENES) expect(s.from.length, s.id).toBeGreaterThan(5);
    for (const k of kinds) expect(CULTURES[k].source.length).toBeGreaterThan(20);
  });

  it("Egipto: doce escenas en varios registros, con humanos y dioses con cabeza de animal", () => {
    const eg = MURAL_SCENES.filter((s) => s.kind === "egipcio");
    expect(eg.length).toBeGreaterThanOrEqual(12);
    const gods = new Set(EGYPT_GODS.map((g) => g.id));
    const used = new Set(eg.flatMap((s) => s.figures).filter((f) => gods.has(f)));
    for (const id of ["anubis", "horus", "thot", "sobek", "bastet", "osiris", "isis"]) expect(used, id).toContain(id);
    expect(EGYPT_GODS.filter((g) => g.head !== "humano").length).toBeGreaterThanOrEqual(7);
    for (const s of eg) expect(s.figures.some((f) => ["difunto", "reina", "noble", "faraon", "sacerdote", "esposa"].includes(f)) || s.id === "barca-ra", s.id).toBe(true);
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

describe("El sistema solar en el techo (montana-hueca.md)", () => {
  const g = solarGroup();
  const planets = g.bodies.filter((b) => b.kind === "planeta");

  it("el sol en el vértice; los ocho planetas y los asteroides del santuario 6 (Polana, su familia, Bennu)", () => {
    expect(roofPoint(0, 0, 0).y).toBe(NAVE.apexY);
    expect(planets.map((p) => p.id)).toEqual(PLANETS.map((p) => p.id));
    const ast = g.bodies.filter((b) => b.kind === "asteroide").map((b) => b.id);
    expect(ast).toEqual(ASTEROIDS.map((a) => a.id));
    for (const id of ["142-polana", "101955-bennu", ...POLANA_MEMBERS.map((m) => m.id)]) expect(ast, id).toContain(id);
  });

  it("órbitas reales: semiejes en la proporción real (JPL), elipses con su excentricidad", () => {
    const a = Object.fromEntries(g.bodies.map((b) => [b.id, b.aAU]));
    expect(a["tierra"]).toBeCloseTo(1, 2);
    expect(a["neptuno"]! / a["tierra"]!).toBeCloseTo(30.07, 1);
    expect(a["142-polana"]).toBeCloseTo(2.419, 3);
    for (const b of g.bodies.filter((x) => x.orbit.length)) {
      const d = b.orbit.map((p) => Math.hypot(p.dx, p.dz));
      // Perihelion and aphelion of the drawn ellipse: a(1 ∓ e) at the scale (the ecliptic's tilt shortens a little).
      expect(Math.min(...d) / SOLAR.mPerAU, b.id).toBeCloseTo(b.aAU * (1 - b.e), 1);
      expect(Math.max(...d) / SOLAR.mPerAU, b.id).toBeCloseTo(b.aAU * (1 + b.e), 0);
      // Each body is on its orbit.
      const near = Math.min(...b.orbit.map((p) => Math.hypot(p.dx - b.dx, p.dz - b.dz)));
      expect(near, b.id).toBeLessThan(2 * Math.PI * b.aAU * SOLAR.mPerAU / b.orbit.length + 1);
    }
  });

  it("las órbitas bajan por las cuatro caras y caben en el techo; los planetas no se tocan entre sí ni con el sol", () => {
    for (const b of planets.filter((p) => p.aAU > 1)) expect(new Set(b.orbit.map((p) => roofFace(p.dx, p.dz))).size, b.id).toBe(4);
    for (const b of g.bodies)
      for (const p of b.orbit.length ? b.orbit : [b]) expect(Math.max(Math.abs(p.dx), Math.abs(p.dz)) + b.outer, b.id).toBeLessThan(NAVE.half - 10);
    for (let i = 0; i < planets.length; i++) {
      expect(Math.hypot(planets[i]!.dx, planets[i]!.dz) - planets[i]!.outer, planets[i]!.id).toBeGreaterThan(g.sun.outer);
      for (let j = i + 1; j < planets.length; j++) {
        const a = planets[i]!;
        const b = planets[j]!;
        expect(Math.hypot(a.dx - b.dx, a.dz - b.dz), `${a.id} ${b.id}`).toBeGreaterThan(a.outer + b.outer);
      }
    }
  });

  it("todo queda bajo el techo, pegado a él", () => {
    for (const [dx, dz] of [[0, 0], [100, 30], [-300, 500], [600, -600]] as const) {
      const p = roofPoint(dx, dz);
      expect(ceilingAt(p.x, p.z) - p.y).toBeCloseTo(SOLAR.depth, 6);
    }
    expect(roofPoint(0, 0).x).toBe(HOLLOW.x);
  });
});
