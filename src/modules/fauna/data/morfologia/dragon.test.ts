import { describe, expect, it } from "vitest";
import { ALA_DRAGON, DRAGON, LARGO_DRAGON_L, poseVueloDragon } from "./dragon";
import { pose } from "./gestos";
import { morfologia } from "./index";
import { conductasDe } from "./conductas-catalogo";
import { DRAGON_REAL, VUELO_REAL } from "@modules/aerial-sanctuary/data/dragon";
import { FORMAS, FORMAS_ALADAS } from "@modules/magia/data/formas";

const L = DRAGON.largo.valor;

describe("D135 (T104): el dragón en la librería de morfología, con un cuerpo que podría volar", () => {
  it("se lee como dragón: cuatro patas, dos alas de membrana, cuernos, cresta, garras, cola larga", () => {
    const rol = (r: string) => DRAGON.esqueleto.filter((h) => h.rol === r);
    expect(morfologia("dragon")).toBe(DRAGON);
    expect(DRAGON.santuario).toBe(3);
    for (const id of ["humero-izq", "humero-der", "femur-v-izq", "femur-v-der", "ala-brazo-izq", "ala-brazo-der"]) expect(DRAGON.esqueleto.some((h) => h.id === id), id).toBe(true);
    expect(rol("ala-dedo").length).toBe(6);
    expect(rol("membrana").length).toBe(10);
    expect(rol("cuerno").length).toBeGreaterThanOrEqual(6);
    expect(rol("espina").length).toBeGreaterThanOrEqual(10);
    expect(rol("cola").length).toBe(8);
    expect(DRAGON.medidas.some((m) => /ficción/.test(m.que))).toBe(true);
  });

  it("sus medidas son las del volador real: 11 m de cabeza a cola, ~12 m de alas y el área de ala de sus cuentas (±30 %)", () => {
    expect(LARGO_DRAGON_L * L).toBeCloseTo(DRAGON_REAL.largoM.value, 0);
    const A = ALA_DRAGON;
    const semi = A.hombro[0] + A.brazo.l + A.antebrazo.l + A.dedos[0].l;
    expect(2 * semi * L).toBeGreaterThan(DRAGON_REAL.envergaduraM.value * 0.9);
    expect(2 * semi * L).toBeLessThan(DRAGON_REAL.envergaduraM.value * 1.1);
    const area = 2 * L * L * (A.brazo.l * A.brazo.cuerda + A.antebrazo.l * A.antebrazo.cuerda + A.dedos.reduce((s, d) => s + d.l * d.cuerda, 0));
    expect(area / VUELO_REAL.area).toBeGreaterThan(0.7);
    expect(area / VUELO_REAL.area).toBeLessThan(1.3);
  });

  it("vuela batiendo las alas (arriba y abajo, simétricas) y en tierra las lleva plegadas", () => {
    const arriba = poseVueloDragon(DRAGON, 0.6, 0, true).giro["ala-brazo-der"]!;
    const abajo = poseVueloDragon(DRAGON, -0.4, 0, true).giro["ala-brazo-der"]!;
    expect(arriba[2]).toBeGreaterThan(abajo[2] + 0.8);
    expect(poseVueloDragon(DRAGON, 0.6, 0, true).giro["ala-brazo-izq"]![2]).toBeCloseTo(-arriba[2], 9);
    const v1 = pose(DRAGON, "volar", 0.3).giro["ala-brazo-der"]![2];
    const v2 = pose(DRAGON, "volar", 1.3).giro["ala-brazo-der"]![2];
    expect(Math.abs(v1 - v2)).toBeGreaterThan(0.1);
    const anda = pose(DRAGON, "andar", 0.5);
    expect(anda.giro["ala-antebrazo-der"]![1]).toBeLessThan(-2);
    expect(anda.escala["membrana-dedo-1-der"]![2]).toBeLessThan(0.5);
  });

  it("su catálogo propio (cinco conductas de cuatro categorías) y su forma, alada, en el Cambio de forma (Alturas)", () => {
    const cs = conductasDe("dragon");
    expect(cs.length).toBeGreaterThanOrEqual(5);
    expect(new Set(cs.map((c) => c.categoria)).size).toBeGreaterThanOrEqual(4);
    expect(FORMAS.find((f) => f.id === "dragon")?.grupo).toBe("alturas");
    expect(FORMAS_ALADAS).toContain("dragon");
  });
});
