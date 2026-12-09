import { describe, expect, it } from "vitest";
import { alLanzarVolar, aterrizado } from "./vuelo";

describe("el hechizo de volar (D35: «volar es un hechizo… se debe lanzar desde el grimorio»)", () => {
  it("sin el control gravitatorio, lanzarlo lo enciende y despega (del suelo, del agua)", () => {
    expect(alLanzarVolar({ on: false, estado: "suelo" })).toBe("despegar");
  });
  it("volando o en una pared, lanzarlo otra vez la baja hasta posarse (aterriza)", () => {
    expect(alLanzarVolar({ on: true, estado: "vuelo" })).toBe("aterrizar");
    expect(alLanzarVolar({ on: true, estado: "pared" })).toBe("aterrizar");
  });
  it("posada con el control aún encendido, lanzarlo lo apaga: vuelve a andar con la gravedad de siempre", () => {
    expect(alLanzarVolar({ on: true, estado: "suelo" })).toBe("apagar");
  });
  it("aterrizando, al tocar un suelo o el agua el control se apaga solo; en una pared, aún no", () => {
    expect(aterrizado({ aterrizando: true, estado: "suelo" })).toBe(true);
    expect(aterrizado({ aterrizando: true, estado: "pared" })).toBe(false);
    expect(aterrizado({ aterrizando: true, estado: "vuelo" })).toBe(false);
    expect(aterrizado({ aterrizando: false, estado: "suelo" })).toBe(false);
  });
});
