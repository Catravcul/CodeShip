import { describe, expect, it } from "vitest";
import { AL_DIA, CARTA, CESTA, COCINA, DE_CULTIVO, GRUPOS, INGREDIENTES, MICROS, ingrediente } from "../data/despensa";
import { animo, cocina, come, cosecha, dieta, leFalta, nuevaDespensa, nutrientesDe, siguientePlatillo } from "./despensa";

const vacia = () => {
  const d = nuevaDespensa();
  for (const k of Object.keys(d.hay)) d.hay[k] = 0;
  return d;
};

describe("la despensa y la carta (Berón 2027-01-01)", () => {
  it("cada platillo usa ingredientes que existen, cada ingrediente tiene platillo y fuente, y hay fruta", () => {
    for (const p of CARTA) for (const id of Object.keys(p.lleva)) expect(ingrediente(id), `${p.id}: ${id}`).toBeDefined();
    for (const i of INGREDIENTES) {
      expect(DE_CULTIVO.some((p) => p.lleva[i.id]), i.id).toBe(true);
      expect(i.fuente).toMatch(/^https:/);
      expect(CESTA[i.id]).toBeGreaterThan(0);
      for (const m of MICROS) expect(Number.isFinite(i.nutre[m.id]), `${i.id}: ${m.id}`).toBe(true);
    }
    for (const g of Object.keys(GRUPOS)) expect(INGREDIENTES.some((i) => i.grupo === g), g).toBe(true);
    expect(INGREDIENTES.filter((i) => i.grupo === "fruta").length).toBeGreaterThanOrEqual(3);
  });

  it("comiendo de toda la carta, un día da a cada residente todos los nutrientes, y 400 g de fruta y verdura", () => {
    const d = dieta(nuevaDespensa());
    for (const [k, v] of Object.entries(d)) expect(v, k).toBeGreaterThanOrEqual(1);
    for (const m of MICROS) expect(d[m.id], m.id).toBeDefined();
    // Nor far too much; of vitamin D, under the 100 µg a day EFSA sets as the most for an adult.
    expect(d.vitaminaD * AL_DIA.nutrientes.vitaminaD).toBeLessThan(100);
    expect(d.kcal).toBeLessThan(1.25);
    const verde = INGREDIENTES.filter((i) => (i.grupo === "fruta" || i.grupo === "verdura") && i.id !== "papa").reduce((s, i) => s + CESTA[i.id]!, 0);
    expect(verde * COCINA.raciones).toBeGreaterThanOrEqual(AL_DIA.frutaYVerduraG);
    // Every dish is a meal of its own.
    for (const p of DE_CULTIVO) expect(nutrientesDe(p).kcal, p.id).toBeGreaterThan(550);
  });

  it("lo que se cosecha alcanza para todos los platillos: salen todos por igual y no sobra ni falta nada", () => {
    const d = vacia();
    cosecha(d, DE_CULTIVO.length * 5);
    expect(cocina(d, 0, 400)).toBe(DE_CULTIVO.length * 5);
    for (const p of DE_CULTIVO) expect(d.cocinados[p.id], p.id).toBe(5);
    for (const i of INGREDIENTES) expect(d.hay[i.id], i.id).toBeCloseTo(0);
  });

  it("solo se cocina lo que el stock permite: sin mango, los demás platillos siguen", () => {
    const d = vacia();
    cosecha(d, 80);
    d.hay.mango = 0;
    expect(leFalta(d, CARTA.find((p) => p.id === "bol-fruta")!)).toEqual(["mango"]);
    cocina(d, 0, 30);
    expect(d.cocinados["bol-fruta"]).toBe(0);
    expect(d.cocinados.pizza).toBeGreaterThan(0);
    expect(siguientePlatillo(vacia())).toBeUndefined();
  });

  it("con bastante comida lista no se cocina más: lo demás espera en la despensa", () => {
    const d = vacia();
    cosecha(d, 80);
    expect(cocina(d, COCINA.listos - 3, 50)).toBe(3);
    expect(cocina(d, COCINA.listos, 50)).toBe(0);
    expect(d.fuego).toBeLessThanOrEqual(1);
  });

  it("las fresas del Solar dan sus raciones, después de todo lo demás", () => {
    const d = vacia();
    cosecha(d, 10, 10);
    expect(d.hay.mango).toBe(0);
    expect(cocina(d, 0, 50)).toBe(10);
    expect(d.cocinados.fresas).toBe(10);
  });

  it("cada uno come tres raciones al día; sin comida llega el hambre poco a poco, y se pasa comiendo", () => {
    const d = vacia();
    expect(come(d, 100, 10, 24)).toBeCloseTo(30);
    expect(d.nutridos).toBe(1);
    expect(come(d, 0, 10, 12)).toBe(0);
    expect(d.nutridos).toBeCloseTo(0.5);
    come(d, 0, 10, 24);
    expect(d.nutridos).toBe(0);
    expect(animo(d)).toBe(COCINA.hambre);
    come(d, 100, 10, COCINA.repuestoH);
    expect(animo(d)).toBe(1);
  });
});
