import { describe, expect, it } from "vitest";
import { RETAR_EN } from "@modules/duelo-amistoso/data/retar";

const CODIGO = import.meta.glob("./*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

describe("toda la fauna se puede retar (reglas.md §6.7)", () => {
  it("lo que dice RETAR_EN está puesto de verdad en la escena", () => {
    for (const [id, e] of Object.entries(RETAR_EN)) {
      if (!("como" in e)) continue;
      const archivo = /^src\/([\w-]+\.ts)/.exec(e.como)?.[1];
      expect(CODIGO[`./${archivo}`] ?? "", `${id}: ${archivo}`).toMatch(/new DuelosFauna\(|class DuelosFauna/);
    }
  });
  it("una escena suelta solo dice `porQue` si no tiene fauna por fuera", () => {
    const sin = Object.keys(CODIGO).filter((f) => !f.endsWith(".test.ts") && /retar: \{ porQue/.test(CODIGO[f]!)).map((f) => f.slice(2));
    // (Los interiores. Otro nuevo aquí tiene que no tener animales.)
    expect(sin.sort()).toEqual(["casa-santuario.ts", "edificio-combate.ts"]);
  });
});
