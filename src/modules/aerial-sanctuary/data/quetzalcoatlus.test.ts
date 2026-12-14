import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { ESCALA_QUETZAL, QUETZAL_AREA, QUETZAL_REAL, RONDA_ISLA, TALLA_QUETZAL, VUELO_QUETZAL, obstaculosIsla, rondaQuetzal } from "./quetzalcoatlus";
import { buildMolinos } from "./molinos-arbol";
import { columnasIsla } from "./columnas-reino";
import { CAPA_ISLA, LLEGADA, zonaDeArea } from "./reino-nubes";
import { LANZAR_DESDE_ARRIBA } from "./lanzacohetes";
import { LARGO_PROTECTOR, aLaPar } from "@modules/fauna/domain/protector";
import { LARGO_QUETZAL_L, QUETZALCOATLUS } from "@modules/fauna/data/morfologia/guardianes";
import { estadoDragon, puntosDragon } from "../domain/dragon";

/**
 * B2 (D163): el Quetzalcoatlus, guardián de la isla del 3, a la talla de los protectores, rondando las columnas de los
 * molinos de la isla y por encima de sus aves, bajo las nubes. Como la prueba del dragón (dragon.test.ts).
 */
const L = buildLayout(1.5, "nubes");
const MI = buildMolinos("isla", 1.5, columnasIsla(1.5));
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};

describe("B2 (D163): el Quetzalcoatlus, guardián de la isla del 3", () => {
  it("es el pterosaurio tal cual: sin cuernos, cresta de escamas, patas delanteras ni cola de dragón; alas de un solo dedo", () => {
    const ids = QUETZALCOATLUS.esqueleto.map((h) => h.id);
    expect(ids.some((id) => /cuerno|garra-mano|escama/.test(id))).toBe(false);
    expect(ids).not.toContain("humero-der");
    expect(ids).toContain("ala-dedo-2-der");
    expect(ids).not.toContain("ala-dedo-3-der");
    expect(QUETZALCOATLUS.esqueleto.filter((h) => h.rol === "cola").length).toBe(1);
    expect(QUETZALCOATLUS.aspecto).toBeUndefined();
    expect(QUETZALCOATLUS.latin).toBe("Quetzalcoatlus northropi");
  });

  it("su talla es la de los protectores (la anaconda del 1), con sus alas proporcionadas", () => {
    expect(TALLA_QUETZAL.largo).toBeCloseTo(LARGO_PROTECTOR, 6);
    expect(aLaPar(TALLA_QUETZAL.largo)).toBe(true);
    expect(aLaPar(LARGO_QUETZAL_L * QUETZALCOATLUS.largo.valor * ESCALA_QUETZAL)).toBe(true);
    expect(TALLA_QUETZAL.envergadura / TALLA_QUETZAL.largo).toBeCloseTo(QUETZAL_REAL.envergaduraM.value / QUETZAL_REAL.largoM.value, 9);
    // The wings of the morphology span what the real one does (±10 %).
    const A = QUETZALCOATLUS.esqueleto.filter((h) => h.lado === 1 && (h.rol === "ala-brazo" || h.rol === "ala-dedo")).reduce((a, h) => a + h.tam[0], 0);
    expect((2 * A * QUETZALCOATLUS.largo.valor) / QUETZAL_REAL.envergaduraM.value).toBeGreaterThan(0.9);
    expect((2 * A * QUETZALCOATLUS.largo.valor) / QUETZAL_REAL.envergaduraM.value).toBeLessThan(1.15);
  });

  it("vuela de verdad: carga alar de ave grande, crucero bajo su máximo (130 km/h), aletazo de ~1 Hz", () => {
    expect(QUETZAL_REAL.masaKg.reality).toBe("real");
    expect(VUELO_QUETZAL.carga).toBeLessThan(250);
    expect(VUELO_QUETZAL.crucero).toBeLessThan(130 / 3.6);
    expect(VUELO_QUETZAL.aleteoHz).toBeGreaterThan(0.5);
    expect(VUELO_QUETZAL.aleteoHz).toBeLessThan(1.2);
  });

  it("ronda las columnas y rotores de los molinos de la isla, sin tocar ninguna; bajo las nubes y sobre el mar; sobre la franja de las aves", () => {
    expect(LANZAR_DESDE_ARRIBA.aveMasAltaM.value).toBeGreaterThan(RONDA_ISLA.aveMasAltaM.value);
    expect(RONDA_ISLA.aveMasAltaM.reality).toBe("real");
    const R = rondaQuetzal(MI);
    const obs = obstaculosIsla(MI);
    expect(obs.length).toBeGreaterThan(3);
    expect(obs.some((o) => o.id.startsWith("lanzacohetes-columna"))).toBe(true);
    let peor = { d: Infinity, que: "" };
    let alto = -Infinity;
    let bajo = Infinity;
    for (let t = 0; t < R.rondaS + R.descansoS; t += 4) {
      const e = estadoDragon(R, t);
      expect(e.label).toMatch(/columnas de los molinos|descansa/);
      for (const q of puntosDragon(R, e)) {
        alto = Math.max(alto, q.y);
        bajo = Math.min(bajo, q.y);
        for (const o of obs) {
          const d = Math.hypot(q.x - o.x, q.z - o.z) - o.r;
          if (d < peor.d) peor = { d, que: `${o.id} t ${t}` };
        }
      }
    }
    expect(peor.d, peor.que).toBeGreaterThan(RONDA_ISLA.margen - 1);
    expect(alto).toBeLessThan(CAPA_ISLA.base);
    expect(bajo).toBeGreaterThan(0);
    expect(R.altura).toBeGreaterThan(RONDA_ISLA.aveMasAltaM.value / CAPA_ISLA.escala);
    // Every column is inside its ring: no bird reaches one without crossing its round.
    for (const o of obs) expect(Math.hypot(o.x - R.centro.x, o.z - R.centro.z) + o.r, o.id).toBeLessThan(R.radio - R.envergadura / 2);
  }, 60_000);

  it("su ficha en el Mapa: «El Quetzalcoatlus (guardián)», en la isla, con su «Ir» a la llegada de la isla", () => {
    const a = L.areas.find((q) => q.id === QUETZAL_AREA)!;
    expect(a.label).toBe("El Quetzalcoatlus (guardián)");
    expect(a.desc).toMatch(/northropi/);
    expect(a.desc).toMatch(/ficción/);
    expect(a.desc).toMatch(/columnas/);
    expect(zonaDeArea(a, suelo)).toBe("isla");
    expect(a.point).toBe(LLEGADA.isla);
    expect(buildLayout(1.5, "nave").areas.some((q) => q.id === QUETZAL_AREA)).toBe(false);
  }, 60_000);
});
