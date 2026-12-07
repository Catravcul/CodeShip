import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { NAVE } from "./montana";
import { GATE_H_M } from "./bioma-island";
import {
  CULTURES,
  EGYPT_GODS,
  GARDINER,
  GLYPH_PHRASES,
  MURAL_SCENES,
  OLYMPIANS,
  SKY_FROM_Y,
  WALL_ART,
  WALL_LEN,
  wallArt,
  wallPoint,
  wallRectOf,
  type ArtKind,
} from "./muros-nave";

const L = buildLayout(1);
// Whatever stands on the walls today (as adapters/three/s3-mountain.ts gathers it): the floors born from them.
const keep: ReturnType<typeof wallRectOf> = [];
for (const f of L.world.floors) keep.push(...wallRectOf({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 2, y1: f.y + 8 }).filter((r) => r.y1 > WALL_ART.register.y0 - 10));
const kinds = Object.keys(CULTURES) as ArtKind[];

describe("Los murales de los muros de la nave (montana-hueca.md)", () => {
  it("paneles de 40 m; los registros caen en sus juntas, sobre las compuertas, con la cornisa encima y sobre ella el cielo", () => {
    expect(WALL_ART.panelM).toBeGreaterThan(24);
    expect(WALL_LEN % WALL_ART.panelM).toBe(0);
    for (const r of WALL_ART.rows) {
      expect((r.y0 - NAVE.bottomY) % WALL_ART.panelM).toBe(0);
      expect(r.y1 - r.y0).toBe(WALL_ART.panelM);
    }
    expect(WALL_ART.rows.length).toBeGreaterThanOrEqual(3);
    expect(WALL_ART.register.y0).toBeGreaterThan(GATE_H_M + 20);
    expect(WALL_ART.register.y1).toBeLessThan(NAVE.wallTopY - WALL_ART.cornice.h);
    // 2026-12-07 13:15 «la zona baja de la pirámide con las pinturas y sobre las pinturas la recreación de la vía láctea»:
    // the cornice sits on the murals and the sky (data/cielo-nave.ts) starts over it.
    for (const c of wallArt().cornice) {
      expect(c.y0).toBe(WALL_ART.register.y1);
      expect(c.y1).toBe(SKY_FROM_Y);
    }
    expect(SKY_FROM_Y).toBeLessThan(NAVE.wallTopY);
  });

  it("nada de lo que está en un muro queda tapado: los pisos que nacen de él", () => {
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

  it("China Song: el rollo de Qingming entero, en su orden, en lugar de la cantería y los tocapus incas (que no eran pinturas)", () => {
    const qm = MURAL_SCENES.filter((s) => s.kind === "song").map((s) => s.id);
    expect(qm).toEqual(["qm-afueras", "qm-rio", "qm-puente", "qm-puerta", "qm-calles", "qm-gentes"]);
    expect(Object.keys(CULTURES)).not.toContain("inca");
    // The scroll's six sections fill the six registers of its two murals, a section a register, in order.
    const art = wallArt();
    const regs = art.plaques.filter((p) => p.kind === "song");
    expect(regs.length).toBe(6);
    expect(regs.flatMap((p) => p.content)).toEqual(qm);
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
