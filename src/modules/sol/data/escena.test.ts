import { describe, expect, it } from "vitest";
import { temperaturaEn, DOMENICA_OFAN, EDIFICIOS, GRUPOS, INICIO, LIMITES, MANCHAS, PARCHE_R, PUNTO_DESCENSO, caida, ofanDe, posMiembro } from "./escena";
import { FRASES } from "./frases";
import { faltasOfan, medidas } from "../domain/ofan";
import { arcosDe, distanciaArcos, huella, seSostiene } from "../domain/edificio";
import { motor } from "../domain/motor";
import { menteDe } from "../domain/hilos";

const todos = EDIFICIOS.flatMap(arcosDe);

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
  it("cada edificio se sostiene (beta < 1), cabe en el trozo y no pisa a otro ni al punto de descenso", () => {
    for (const e of EDIFICIOS) {
      expect(seSostiene(e.plasma), e.id).toBe(true);
      expect(e.plasma.campoG).toBeGreaterThanOrEqual(3);
      expect(e.plasma.campoG).toBeLessThanOrEqual(30);
      const h = huella(e);
      expect(Math.hypot(h.x, h.z) + h.r, e.id).toBeLessThan(LIMITES.radio);
      expect(Math.hypot(h.x - PUNTO_DESCENSO.x, h.z - PUNTO_DESCENSO.z), e.id).toBeGreaterThan(h.r + 40);
      for (const o of EDIFICIOS) if (o !== e) expect(Math.hypot(h.x - o.centro.x, h.z - o.centro.z), `${e.id}/${o.id}`).toBeGreaterThan(h.r + huella(o).r);
    }
  });
  it("el punto de descenso, en la umbra de la mancha grande y libre de plasma", () => {
    const m = MANCHAS[0]!;
    expect(Math.hypot(PUNTO_DESCENSO.x - m.x, PUNTO_DESCENSO.z - m.z)).toBeLessThan(m.umbra);
    expect(distanciaArcos({ x: PUNTO_DESCENSO.x, y: PUNTO_DESCENSO.h, z: PUNTO_DESCENSO.z }, todos)).toBeGreaterThan(30);
  });
  it("los grupos flotan fuera del plasma en todo su corro, y Doménica empieza libre", () => {
    for (const g of GRUPOS)
      for (let t = 0; t < 120; t += 7)
        g.miembros.forEach((_, i) => {
          const p = posMiembro(g, i, t);
          expect(distanciaArcos(p, todos), g.id).toBeGreaterThan(Math.max(medidas(ofanDe(g, i)).ancho, medidas(ofanDe(g, i)).alto) / 2 + 1);
          expect(p.y).toBeGreaterThan(LIMITES.alturaMin + 3);
          expect(Math.hypot(p.x, p.z)).toBeLessThan(LIMITES.radio);
        });
    expect(distanciaArcos({ x: INICIO.x, y: INICIO.h, z: INICIO.z }, todos)).toBeGreaterThan(10);
  });
  it("en la fotosfera todos ven en todas direcciones; el horizonte se curva", () => {
    expect(motor(DOMENICA_OFAN, { temperaturaK: 5772 }).vision).toBe(1);
    expect(caida(0)).toBe(0);
    expect(caida(PARCHE_R)).toBeGreaterThan(100);
    // In the big spot's umbra (where «Los que descansan en la mancha» float) it is cooler and they see less.
    expect(temperaturaEn(PUNTO_DESCENSO.x, PUNTO_DESCENSO.z)).toBe(3700);
    expect(temperaturaEn(0, 0)).toBe(5772);
    expect(motor(DOMENICA_OFAN, { temperaturaK: temperaturaEn(PUNTO_DESCENSO.x, PUNTO_DESCENSO.z) }).vision).toBeLessThan(1);
  });
});
