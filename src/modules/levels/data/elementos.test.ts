import { describe, expect, it } from "vitest";
import { ELEMENTOS, elementoDe } from "./elementos";
import { LEVELS } from "./levels";

describe("los elementos del carrusel de santuarios (D-C6)", () => {
  it("van en el orden del canon: tierra, agua, aire, fuego, núcleo; después espacio y sol", () => {
    expect(ELEMENTOS.map((e) => e.id)).toEqual(["tierra", "agua", "aire", "fuego", "nucleo", "espacio", "sol"]);
  });

  it("cada santuario es de un solo elemento, y ninguno se queda fuera del carrusel", () => {
    for (const l of LEVELS) expect(ELEMENTOS.filter((e) => (e.niveles as readonly string[]).includes(l.id)).length, l.id).toBe(1);
    expect(elementoDe("subterraneo")?.id).toBe("fuego");
    expect(elementoDe("terrestre")?.id).toBe("tierra");
  });
});
