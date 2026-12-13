import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { DRAGON_AREA, DRAGON_CFG, DRAGON_POINT, DRON, casetaDragon, cubiertaDragon, padsDragon } from "./dragon-drones";
import { cicloDragon, formacionDragon } from "../domain/dragon-drones";
import { areaRetirada, zonaDeArea } from "./reino-nubes";
import { shortestWay } from "../domain/route";
import { esferaAbeja } from "./pupa-abeja";

const L = buildLayout(1.5, "nubes");
const suelo = (x: number, z: number) => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};

describe("D121 (T94): el dragón de drones, protector del 3: su hangar en el reino, su ronda alrededor y su ficha en el Mapa", () => {
  it("los drones son reales, con su fuente (Verge Aero X7) y sus límites", () => {
    expect(DRON.anchoM.reality).toBe("real");
    expect(DRON.anchoM.source).toMatch(/Verge Aero/);
    expect(DRON.maxH.value).toBe(10);
    expect(DRON.recargaS.value).toBeLessThanOrEqual(3600);
  });

  it("su ficha en el Mapa: el protector, en el reino, con su «Ir» al hangar, al que se llega volando desde la cima de Ciencias", () => {
    const a = L.areas.find((q) => q.id === DRAGON_AREA)!;
    expect(a).toBeDefined();
    expect(a.label).toMatch(/dragón de drones/i);
    expect(a.label).toMatch(/protector/);
    expect(a.desc).toMatch(/Verge Aero X7/);
    expect(zonaDeArea(a, suelo)).toBe("reino");
    expect(areaRetirada(a.id)).toBe(false);
    expect(a.point).toBe(DRAGON_POINT);
    expect(shortestWay(L.graph, "ciencias:cima:rellano", DRAGON_POINT)).toBeDefined();
    expect(L.hollow.entradas.some((e) => e.point === DRAGON_POINT)).toBe(true);
  });

  it("el hangar: 48 plataformas de carga en su cubierta, a 3 m, fuera de la caseta", () => {
    const pads = padsDragon();
    const d = cubiertaDragon();
    const c = casetaDragon();
    expect(pads.length).toBe(48);
    for (const p of pads) {
      expect(p.x > d.x0 + 1 && p.x < d.x1 - 1 && p.z > d.z0 + 1 && p.z < d.z1 - 1).toBe(true);
      expect(p.x > c.x0 - 1 && p.x < c.x1 + 1 && p.z > c.z0 - 1 && p.z < c.z1 + 1).toBe(false);
    }
    for (let i = 0; i < 48; i++) for (let j = i + 1; j < 48; j++) expect(Math.hypot(pads[i]!.x - pads[j]!.x, pads[i]!.z - pads[j]!.z)).toBeGreaterThan(2.9);
    expect(c.x0 > d.x0 && c.x1 < d.x1 && c.z0 > d.z0 && c.z1 < d.z1).toBe(true);
    expect(L.world.floors.some((f) => f.area === DRAGON_AREA)).toBe(true);
  });

  it("su ronda rodea todo el reino sin tocar nada: los pisos, la esfera de la abeja ni lo que estaba en nubes", () => {
    const C = cicloDragon(DRAGON_CFG);
    const cosas = [
      ...L.hollow.esferas.map((e) => ({ id: e.def.id, x: e.burbuja.c.x, z: e.burbuja.c.z, r: e.burbuja.r })),
      ...(L.nubes?.estructuras ?? []).filter((e) => !e.rect && !areaRetirada(`${e.id}:nube`)).map((e) => ({ id: e.id, x: e.x, z: e.z, r: e.r })),
      { id: "abeja", ...esferaAbeja() },
    ];
    for (let t = 0; t < C.rondaS; t += 10)
      for (const q of formacionDragon(DRAGON_CFG, t)) for (const o of cosas) expect(Math.hypot(q.x - o.x, q.z - o.z) - o.r, `${o.id} t ${t}`).toBeGreaterThan(50);
  });

  it("con sus datos de verdad, el ciclo entero cabe en la batería del X7 y ningún dron pasa sus 10 m/s ni sus 6 m/s", () => {
    const C = cicloDragon(DRAGON_CFG);
    expect(C.rondaS).toBeLessThan(DRON.showS.value);
    expect(C.despegueS + C.rondaS + C.aterrizajeS).toBeLessThan(DRON.vueloS.value);
    const dt = 0.5;
    for (const [t0, t1] of [[0, C.rondaS + C.aterrizajeS], [C.totalS - C.despegueS, C.totalS]] as const) {
      let prev = formacionDragon(DRAGON_CFG, t0);
      for (let t = t0 + dt; t <= t1; t += dt) {
        const f = formacionDragon(DRAGON_CFG, t);
        f.forEach((b, i) => {
          expect(Math.hypot(b.x - prev[i]!.x, b.z - prev[i]!.z) / dt).toBeLessThan(DRON.maxH.value);
          expect(Math.abs(b.y - prev[i]!.y) / dt).toBeLessThan(DRON.maxV.value);
        });
        prev = f;
      }
    }
  });
});
