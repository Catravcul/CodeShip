import { describe, expect, it } from "vitest";
import { descCorta, iconoCategoria } from "@modules/tasks/application/areas";

/**
 * A5 (Berón 2026-12-14 21:44: «botón de guía y mapa ajenos a los controles, debería haber un test que compruebe que se
 * reutilizan los controles y el ux/ui»): every scene behind a gate takes the ship's one pad (`host.mando`) and puts no
 * buttons of its own on the HUD; its guide goes on top of the shared Mapa (`guia()`), and its places by the Mapa (`ir`).
 */
const ESCENAS = ["src/planta-nuclear.ts", "src/fondo-hadal.ts"];

describe("A5: un solo mando y una sola UI tras cada compuerta", () => {
  for (const f of ESCENAS) {
    it(`${f}: el mando compartido, sin botones propios en el HUD, con su guía y su «Ir» para el Mapa`, async () => {
      // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
      const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
      const src = readFileSync(f, "utf8");
      expect(src).toContain("host.mando(");
      expect(src).not.toMatch(/createElement\("button"\)/);
      expect(src).toMatch(/\n  guia\(\): /);
      expect(src).toMatch(/\n  ir\(sitio: string\): boolean/);
    });
  }
});

describe("A6: las filas del Mapa (icono y «más»)", () => {
  it("una línea corta y el resto tras «más»", () => {
    const larga = "La columna del molino-árbol sube del mar hasta perderse en las nubes. Bajo ellas, a 10 km, su hélice gira en la corriente en chorro y da 26 MW.";
    const d = descCorta(larga);
    expect(d.corta).toBe("La columna del molino-árbol sube del mar hasta perderse en las nubes.");
    expect(`${d.corta} ${d.resto}`).toBe(larga);
    expect(descCorta("Corta.").resto).toBeUndefined();
  });
  it("cada categoría con su icono", () => {
    expect(iconoCategoria("Pisos")).toBe("🏢");
    expect(iconoCategoria("Personajes")).toBe("👤");
    expect(iconoCategoria(undefined)).toBe("📍");
  });
});
