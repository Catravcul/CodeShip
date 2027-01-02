import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RETAR_EN } from "@modules/duelo-amistoso/data/retar";

describe("toda la fauna se puede retar (reglas.md §6.7)", () => {
  it("lo que dice RETAR_EN está puesto de verdad en la escena", () => {
    for (const [id, e] of Object.entries(RETAR_EN)) {
      if (!("como" in e)) continue;
      const archivo = /^src\/[\w-]+\.ts/.exec(e.como)?.[0];
      expect(archivo && existsSync(archivo), id).toBe(true);
      expect(readFileSync(archivo!, "utf8"), `${id}: ${archivo}`).toMatch(/new DuelosFauna\(|class DuelosFauna/);
    }
  });
  it("una escena suelta solo dice `porQue` si no tiene fauna por fuera", () => {
    const sin = readdirSync("src").filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && /retar: \{ porQue/.test(readFileSync(`src/${f}`, "utf8")));
    // (Los interiores. Otro nuevo aquí tiene que no tener animales.)
    expect(sin.sort()).toEqual(["casa-santuario.ts", "edificio-combate.ts"]);
  });
});
