import { describe, expect, it } from "vitest";
import { ABISALES_POR_PERSONA } from "../data/fauna-s2";
import { CASAS_HADAL, CUIDADO_FONDO, ESPECIES_HADAL, FIJOS_HADAL, FOSA, LIBRES_FONDO, PERSONAS_FONDO, faunaHadalPlan, largoDibujoHadal, nFijoHadal, sitiosFondo } from "../data/fondo-hadal";
import { alturaFosa, tipoTerreno } from "../domain/terreno-fosa";
import { FaunaHadal } from "./fauna-hadal";
import { colocarFijosHadal } from "./fondo-rico";

/**
 * K10 (Berón 2026-12-16: «¿hay suficiente fauna en el fondo marino? He ido y me parece haber visto solo un animal… al ser
 * un fondo marino cuidado por los miembros del santuario imagino que podría tener más riqueza de flora y fauna de lo
 * normal»): la regla de animales por persona en el fondo, más especies (el fondo cuidado) y que se vean cerca de ella y
 * en los sitios del Mapa.
 */
const sum = (m: ReadonlyMap<string, number>): number => [...m.values()].reduce((a, b) => a + b, 0);

describe("K10: el fondo de la fosa, con la regla de animales por persona y más riqueza (el fondo cuidado)", () => {
  it("§6.2: K × personas (los 12 residentes que lo cuidan) × 3 del fondo cuidado; nunca menos que K × personas", () => {
    expect(PERSONAS_FONDO.value).toBe(12);
    expect(CUIDADO_FONDO.value).toBe(3);
    expect(sum(faunaHadalPlan())).toBe(ABISALES_POR_PERSONA.value * 12 * 3);
    for (const k of [3, 4, 5, 6]) {
      const p = faunaHadalPlan(k);
      expect(sum(p), `k=${k}`).toBe(k * 12 * 3);
      expect(sum(p)).toBeGreaterThanOrEqual(k * PERSONAS_FONDO.value);
      for (const e of ESPECIES_HADAL) expect(p.get(e.id) ?? 0, `k=${k}: ${e.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("más riqueza: al menos 9 especies que se mueven y 5 fijas (el bosque del fondo), con fuente; varias dan luz", () => {
    expect(ESPECIES_HADAL.length).toBeGreaterThanOrEqual(9);
    expect(FIJOS_HADAL.length).toBeGreaterThanOrEqual(5);
    for (const f of FIJOS_HADAL) {
      expect(f.largo.source.length, f.id).toBeGreaterThan(20);
      expect(nFijoHadal(f), f.id).toBeGreaterThanOrEqual(10);
    }
    const luz = [...ESPECIES_HADAL, ...FIJOS_HADAL].filter((e) => e.brilla !== undefined);
    expect(luz.length).toBeGreaterThanOrEqual(4);
  });

  it("el bosque fijo: cada uno donde vive (sedimento en la llanura, corales en la roca), ninguno en la boca de la compuerta, la carroña ni el submarino", () => {
    const fijos = colocarFijosHadal();
    for (const f of FIJOS_HADAL) expect(fijos.filter((q) => q.id === f.id).length, f.id).toBe(nFijoHadal(f));
    for (const q of fijos) {
      const f = FIJOS_HADAL.find((x) => x.id === q.id)!;
      const t = tipoTerreno(q.x, q.z);
      if (f.suelo === "sedimento") expect(t, `${q.id} en ${q.casa}`).toBe("llanura");
      else if (q.casa !== "chimeneas" && q.casa !== "volcan") expect(t, `${q.id} en ${q.casa}`).not.toBe("llanura");
      expect(q.y).toBeCloseTo(alturaFosa(q.x, q.z), 6);
      for (const l of LIBRES_FONDO) expect(Math.hypot(q.x - l.x, q.z - l.z), `${q.id} tapa ${l.x},${l.z}`).toBeGreaterThanOrEqual(l.r);
    }
    // Lo mismo cada vez (la escena y las pruebas ven el mismo bosque).
    expect(colocarFijosHadal()).toEqual(fijos);
  });

  it("se ven al salir: a menos de 40 m de la compuerta hay 40 animales o más, de 8 especies o más, y 3 fijos que miden 80 cm o más dibujados", () => {
    const vida = new FaunaHadal(faunaHadalPlan(), 1).nadadores();
    const fijos = colocarFijosHadal();
    const cerca = (x: number, z: number) => Math.hypot(x - FOSA.compuerta.x, z - FOSA.compuerta.z) < 40;
    const a = vida.filter((q) => cerca(q.x, q.z)).map((q) => q.especie);
    const b = fijos.filter((q) => cerca(q.x, q.z));
    expect(a.length + b.length).toBeGreaterThanOrEqual(40);
    expect(new Set([...a, ...b.map((q) => q.id)]).size).toBeGreaterThanOrEqual(8);
    expect(new Set(b.filter((q) => largoDibujoHadal(q.id) >= 0.8).map((q) => q.id)).size).toBeGreaterThanOrEqual(3);
  });

  it("cada sitio del Mapa con fauna tiene la suya: 3 especies o más a su alrededor", () => {
    const vida = new FaunaHadal(faunaHadalPlan(), 1).nadadores();
    const fijos = colocarFijosHadal();
    for (const id of ["carrona", "chimeneas", "volcan", "xenofioforos", "borron"] as const) {
      const c = CASAS_HADAL[id];
      const ids = new Set([...vida.filter((q) => Math.hypot(q.x - c.x, q.z - c.z) < c.r + 10).map((q) => q.especie), ...fijos.filter((q) => q.casa === id).map((q) => q.id)]);
      expect(ids.size, id).toBeGreaterThanOrEqual(3);
      expect(sitiosFondo().some((s) => s.id === id), `${id} en el Mapa`).toBe(true);
    }
  });
});
