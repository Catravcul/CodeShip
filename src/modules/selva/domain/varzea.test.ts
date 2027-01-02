import { describe, expect, it } from "vitest";
import { aguaEn, alturaSuelo, bosque, canalX } from "./varzea";
import { MAMIRAUA, SELVA } from "../data/mamiraua";

describe("la várzea de Mamirauá (Berón 2026-12-17)", () => {
  it("el canal y el lago tienen agua; los diques del canal están secos y altos", () => {
    expect(aguaEn(canalX(0), 0)).toBe(0);
    expect(aguaEn(SELVA.lago.x, SELVA.lago.z)).toBe(0);
    const dique = alturaSuelo(canalX(40) + SELVA.canalAnchoM / 2 + 30, 40);
    expect(dique).toBeGreaterThan(1.5);
  });
  it("la crecida real (10–12 m) supera la marca que dibujamos en los troncos sobre el agua de ahora", () => {
    expect(MAMIRAUA.crecidaM.value).toBeGreaterThanOrEqual(10);
    expect(SELVA.marcaCrecidaM).toBeLessThan(MAMIRAUA.crecidaM.value);
  });
  it("el bosque: nada en el agua, pioneras junto al canal, algunas ceibas emergentes por encima del dosel", () => {
    const b = bosque();
    expect(b.length).toBeGreaterThan(1500);
    for (const t of b) expect(alturaSuelo(t.x, t.z)).toBeGreaterThan(0);
    const ceibas = b.filter((t) => t.tipo === "ceiba");
    expect(ceibas.length).toBeGreaterThan(5);
    expect(Math.min(...ceibas.map((t) => t.alto))).toBeGreaterThan(Math.max(...b.filter((t) => t.tipo === "dosel").map((t) => t.alto)));
    expect(b.filter((t) => t.tipo === "cecropia").length).toBeGreaterThan(30);
  });
  it("es determinista", () => {
    expect(bosque()).toEqual(bosque());
  });
});
