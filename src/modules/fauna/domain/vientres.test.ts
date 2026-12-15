import { describe, expect, it } from "vitest";
import { duracionCiclo, faltasFases, faltasVientre, faseEn, kDeReloj, type VientreEmblema } from "./vientre";
import { VIENTRE_CERDO } from "@modules/sanctuary-one/domain/cerdo";
import { VIENTRE_ABEJA } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { vientreLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { NACIMIENTO_EMBLEMA_S2 } from "@modules/aerial-sanctuary/data/agujero-negro";
import { criaderoLimulo } from "@modules/aerial-sanctuary/data/criadero-limulo";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { VIENTRE_BORRON, VIENTRE_PALOMA } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";

/**
 * D145 (T111): EVERY sanctuary's emblem keeps the rule of the wombs. A new emblem (the 4–6's, or another) enters the
 * table of docs/design/emblemas-y-protectores.md and must be added here with its womb, or this test fails.
 */
const VIENTRES: readonly VientreEmblema[] = [VIENTRE_CERDO, vientreLimulo(NACIMIENTO_EMBLEMA_S2.radio, criaderoLimulo(buildLayout(1)).r), VIENTRE_ABEJA, VIENTRE_PALOMA, VIENTRE_BORRON];

describe("D145 (T111): los vientres de todos los santuarios", () => {
  it.each(VIENTRES.map((v) => [v.santuario, v.emblema, v] as const))("santuario %i, %s: prenatal en su vientre; al nacer sale y crece fuera", (_n, _e, v) => {
    expect(faltasVientre(v)).toEqual([]);
    expect(v.nacer.length).toBeGreaterThan(30);
  });

  it("cada emblema de la tabla de los documentos tiene su vientre aquí (y cada santuario 1–3, el suyo)", async () => {
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
    const doc = readFileSync("docs/design/emblemas-y-protectores.md", "utf8");
    const filas = doc.split("\n").filter((l: string) => /^\| \d [A-ZÁÉ]/.test(l)).map((l: string) => l.split("|").map((c: string) => c.trim()));
    expect(filas.length).toBeGreaterThanOrEqual(3);
    for (const f of filas) {
      const n = Number(f[1]!.split(" ")[0]);
      const vs = VIENTRES.filter((x) => x.santuario === n);
      expect(vs.length, `santuario ${n}: su emblema necesita su vientre en vientres.test.ts`).toBeGreaterThan(0);
      // D163: each part's emblem (two per sanctuary) in its row.
      for (const v of vs) expect(f[2]!.replace(/\*/g, ""), `santuario ${n}`).toContain(v.emblema);
    }
    expect(new Set(VIENTRES.map((v) => v.santuario))).toEqual(new Set([1, 2, 3]));
  });
});

describe("T128: el reloj de un vientre en su escena (tramos de velocidad, en bucle)", () => {
  const T = [
    { hasta: 10, diasPorS: 1 },
    { hasta: 11, diasPorS: 0.1 },
    { hasta: 31, diasPorS: 2 },
  ] as const;
  it("cada tramo corre a su paso, sin saltos, y el ciclo vuelve a empezar", () => {
    expect(duracionCiclo(T)).toBeCloseTo(10 + 10 + 10);
    expect(kDeReloj(T, 0)).toBe(0);
    expect(kDeReloj(T, 5)).toBeCloseTo(5);
    expect(kDeReloj(T, 15)).toBeCloseTo(10.5);
    expect(kDeReloj(T, 25)).toBeCloseTo(21);
    expect(kDeReloj(T, 30 + 5)).toBeCloseTo(5);
    expect(kDeReloj(T, -1)).toBe(0);
    for (let t = 0; t < 29.98; t += 0.01) expect(Math.abs(kDeReloj(T, t + 0.01) - kDeReloj(T, t))).toBeLessThan(0.03);
  });

  it("la fase que se ve en cada momento: las fases cubren el ciclo, en orden y sin huecos", () => {
    const F = [
      { id: "a", desde: 0, hasta: 10 },
      { id: "b", desde: 10, hasta: 31 },
    ];
    expect(faseEn(F, 3).fase.id).toBe("a");
    expect(faseEn(F, 3).u).toBeCloseTo(0.3);
    expect(faseEn(F, 20).fase.id).toBe("b");
    expect(faseEn(F, 99).fase.id).toBe("b");
    expect(faltasFases(F, 31)).toEqual([]);
    expect(faltasFases([{ id: "a", desde: 0, hasta: 9 }, { id: "b", desde: 10, hasta: 31 }], 31).length).toBeGreaterThan(0);
    expect(faltasFases([{ id: "a", desde: 0, hasta: 10 }], 31).length).toBeGreaterThan(0);
  });
});
