import { describe, expect, it } from "vitest";
import { ProteccionViva, vaiven } from "./proteccion-viva";
import { radioTorbellinos, type LimiteNatural } from "../domain/limite-escalonado";

const L: LimiteNatural = { centro: { x: 0, z: 0 }, radioCalma: 100, bandaAviso: 50, empujeAvisoMs: 0.5, bandaLateral: 100, techoCalma: 200, bandaTecho: 50, empujeTopeMs: 40, giro: 0.2, pasoTorbellino: 30, anchoTorbellino: 5 };
const textos = { lado: { 1: "aviso", 2: "empuja", 3: "devuelve" }, arriba: { 1: "aviso arriba", 2: "baja", 3: "más arriba no" } } as const;

/** O7b: la protección de cada santuario, en vivo: lo que la empuja, la mece y lo que le dice en la esquina. */
describe("O7b: la protección en vivo (común a todas las escenas)", () => {
  it("cada paso de la escalada se dice una vez al entrar en él; al volver a la calma, se olvida", () => {
    const p = new ProteccionViva(L, textos);
    const dichos: string[] = [];
    for (const x of [50, 120, 130, 160, 200, 230, 160, 120, 50, 120]) {
      const r = p.paso(0.1, { x, y: 0, z: 0 });
      if (r.aviso) dichos.push(r.aviso);
    }
    expect(dichos).toEqual(["aviso", "empuja", "devuelve", "aviso"]);
  });

  it("arriba, sus propios textos", () => {
    const p = new ProteccionViva(L, textos);
    expect(p.paso(0.1, { x: 0, y: 220, z: 0 }).aviso).toBe("aviso arriba");
  });

  it("sin textos de arriba, los de lado", () => {
    const p = new ProteccionViva(L, { lado: textos.lado });
    expect(p.paso(0.1, { x: 0, y: 220, z: 0 }).aviso).toBe("aviso");
  });

  it("la mece poco a poco (sin saltos) y la empuja hacia dentro; empujar la deja dentro del tope", () => {
    const p = new ProteccionViva(L, textos);
    const a = p.paso(0.1, { x: radioTorbellinos(L) + 50, y: 0, z: 0 });
    expect(a.mece).toBeGreaterThan(0);
    expect(a.mece).toBeLessThan(0.2);
    expect(a.empuje.x).toBeLessThan(0);
    for (let i = 0; i < 100; i++) p.paso(0.1, { x: radioTorbellinos(L) + 50, y: 0, z: 0 });
    expect(p.mece).toBeGreaterThan(0.6);
    const q = p.empujar({ x: 10_000, y: 0, z: 0 }, 0.1);
    expect(q.x).toBeLessThanOrEqual(L.radioCalma + L.bandaAviso + L.bandaLateral + 1e-9);
  });

  it("el vaivén de la cámara crece con lo que la mece y es cero en la calma", () => {
    expect(vaiven(0, 3)).toEqual({ lado: 0, arriba: 0, giro: 0 });
    const v = vaiven(1, 1.3);
    expect(Math.abs(v.lado) + Math.abs(v.arriba) + Math.abs(v.giro)).toBeGreaterThan(0);
    expect(Math.abs(vaiven(0.5, 1.3).lado)).toBeCloseTo(Math.abs(v.lado) / 2, 6);
  });
});
