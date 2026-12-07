/**
 * The Greek catalogue and the rooms furnished with it (Berón 2026-12-07: «las habitaciones de la República y Aristóteles
 * parece que estaban súper vacías, se debe revisar que sean realistas; ¿tenemos catálogo…?»).
 */
import { describe, expect, it } from "vitest";
import { CATALOGO, DISTRIBUCION, ESTANCIAS, MATERIALES, pieza, type Pieza } from "../data/catalogo-griego";
import { ACADEMIA, LICEO, REPUBLICA } from "../data/microcosmos";
import { huella } from "./mundo";

const inRoom = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
/** Open halls and the cave (a built allegory): not rooms one furnishes. */
const SALAS_ABIERTAS = new Set(["gimnasio-portico", "templo-pronaos", "peripato", "stoa", "cueva-fondo", "cueva-fuego", "cueva-salida"]);

describe("the Greek catalogue (data/catalogo-griego.ts)", () => {
  it("covers architecture, furniture, things and materials, each with its source and its label", () => {
    const all = Object.entries(CATALOGO) as [string, Pieza][];
    for (const c of ["arquitectura", "mueble", "objeto"] as const) expect(all.filter(([, p]) => p.categoria === c).length, c).toBeGreaterThanOrEqual(10);
    for (const [id, p] of all) {
      expect(p.fuente.source.length, id).toBeGreaterThan(20);
      expect(["real", "supuesto", "ficcion"], id).toContain(p.fuente.reality);
      if (p.kind) expect(p.w! * p.d! * p.h!, id).toBeGreaterThan(0);
    }
    for (const k of ["andron", "pastas", "oikos", "biblioteca", "palestra", "kline", "trapeza", "klismos", "diphros", "kibotos", "kiste", "brasero", "armario", "capsa", "pithos", "hidria", "cratera", "telar", "herma", "altar"]) expect(CATALOGO, k).toHaveProperty(k);
    expect(MATERIALES.length).toBeGreaterThanOrEqual(5);
    expect(DISTRIBUCION.casa.length).toBeGreaterThanOrEqual(5);
    expect(DISTRIBUCION.gimnasio.length).toBeGreaterThanOrEqual(5);
  });

  it("a piece takes its look and size from the catalogue, and keeps its entry", () => {
    const k = pieza("kline", "k", 1, 2, { rot: Math.PI / 2 });
    expect([k.kind, k.w, k.d, k.cat]).toEqual(["kline", CATALOGO.kline.w, CATALOGO.kline.d, "kline"]);
    const f = huella(k);
    expect(f.x1 - f.x0).toBeCloseTo(CATALOGO.kline.d);
    expect(() => pieza("andron", "a", 0, 0)).toThrow();
  });

  for (const D of [ACADEMIA, REPUBLICA, LICEO])
    it(`${D.nombre}: each kind of room holds what such a room held`, () => {
      for (const e of D.EDIFICIOS)
        for (const r of [...e.rooms, ...(e.courts ?? [])]) {
          if (!r.tipo) continue;
          const tipo = ESTANCIAS[r.tipo as keyof typeof ESTANCIAS];
          expect(tipo, `${r.id}: tipo ${r.tipo}`).toBeDefined();
          const cats = new Set(e.things.filter((c) => inRoom(r, c.x, c.z)).map((c) => c.cat));
          for (const need of tipo.debe) expect(cats.has(need), `${r.id} (${tipo.nombre}) sin ${need}`).toBe(true);
        }
    });

  for (const D of [REPUBLICA, LICEO])
    it(`${D.nombre}: no room is left empty — each has its kind and at least three things (two in a small one; one per 30 m² in the big ones, up to six)`, () => {
      for (const e of D.EDIFICIOS)
        for (const r of e.rooms) {
          if (SALAS_ABIERTAS.has(r.id)) continue;
          expect(r.tipo, `${r.id} sin tipo`).toBeDefined();
          const n = e.things.filter((c) => inRoom(r, c.x, c.z)).length;
          const area = (r.x1 - r.x0) * (r.z1 - r.z0);
          expect(n, `${r.id}: ${n} cosas en ${area} m²`).toBeGreaterThanOrEqual(Math.max(area < 20 ? 2 : 3, Math.min(6, Math.floor(area / 30))));
        }
    });
});
