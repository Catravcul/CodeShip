import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { DRAGON_AREA, DRAGON_REAL, ESCALA_DRAGON, RONDA_DRAGON, RONDA_ISLA, TALLA_DRAGON, VUELO_REAL, obstaculosIsla, obstaculosReino, rondaDragon, rondaDragonIsla, techoReino } from "./dragon";
import { columnasIsla } from "./columnas-reino";
import { LANZAR_DESDE_ARRIBA } from "./lanzacohetes";
import { DRONES_EN_ESCENA } from "./dragon-drones";
import { buildMolinos } from "./molinos-arbol";
import { CAPA_ISLA, LLEGADA, REINO, zonaDeArea } from "./reino-nubes";
import { LARGO_PROTECTOR, aLaPar } from "@modules/fauna/domain/protector";
import { estadoDragon, puntosDragon, radioOcupado } from "../domain/dragon";
import { shortestWay } from "../domain/route";

const L = buildLayout(1.5, "nubes");
const M = buildMolinos("reino", 1.5);
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};

describe("D134, D135 (T104): el dragón realista, protector del 3, a la escala de la anaconda", () => {
  it("su tamaño es el de los protectores: tan largo como la anaconda del 1 (~3,6 km), con su envergadura proporcional", () => {
    expect(TALLA_DRAGON.largo).toBeCloseTo(LARGO_PROTECTOR, 6);
    expect(aLaPar(TALLA_DRAGON.largo)).toBe(true);
    expect(TALLA_DRAGON.envergadura / TALLA_DRAGON.largo).toBeCloseTo(DRAGON_REAL.envergaduraM.value / DRAGON_REAL.largoM.value, 9);
    expect(ESCALA_DRAGON).toBeGreaterThan(300);
    expect(ESCALA_DRAGON).toBeLessThan(350);
  });

  it("su cuerpo vuela de verdad (al nivel del mar): carga alar de ave grande, músculo para despegar, crucero bajo el máximo del Quetzalcoatlus", () => {
    expect(DRAGON_REAL.masaKg.reality).toBe("real");
    expect(DRAGON_REAL.folclore.reality).toBe("ficcion");
    expect(VUELO_REAL.area).toBeGreaterThan(15);
    expect(VUELO_REAL.carga).toBeLessThan(200);
    expect(DRAGON_REAL.musculoVuelo.value).toBeGreaterThanOrEqual(0.16);
    expect(VUELO_REAL.vMin).toBeLessThan(VUELO_REAL.crucero);
    expect(VUELO_REAL.crucero).toBeLessThan(130 / 3.6);
    expect(VUELO_REAL.aleteoHz).toBeGreaterThan(0.5);
    expect(VUELO_REAL.aleteoHz).toBeLessThan(1.2);
  });

  it("su ronda rodea el reino sin tocar nada: los pisos, los molinos-árbol, el lanzacohetes, las nubes, las esferas ni la de la abeja", () => {
    const obs = obstaculosReino(L, M);
    const ids = obs.map((o) => o.id).join(" ");
    expect(ids).toMatch(/lanzacohetes/);
    expect(ids).toMatch(/molino/);
    expect(ids).toMatch(/esfera de la abeja/);
    const R = rondaDragon(L, M);
    expect(R.radio).toBeGreaterThan(R.ocupado.r + TALLA_DRAGON.envergadura / 2);
    expect(R.altura).toBeGreaterThan(techoReino(L, M));
    let peor = { d: Infinity, que: "" };
    for (let t = 0; t < R.rondaS + R.descansoS; t += 4) {
      const e = estadoDragon(R, t);
      for (const q of puntosDragon(R, e))
        for (const o of obs) {
          const d = Math.hypot(q.x - o.x, q.z - o.z) - o.r;
          if (d < peor.d) peor = { d, que: `${o.id} t ${t}` };
        }
    }
    expect(peor.d, peor.que).toBeGreaterThan(RONDA_DRAGON.margen - 1);
  }, 60_000);

  it("si un edificio crece más allá, la ronda se abre sola (se calcula del reino tal como es)", () => {
    const R = rondaDragon(L, M);
    const lejos = { ...L, world: { ...L.world, solids: [...L.world.solids, { x0: R.centro.x + R.ocupado.r + 500, x1: R.centro.x + R.ocupado.r + 560, z0: R.centro.z, z1: R.centro.z + 60, y0: 400, y1: 460 }] } };
    const R2 = rondaDragon(lejos, M);
    expect(R2.radio).toBeGreaterThan(R.radio + 450);
    expect(radioOcupado(R2.centro, obstaculosReino(lejos, M)).r).toBeCloseTo(R2.ocupado.r, 6);
  }, 60_000);

  it("aletea y planea en su ronda; descansa planeando más alto; a su tamaño se mueve como un gigante (Froude)", () => {
    const R = rondaDragon(L, M);
    expect(R.velocidad).toBeCloseTo(VUELO_REAL.crucero * Math.sqrt(ESCALA_DRAGON), 6);
    expect(1 / R.aleteoHz).toBeGreaterThan(15);
    const fases = new Set<string>();
    for (let t = 0; t < R.rondaS + R.descansoS; t += 5) {
      const e = estadoDragon(R, t);
      fases.add(`${e.fase}:${e.aleteando}`);
    }
    expect(fases).toEqual(new Set(["ronda:true", "ronda:false", "descanso:false"]));
  });

  it("D143 (T109): en el reino no hay aves (la más alta, a 11,3 km); en la isla sí (la fragata, ~4 km), con las columnas y sus hélices: el dragón baja a la isla y rodea las columnas", () => {
    expect(LANZAR_DESDE_ARRIBA.aveMasAltaM.value).toBeLessThan(REINO.alturaM.value);
    expect(RONDA_ISLA.aveMasAltaM.reality).toBe("real");
    const MI = buildMolinos("isla", 1.5, columnasIsla(1.5));
    const R = rondaDragonIsla(MI);
    // Round every column (its trunk and rotor) of the island, clear of all, at every moment of its day.
    const obs = obstaculosIsla(MI);
    expect(obs.filter((o) => o.id.endsWith(":rotor")).length).toBe(7);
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
    expect(peor.d, peor.que).toBeGreaterThan(RONDA_DRAGON.margen - 1);
    // Under the clouds' base and over the sea, wingtips and all; its body over the birds' band (at 1:9).
    expect(alto).toBeLessThan(CAPA_ISLA.base);
    expect(bajo).toBeGreaterThan(0);
    expect(R.altura).toBeGreaterThan(RONDA_ISLA.aveMasAltaM.value / CAPA_ISLA.escala);
  }, 60_000);

  it("su ficha en el Mapa: «El dragón (protector)», en la isla (D143), con su «Ir» a la llegada de la isla", () => {
    const a = L.areas.find((q) => q.id === DRAGON_AREA)!;
    expect(a.label).toBe("El dragón (protector)");
    expect(a.desc).toMatch(/Quetzalcoatlus/);
    expect(a.desc).toMatch(/ficción/);
    expect(a.desc).toMatch(/columnas/);
    expect(zonaDeArea(a, suelo)).toBe("isla");
    expect(a.point).toBe(LLEGADA.isla);
    expect(buildLayout(1.5, "nave").areas.some((q) => q.id === DRAGON_AREA)).toBe(false);
  }, 60_000);

  it("los drones de T94 son la fase 2: su hangar ya no está en el reino", () => {
    expect(DRONES_EN_ESCENA).toBe(false);
    expect(L.areas.some((q) => q.id === "dragon:hangar")).toBe(false);
  });
});
