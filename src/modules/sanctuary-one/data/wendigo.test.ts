import { describe, expect, it } from "vitest";
import { WENDIGO, faseWendigo } from "./wendigo";

describe("el wendigo, guardián del glaciar", () => {
  it("cada dato tiene su fuente y su etiqueta; es ficción", () => {
    for (const [k, h] of Object.entries(WENDIGO)) {
      expect(h.source.length, k).toBeGreaterThan(5);
      expect(["real", "ficción", "nuestro"]).toContain(h.label);
    }
    expect(WENDIGO.aspecto.label).toBe("ficción");
  });

  it("anda su ronda y vuela con el grimorio de la magnate: despega, vuela, baja y vuelve a andar", () => {
    const A = WENDIGO.andaS.value;
    expect(faseWendigo(1).fase).toBe("anda");
    expect(faseWendigo(A + 2).fase).toBe("despega");
    expect(faseWendigo(A + 40).fase).toBe("vuela");
    expect(faseWendigo(A + WENDIGO.vuelaS.value - 2).fase).toBe("baja");
    expect(faseWendigo(A + WENDIGO.vuelaS.value + 1).fase).toBe("anda");
  });
});
