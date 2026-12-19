import { describe, expect, it } from "vitest";
import { temperaturaEn, DOMENICA_OFAN, EDIFICIOS, GRUPOS, INICIO, LIMITES, MANCHAS, REGION_R, PUNTO_DESCENSO, caida, ofanDe, posMiembro } from "./escena";
import { FRASES } from "./frases";
import { faltasOfan, medidas } from "../domain/ofan";
import { huella, seSostiene } from "../domain/edificio";
import { motor } from "../domain/motor";
import { menteDe } from "../domain/hilos";


describe("la escena del santuario 8 (D167): inventario y reglas", () => {
  it("todo ofan de la escena, Doménica incluida, cumple su diseño", () => {
    expect(faltasOfan(DOMENICA_OFAN)).toEqual([]);
    for (const g of GRUPOS) g.miembros.forEach((_, i) => expect(faltasOfan(ofanDe(g, i)), `${g.id}/${i}`).toEqual([]));
  });
  it("ids únicos; grupos de 3 o más (para charlar en varias direcciones), ~20 ofanim", () => {
    const ids = GRUPOS.flatMap((g) => g.miembros.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain("Doménica");
    expect(ids.length).toBeGreaterThanOrEqual(15);
    for (const g of GRUPOS) {
      expect(g.miembros.length).toBeGreaterThanOrEqual(3);
      for (const t of g.temas) expect(FRASES[t].length).toBeGreaterThan(2);
      // One thread per ring and the central one, each with its own topic (domain/hilos.ts): enough topics for all.
      g.miembros.forEach((_, i) => {
        const temas = menteDe(ofanDe(g, i), g.temas, i).hilos.map((h) => h.tema);
        expect(new Set(temas).size, `${g.id}/${i}`).toBe(temas.length);
      });
    }
  });
  it("los edificios de plasma (pendientes, fuera de la escena) se sostienen (beta < 1) y no se pisan", () => {
    for (const e of EDIFICIOS) {
      expect(seSostiene(e.plasma), e.id).toBe(true);
      expect(e.plasma.campoG).toBeGreaterThanOrEqual(3);
      expect(e.plasma.campoG).toBeLessThanOrEqual(30);
      const h = huella(e);
      for (const o of EDIFICIOS) if (o !== e) expect(Math.hypot(h.x - o.centro.x, h.z - o.centro.z), `${e.id}/${o.id}`).toBeGreaterThan(h.r + huella(o).r);
    }
  });
  it("el punto de descenso, en la umbra de la mancha grande, sobre la altura mínima", () => {
    const m = MANCHAS.find((q) => q.id === "grande")!;
    expect(Math.hypot(PUNTO_DESCENSO.x - m.x, PUNTO_DESCENSO.z - m.z)).toBeLessThan(m.umbra);
    expect(PUNTO_DESCENSO.h).toBeGreaterThanOrEqual(LIMITES.alturaMin);
  });
  it("los grupos flotan dentro del área, sobre la fotosfera y lejos unos de otros; Doménica empieza junto a uno", () => {
    for (const g of GRUPOS)
      for (let t = 0; t < 120; t += 7)
        g.miembros.forEach((_, i) => {
          const p = posMiembro(g, i, t);
          expect(p.y).toBeGreaterThan(LIMITES.alturaMin);
          expect(Math.hypot(p.x, p.z)).toBeLessThan(LIMITES.radio);
          // Elephant-sized and never in each other's wings.
          g.miembros.forEach((_, j) => {
            if (j <= i) return;
            const q = posMiembro(g, j, t);
            expect(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z), `${g.id} ${i}/${j}`).toBeGreaterThan(Math.max(medidas(ofanDe(g, i)).ancho, medidas(ofanDe(g, i)).alto));
          });
        });
    const cerca = Math.min(...GRUPOS.map((g) => Math.hypot(g.centro.x - INICIO.x, g.centro.h - INICIO.h, g.centro.z - INICIO.z)));
    expect(cerca).toBeLessThan(100);
  });
  it("en la fotosfera todos ven en todas direcciones; el horizonte se curva", () => {
    expect(motor(DOMENICA_OFAN, { temperaturaK: 5772 }).vision).toBe(1);
    expect(caida(0)).toBe(0);
    // The real Sun's curve: 120 000 km from the centre the photosphere has dropped ~10 000 km (d² / 2R).
    expect(caida(REGION_R) / (REGION_R ** 2 / (2 * 6.957e8))).toBeCloseTo(1, 1);
    // In the big spot's umbra (where «Los que descansan en la mancha» float) it is cooler and they see less.
    expect(temperaturaEn(PUNTO_DESCENSO.x, PUNTO_DESCENSO.z)).toBe(3700);
    expect(temperaturaEn(0, 40_000_000)).toBe(5772);
    expect(motor(DOMENICA_OFAN, { temperaturaK: temperaturaEn(PUNTO_DESCENSO.x, PUNTO_DESCENSO.z) }).vision).toBeLessThan(1);
  });
});
