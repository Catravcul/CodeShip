import { describe, expect, it } from "vitest";
import { LOBES, NESTS, SPECIES_MODEL, isCoast, isGlacier, lobeAt, onLand } from "./site";
import { GUARDADAS_POLO, GUARDADAS_POLO_IDS } from "@modules/fauna/data/morfologia";
import { GROUPS, PER_HUMAN } from "@modules/fauna/domain/population";
import { landscape } from "./paisaje";
import { buildS1Layout } from "./layout";
import { model } from "./catalog";

/** K6 (Berón 2026-12-15 22:47): the 1's polar area without the land island: a glacier tongue in its place. */
describe("K6 y K8: el área polar del 1, sin la isla y del Ártico", () => {
  const L = landscape();
  const glaciar = LOBES.filter((l) => l.r > 0 && isGlacier(l));
  const enGlaciar = (x: number, z: number) => glaciar.some((l) => Math.hypot(x - l.x, z - l.z) < l.r);

  it("la isla es la lengua del glaciar, entre su costa libre de hielo (K8), y el Sur su hielo fijo", () => {
    expect(glaciar.length).toBe(4);
    expect(LOBES.filter((l) => l.r > 0 && isCoast(l)).length).toBe(4);
    expect(LOBES.some((l) => l.name.startsWith("Isla:"))).toBe(false);
    const ids = buildS1Layout(1).areas.map((a) => a.id);
    for (const id of ["hielo:Glaciar", "hielo:Costa", "hielo:Sur"]) expect(ids).toContain(id);
    // The coast's tundra (High Arctic plants), only on its land; no birches (the island's were not of the High Arctic).
    const tundra = L.filter((q) => /^tundra-/.test(q.model));
    expect(tundra.length).toBeGreaterThan(20);
    for (const q of tundra) expect(isCoast(lobeAt(q.x, q.z)!), `${q.model} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(true);
    expect(L.some((q) => /^abedul-/.test(q.model))).toBe(false);
  });

  it("K8: los animales de tierra que no viven en un glaciar (renos, bueyes, liebres, zorros, lobos) están en la costa libre de hielo", () => {
    for (const n of NESTS.filter((x) => ["Reindeer", "MuskOx", "ArcticHare", "ArcticFox", "Wolf"].includes(x.species))) {
      // The whole nest, its spread too, on the coast's land.
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const l = lobeAt(n.x + Math.cos(a) * n.radius, n.z + Math.sin(a) * n.radius);
        expect(l && isCoast(l), `${n.species} ${n.x.toFixed(0)},${n.z.toFixed(0)}`).toBe(true);
      }
    }
    const L1 = buildS1Layout(1);
    for (const it of L1.instances.filter((i) => ["reno", "buey-almizclero", "liebre-artica"].includes(i.model) && i.area === "fauna")) expect(isCoast(lobeAt(it.x, it.z)!), it.model).toBe(true);
  });

  it("K8: el área es del Ártico; las otras se guardan, fuera de la escena y del plan, con su porqué y su par", () => {
    const L1 = buildS1Layout(1);
    const enEscena = new Set(L1.instances.map((i) => i.model));
    for (const g of GUARDADAS_POLO) {
      expect(enEscena.has(g.morf), g.morf).toBe(false);
      expect(Object.values(SPECIES_MODEL)).not.toContain(g.morf);
      if (g.clave) expect(g.clave in GROUPS || g.clave in PER_HUMAN, g.clave).toBe(false);
      expect(g.porque.length, g.morf).toBeGreaterThan(20);
      expect(g.fuente, g.morf).toMatch(/https?:\/\//);
      if (g.sustituta) expect(enEscena.has(g.sustituta), g.sustituta).toBe(true);
    }
    expect(GUARDADAS_POLO_IDS.size).toBe(GUARDADAS_POLO.length);
  });

  it("tiene lo de un glaciar real: frente de seracs, grietas, morrena, nunatak y hielo azul sobre la lengua", () => {
    for (const id of ["serac", "grieta-glaciar", "morrena-central", "nunatak-glaciar", "hielo-azul"]) {
      const qs = L.filter((q) => q.model === id);
      expect(qs.length, id).toBeGreaterThan(0);
      for (const q of qs) expect(enGlaciar(q.x, q.z), `${id} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(true);
    }
  });

  it("el frente mira al mar del medio (la polinia) y lo desprendido flota en el agua delante", () => {
    for (const q of L.filter((q) => q.model === "serac")) {
      const d = Math.hypot(q.x, q.z);
      // Just towards the middle of the sanctuary from a serac there is water.
      expect(onLand((q.x * (d - 12)) / d, (q.z * (d - 12)) / d), `${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(false);
    }
    const sueltos = L.filter((q) => q.model === "bergy-bit" || q.model === "growler");
    expect(sueltos.length).toBeGreaterThan(0);
    for (const q of sueltos) {
      expect(q.sea, q.model).toBe(true);
      expect(onLand(q.x, q.z), q.model).toBe(false);
    }
  });

  it("K9: la lengua de Petermann en verano: ríos y lagos de fusión, un rift y morrenas laterales junto a la costa, todo sobre el hielo", () => {
    for (const id of ["rio-supraglacial", "lago-supraglacial", "grieta-rift", "morrena-lateral"]) {
      const qs = L.filter((q) => q.model === id);
      expect(qs.length, id).toBeGreaterThan(0);
      for (const q of qs) expect(isGlacier(lobeAt(q.x, q.z)!), `${id} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(true);
    }
  });

  it("K9: la costa de Ellesmere al detalle: amapolas árticas, bloques con líquenes, suelo poligonal, canchales y un río trenzado, solo en su tierra", () => {
    for (const id of ["tundra-amapola", "roca-liquen", "suelo-poligonal", "canchal", "rio-fusion"]) {
      const qs = L.filter((q) => q.model === id);
      expect(qs.length, id).toBeGreaterThan(0);
      for (const q of qs) expect(isCoast(lobeAt(q.x, q.z)!), `${id} ${q.x.toFixed(0)},${q.z.toFixed(0)}`).toBe(true);
      expect(model(id).reality, id).toBe("real");
      expect(model(id).source.length, id).toBeGreaterThan(40);
    }
  });

  it("cada pieza del glaciar es real y lleva su fuente", () => {
    for (const id of ["serac", "grieta-glaciar", "morrena-central", "nunatak-glaciar", "hielo-azul", "bergy-bit", "growler", "rio-supraglacial", "lago-supraglacial", "grieta-rift", "morrena-lateral"]) {
      expect(model(id).reality, id).toBe("real");
      expect(model(id).source.length, id).toBeGreaterThan(40);
    }
  });
});
