import { describe, expect, it } from "vitest";
import { repartir, tamanoBurbuja } from "./burbujas";

describe("las burbujas de los ofanim no se pisan (D167)", () => {
  it("doce burbujas de cuatro que hablan desde casi el mismo sitio quedan sin solaparse, entre el HUD y el mando", () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ desde: { x: 180 + (i % 4) * 6, y: 430 }, en: { x: 180 + Math.cos(i) * 40, y: 430 + Math.sin(i) * 40 }, texto: "Si sube la presión, sube el calor: se crean el uno al otro.".slice(0, 20 + i * 3) }));
    const c = repartir(items, 390, 110, 560).map((p) => p!);
    expect(c.every(Boolean)).toBe(true);
    const t = items.map((x) => tamanoBurbuja(x.texto));
    for (let i = 0; i < c.length; i++) {
      expect(c[i]!.y - t[i]!.h / 2).toBeGreaterThanOrEqual(110 - 1e-6);
      expect(c[i]!.y + t[i]!.h / 2).toBeLessThanOrEqual(560 + 1e-6);
      for (let j = i + 1; j < c.length; j++) {
        const solapa = Math.abs(c[i]!.x - c[j]!.x) < (t[i]!.w + t[j]!.w) / 2 && Math.abs(c[i]!.y - c[j]!.y) < (t[i]!.h + t[j]!.h) / 2;
        expect(solapa, `${i}/${j}`).toBe(false);
      }
    }
  });
  it("si no caben, las que sobran no se muestran (nunca una encima de otra)", () => {
    const items = Array.from({ length: 30 }, () => ({ desde: { x: 180, y: 200 }, en: { x: 200, y: 200 }, texto: "Una frase bastante larga para ocupar sitio en la pantalla." }));
    const c = repartir(items, 390, 100, 400);
    expect(c.filter(Boolean).length).toBeGreaterThan(3);
    expect(c.filter((p) => !p).length).toBeGreaterThan(0);
  });
  it("cada una sale hacia donde mira su hilo (a la derecha si escucha alguien a la derecha)", () => {
    const [a, b] = repartir([{ desde: { x: 100, y: 300 }, en: { x: 140, y: 300 }, texto: "Hola" }, { desde: { x: 300, y: 300 }, en: { x: 260, y: 300 }, texto: "Hola" }], 390, 0, 800);
    expect(a!.x).toBeGreaterThan(100);
    expect(b!.x).toBeLessThan(300);
  });
});
