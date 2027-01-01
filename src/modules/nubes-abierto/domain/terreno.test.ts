import { describe, expect, it } from "vitest";
import MEDIDAS from "@modules/nubes-modelos/data/medidas.json";
import { HABITATS_NUBES, ISLA, LAGUNA, LLEGADA, MANTA_BAJO, MANTA_COLOSAL, NODOS, RIOS, TERRITORIO } from "../data/nubes-abierto";
import { Malla, aCuadro, aDisco, agua, altura, dentro, habitatEn, hacia, radioBorde, vientre } from "./terreno";

describe("el territorio de las nubes (air/clouds, lámina de Terreno v01)", () => {
  it("diez islas, ni más ni menos, en el perímetro: fuera del territorio y sin tocarse", () => {
    expect(NODOS.map((n) => n.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const a of NODOS) {
      const d = Math.hypot(a.x, a.z);
      expect(d - ISLA.r - radioBorde(Math.atan2(a.z, a.x)), a.id).toBeGreaterThan(60);
      for (const b of NODOS) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.id} ${b.id}`).toBeGreaterThan(ISLA.r * 4);
    }
    // All with their plate and their model.
    expect(NODOS.map((n) => n.id).sort()).toEqual(Object.keys(MEDIDAS.islas).sort());
  });
  it("todas por encima de la isla colosal, también su roca y su manta; y bajo ella, su propio mini (Berón 2027-01-01)", () => {
    let [alto, bajo] = [-Infinity, Infinity];
    for (let x = -TERRITORIO.rx; x <= TERRITORIO.rx; x += 20)
      for (let z = -TERRITORIO.rz; z <= TERRITORIO.rz; z += 20)
        if (dentro(x, z)) [alto, bajo] = [Math.max(alto, altura(x, z)), Math.min(bajo, vientre(x, z))];
    for (const n of NODOS) expect(n.y - MANTA_BAJO - MEDIDAS.mantas["manta-gas"].bajaM, n.id).toBeGreaterThan(alto);
    expect(MANTA_COLOSAL.y + MEDIDAS.mantas["manta-gas"].subeM * MANTA_COLOSAL.k * 0.5).toBeLessThan(bajo);
  });
  it("van como en la planta de la lámina: el Maestro al norte, la Gestión hídrica al sur y las demás, en el orden del reloj", () => {
    const rumbo = (n: { x: number; z: number }): number => (Math.atan2(n.x, -n.z) + 2 * Math.PI + 0.2) % (2 * Math.PI);
    for (let i = 1; i < NODOS.length; i++) expect(rumbo(NODOS[i]!), NODOS[i]!.id).toBeGreaterThan(rumbo(NODOS[i - 1]!));
    expect(Math.abs(rumbo(NODOS[0]!) - 0.2)).toBeLessThan(0.15);
    expect(Math.abs(rumbo(NODOS[5]!) - 0.2 - Math.PI)).toBeLessThan(0.15);
  });
  it("los cinco hábitats están donde los dibuja la lámina", () => {
    for (const h of HABITATS_NUBES) {
      expect(hacia(h.x, h.z), h.id).toBeLessThan(0.9);
      expect(habitatEn(h.x, h.z), h.id).toBe(h.id);
    }
  });
  it("los ríos bajan siempre y llevan agua; la laguna es honda", () => {
    for (const r of RIOS) {
      for (let i = 1; i < r.p.length; i++) expect(r.p[i]![2], `${r.id} ${i}`).toBeLessThanOrEqual(r.p[i - 1]![2]);
      for (const [x, z] of r.p) if (hacia(x, z) < 0.98) expect(agua(x, z), `${r.id} ${x},${z}`).toBeDefined();
    }
    const l = LAGUNA.partes[0];
    expect(agua(l.x, l.z)! - altura(l.x, l.z)).toBeGreaterThan(4);
    expect(agua(LLEGADA.x, LLEGADA.z)).toBeUndefined();
  });
  it("la roca siempre tiene grosor, y es honda en el centro", () => {
    for (let a = 0; a < 6.28; a += 0.1)
      for (const e of [0, 0.3, 0.6, 0.9, 0.99]) {
        const r = e * radioBorde(a);
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        expect(altura(x, z) - vientre(x, z), `${x | 0},${z | 0}`).toBeGreaterThan(1.5);
      }
    expect(vientre(0, 0)).toBeLessThan(-TERRITORIO.hondo * 0.4);
  });
  it("del cuadro al disco y vuelta; la malla pisa lo mismo que la función", () => {
    for (let a = -3; a < 3; a += 0.17) {
      const { u, v } = aCuadro(0.7, a);
      const q = aDisco(u, v);
      expect(q.e).toBeCloseTo(0.7, 6);
      expect(Math.cos(q.a - a)).toBeCloseTo(1, 6);
    }
    const m = new Malla(200);
    let peor = 0;
    for (let i = 0; i < 400; i++) {
      const [x, z] = [Math.cos(i) * i * 1.2, Math.sin(i) * i * 1.2];
      if (habitatEn(x, z) === "pradera" && agua(x, z) === undefined) peor = Math.max(peor, Math.abs(m.suelo(x, z)! - altura(x, z)));
    }
    expect(peor).toBeLessThan(3);
    expect(m.suelo(1200, 0)).toBeUndefined();
    expect(dentro(1200, 0)).toBe(false);
  });
});
