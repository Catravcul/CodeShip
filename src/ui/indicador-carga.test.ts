import { describe, expect, it, vi } from "vitest";
vi.mock("./indicador-carga.css", () => ({}));
import { textoCarga } from "./indicador-carga";

describe("el indicador de carga", () => {
  it("dice cuánto ha llegado y de cuánto, y no inventa el tamaño si no se sabe", () => {
    expect(textoCarga({ parte: 0, leidos: 0, fallo: false })).toBe("Conectando…");
    expect(textoCarga({ parte: 0.43, leidos: 1_900_000, total: 4_400_000, fallo: false })).toBe("1,9 de 4,4 MB");
    expect(textoCarga({ parte: 0, leidos: 1_900_000, fallo: false })).toBe("1,9 MB");
    expect(textoCarga({ parte: 1, leidos: 1, texturas: { hechas: 7, de: 17 }, fallo: false })).toBe("Texturas: 7 de 17");
    expect(textoCarga({ parte: 1, leidos: 4_400_000, total: 4_400_000, fallo: false })).toBe("Preparando el modelo…");
  });
});
