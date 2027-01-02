import { describe, expect, it } from "vitest";
import { etapaEnFabrica, rutaDelEncargo } from "./fabrica";

describe("el paso de un pedido del 6 por la fábrica del reino (T123, D160)", () => {
  it("cada encargo recorre sus talleres y acaba integrado en su nave (39A) o apilado en la torre", () => {
    expect(rutaDelEncargo("nave", "torre").map((e) => e.piso)).toEqual(["fab-estructuras", "fab-compuestos", "fab-motores", "fab-ait", "torre"]);
    expect(rutaDelEncargo("pieza", "39A").map((e) => e.piso)).toEqual(["fab-estructuras", "fab-motores", "fab-ait", "integracion-cargas"]);
    expect(rutaDelEncargo("propulsante", "39A").map((e) => e.piso)).toEqual(["almacen-recepcion", "integracion-cargas"]);
    expect(rutaDelEncargo("vivo", "torre").at(-1)!.piso).toBe("torre");
  });
  it("dice en qué taller va y cuánto le queda; fuera de la fábrica, nada", () => {
    const via = { lanzador: "falcon-heavy", portador: "dragon", encargo: "pieza" as const, fabricaH: 8 };
    const a = etapaEnFabrica({ hoursTotal: 30, hoursLeft: 29, via })!;
    expect(a.etapa.piso).toBe("fab-estructuras");
    expect(a.texto).toMatch(/en la fábrica del reino: .* \(paso 1 de 4; despega en 7 h\)/);
    const b = etapaEnFabrica({ hoursTotal: 30, hoursLeft: 23, via })!;
    expect(b.etapa.piso).toBe("integracion-cargas");
    expect(etapaEnFabrica({ hoursTotal: 30, hoursLeft: 21, via })).toBeUndefined();
    expect(etapaEnFabrica({ hoursTotal: 30, hoursLeft: 29 })).toBeUndefined();
  });
});
