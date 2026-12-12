import { describe, expect, it } from "vitest";
import { contar, DIAS, dormidoEnAgua, enroscarse, esqueletoPulpo, largoRecto, posePulpo, proporciones, PULPO, SEGMENTOS } from "./pulpo";
import { morfologia } from "./index";

describe("el pulpo en la librería de morfología (T12)", () => {
  it("tiene manto, cabeza, dos ojos de pupila horizontal, pico, sifón y ocho brazos de segmentos con ventosas y membrana", () => {
    const hs = PULPO.esqueleto;
    expect(morfologia("pulpo")).toBe(PULPO);
    expect(contar(hs, "manto")).toBe(1);
    expect(contar(hs, "cabeza")).toBe(1);
    expect(contar(hs, "ojo")).toBe(2);
    expect(contar(hs, "pupila")).toBe(2);
    const pupila = hs.find((h) => h.id === "pupila-der")!;
    expect(pupila.tam[2]).toBeGreaterThan(pupila.tam[1] * 3);
    expect(contar(hs, "pico")).toBe(1);
    expect(contar(hs, "sifon")).toBe(1);
    expect(contar(hs, "brazo")).toBe(8 * (1 + SEGMENTOS));
    expect(contar(hs, "ventosa")).toBe(8 * SEGMENTOS);
    expect(contar(hs, "membrana")).toBeGreaterThanOrEqual(8);
    // Blando: todo menos el pico (y las pupilas) son elipsoides.
    expect(hs.find((h) => h.rol === "pico")!.blando).toBe(false);
    expect(hs.filter((h) => h.rol === "brazo").every((h) => h.blando)).toBe(true);
  });

  it("nace con los brazos cortos (un tercio del manto) y 3 ventosas; crecen después: más largos que el manto al asentarse, tres veces de adulto", () => {
    const n = proporciones(0);
    expect(n.brazo).toBeCloseTo(0.3, 5);
    expect(n.ventosas).toBe(3);
    expect(proporciones(35).ventosas).toBe(7);
    expect(proporciones(DIAS.asienta).brazo).toBeGreaterThan(1);
    expect(proporciones(DIAS.adulto).brazo).toBeCloseTo(3, 5);
    // Ventosas con tamaño solo en los segmentos que ya las tienen.
    const v = esqueletoPulpo(n).filter((h) => h.id.startsWith("ventosa-der-1-"));
    expect(v.filter((h) => h.tam[0] > 0.01).length).toBe(3);
  });

  it("nada encoge: del esbozo al adulto el manto, los brazos y el largo solo crecen (en metros)", () => {
    let antes = proporciones(DIAS.huevo);
    for (let d = DIAS.huevo + 0.25; d <= 540; d += 0.25) {
      const p = proporciones(d);
      expect(p.ml, `manto día ${d}`).toBeGreaterThanOrEqual(antes.ml - 1e-12);
      expect(p.brazo * p.ml, `brazo día ${d}`).toBeGreaterThanOrEqual(antes.brazo * antes.ml - 1e-12);
      expect(largoRecto(p) * p.ml, `largo día ${d}`).toBeGreaterThanOrEqual(largoRecto(antes) * antes.ml - 1e-12);
      expect(p.ventosas).toBeGreaterThanOrEqual(antes.ventosas);
      antes = p;
    }
    expect(proporciones(0).ml).toBe(1);
  });

  it("flotando, los brazos van abiertos con la punta hacia arriba: no caen", () => {
    const p = posePulpo({ brazos: "flotar", t: 0, onda: 0 });
    // El primer segmento por encima de su reposo (BRAZO_REPOSO, 52° bajo la horizontal): ~31° bajo la horizontal.
    expect(p.giro["brazo-der-2-0"]![0]).toBeLessThan(-0.3);
    // Y los siguientes se curvan hacia arriba (giro x negativo).
    for (let j = 1; j < SEGMENTOS; j++) expect(p.giro[`brazo-der-2-${j}`]![0]).toBeLessThan(0);
  });

  it("dormido en el agua (T40, D28: «dormido real, enroscado»): pálido y quieto, los brazos recogidos bajo el cuerpo y enroscados en espiral, más en la punta", () => {
    const p = dormidoEnAgua(0);
    for (let j = 2; j < SEGMENTOS; j++) {
      const a = p.giro[`brazo-der-2-${j}`]![0];
      const b = p.giro[`brazo-der-2-${j - 1}`]![0];
      expect(Math.abs(a)).toBeGreaterThan(0.7);
      expect(Math.abs(a)).toBeGreaterThanOrEqual(Math.abs(b) - 0.05);
    }
    // Quieto: apenas se mueven las puntas (Medeiros et al. 2021).
    const q = dormidoEnAgua(1.7);
    expect(Math.abs(q.giro["brazo-der-2-3"]![0] - p.giro["brazo-der-2-3"]![0])).toBeLessThan(0.05);
  });

  it("se enrosca sin barrer el agua de alrededor: primero enrolla los brazos desde la punta, colgando; luego los recoge bajo el cuerpo", () => {
    const jet = posePulpo({ brazos: "chorro", t: 0, chorro: 1, respira: 1, onda: 1 });
    const dor = dormidoEnAgua(0);
    const id = (j: number) => `brazo-izq-3-${j}`;
    expect(enroscarse(jet, dor, 0).giro[id(5)]).toEqual(jet.giro[id(5)]);
    expect(enroscarse(jet, dor, 1).giro[id(5)]).toEqual(dor.giro[id(5)]);
    // A medias: la punta ya enrollada, la base todavía colgando como a chorro.
    const mitad = enroscarse(jet, dor, 0.3);
    expect(mitad.giro[id(SEGMENTOS - 1)]).toEqual(dor.giro[id(SEGMENTOS - 1)]);
    expect(mitad.giro[id(1)]).toEqual(jet.giro[id(1)]);
    expect(mitad.giro[id(0)]).toEqual(jet.giro[id(0)]);
    // Sin saltos.
    for (let w = 0; w < 1; w += 0.01) {
      const a = enroscarse(jet, dor, w).giro;
      const b = enroscarse(jet, dor, w + 0.01).giro;
      for (const k of Object.keys(a)) expect(Math.abs(a[k]![0] - b[k]![0]), `${k} ${w}`).toBeLessThan(0.2);
    }
  });
});
