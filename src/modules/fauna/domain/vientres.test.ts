import { describe, expect, it } from "vitest";
import { faltasVientre, type VientreEmblema } from "./vientre";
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
