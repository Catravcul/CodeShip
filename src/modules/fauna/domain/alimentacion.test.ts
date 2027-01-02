import { describe, expect, it } from "vitest";
import { MODOS_ALIMENTACION, bultoTragado, faseComer, type ModoAlimentacion } from "./alimentacion";

const MODOS = Object.keys(MODOS_ALIMENTACION) as ModoAlimentacion[];

describe("H8: los modos de alimentación (docs/design/morfologia.md §Cómo come cada uno)", () => {
  it("cada modo tiene su nombre, cómo come, su fuente y sus fases en orden hasta cerrar el ciclo", () => {
    for (const m of MODOS) {
      const d = MODOS_ALIMENTACION[m];
      expect(d.nombre, m).not.toBe("");
      expect(d.como.length, m).toBeGreaterThan(20);
      expect(d.fuente.length, m).toBeGreaterThan(5);
      if (m === "ayuno") continue;
      expect(d.ciclo, m).toBeGreaterThan(0);
      expect(d.fases.length, m).toBeGreaterThan(0);
      let antes = 0;
      for (const f of d.fases) {
        expect(f.hasta, `${m}.${f.id}`).toBeGreaterThan(antes);
        antes = f.hasta;
      }
      expect(antes, m).toBe(1);
    }
  });

  it("el que no come (la pupa) no tiene fases ni comida", () => {
    expect(MODOS_ALIMENTACION.ayuno.fases).toEqual([]);
    expect(MODOS_ALIMENTACION.ayuno.comida).toBeNull();
    expect(faseComer("ayuno", 3)).toBeNull();
  });

  it("la constrictora acecha, golpea, se enrolla, traga y reposa, en ese orden y en bucle", () => {
    const d = MODOS_ALIMENTACION.constrictor;
    expect(d.fases.map((f) => f.id)).toEqual(["acecho", "golpe", "enrollar", "tragar", "reposo"]);
    const vistas: string[] = [];
    for (let t = 0; t < d.ciclo; t += d.ciclo / 200) {
      const f = faseComer("constrictor", t)!;
      expect(f.k).toBeGreaterThanOrEqual(0);
      expect(f.k).toBeLessThanOrEqual(1);
      if (vistas.at(-1) !== f.id) vistas.push(f.id);
    }
    expect(vistas).toEqual(["acecho", "golpe", "enrollar", "tragar", "reposo"]);
    // El ciclo vuelve a empezar.
    expect(faseComer("constrictor", d.ciclo + 0.01)!.id).toBe("acecho");
  });

  it("el bulto de la presa tragada entra por la boca y baja por el cuerpo hasta el estómago, sin volver atrás", () => {
    const d = MODOS_ALIMENTACION.constrictor;
    expect(bultoTragado("constrictor", 0.01)).toBeNull();
    let antes = -1;
    let visto = 0;
    for (let t = 0; t < d.ciclo; t += d.ciclo / 300) {
      const b = bultoTragado("constrictor", t);
      if (!b) continue;
      visto++;
      expect(b.donde).toBeGreaterThanOrEqual(antes);
      antes = b.donde;
      expect(b.grueso).toBeGreaterThan(0);
    }
    expect(visto).toBeGreaterThan(50);
    expect(antes).toBeGreaterThan(0.35);
    expect(antes).toBeLessThan(0.6);
  });

  it("los que tragan entero (pingüino, delfín) también llevan su bulto; los que mastican, no", () => {
    for (const m of ["perseguir-tragar", "atrapar-tragar"] as const)
      expect(
        [...Array(100)].some((_, i) => bultoTragado(m, (i / 100) * MODOS_ALIMENTACION[m].ciclo)),
        m,
      ).toBe(true);
    for (const m of ["pastar-rumiar", "picotear", "masticar-mandibulas"] as const) expect(bultoTragado(m, 1)).toBeNull();
  });
});
