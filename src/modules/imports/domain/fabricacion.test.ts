import { describe, expect, it } from "vitest";
import { DIAS_FABRICA, encargoDeBienes, horasDeFabrica } from "./fabricacion";

describe("cada pedido del 6 pasa por la fábrica del reino antes de despegar (T123, D160)", () => {
  it("qué es cada pedido: los propulsantes salen del depósito, el resto se fabrica", () => {
    expect(encargoDeBienes({ xenon: 20, mmh: 10 })).toBe("propulsante");
    expect(encargoDeBienes({ kit: 2, xenon: 10 })).toBe("suministros");
    expect(encargoDeBienes({})).toBe("suministros");
  });
  it("lo que tarda en la fábrica crece con lo que hay que hacer, y va al mismo reloj que el viaje", () => {
    const d = (e: keyof typeof DIAS_FABRICA) => DIAS_FABRICA[e].value;
    expect(d("vivo")).toBeLessThan(d("propulsante"));
    expect(d("propulsante")).toBeLessThan(d("suministros"));
    expect(d("suministros")).toBeLessThan(d("pieza") + 1e-9);
    expect(d("pieza")).toBeLessThan(d("nave"));
    expect(horasDeFabrica("nave", 4 / 60)).toBeCloseTo(d("nave") * (4 / 60), 9);
    for (const f of Object.values(DIAS_FABRICA)) expect(f.source.length).toBeGreaterThan(20);
  });
});
