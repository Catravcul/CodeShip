import { describe, expect, it } from "vitest";
import { MAX_BOCANADAS, bocanadasDeBloque, semillaDe } from "./cuerpo-nube";
import { PX_CERCA, PX_LEJOS, PX_MEDIO, detalleNube, pxDeBocanada } from "./cuerpo-nube";

describe("un cuerpo hecho de nube (D149, T114)", () => {
  it("es determinista: el mismo bloque, las mismas bocanadas", () => {
    expect(bocanadasDeBloque([0.2, 0.1, 0.4], semillaDe("cuello"))).toEqual(bocanadasDeBloque([0.2, 0.1, 0.4], semillaDe("cuello")));
    expect(semillaDe("ala-izq")).not.toBe(semillaDe("ala-der"));
  });

  it("cada bocanada dentro de su bloque, nunca más de MAX_BOCANADAS, y gris abajo, blanca arriba", () => {
    for (const tam of [[0.17, 0.17, 0.25], [0.6, 0.004, 0.3], [0.62, 0.016, 0.016], [0.01, 0.03, 0.03]] as const) {
      const bs = bocanadasDeBloque(tam, 7, 0.015);
      expect(bs.length).toBeGreaterThan(0);
      expect(bs.filter((b) => !b.o).length).toBeLessThanOrEqual(MAX_BOCANADAS);
      for (const b of bs) {
        for (const c of b.u) expect(Math.abs(c)).toBeLessThanOrEqual(0.5);
        expect(b.shade).toBeGreaterThan(0.75);
        expect(b.shade).toBeLessThanOrEqual(1);
      }
    }
    const pecho = bocanadasDeBloque([0.17, 0.17, 0.25], 3);
    const abajo = pecho.filter((b) => b.u[1] < 0);
    const arriba = pecho.filter((b) => b.u[1] > 0);
    const media = (xs: typeof pecho) => xs.reduce((s, b) => s + b.shade, 0) / xs.length;
    expect(media(abajo)).toBeLessThan(media(arriba));
  });

  it("una membrana fina se rellena de bultos del tamaño de su ancho (no se aplastan), en una capa", () => {
    const bs = bocanadasDeBloque([0.6, 0.004, 0.3], 11);
    expect(Math.min(...bs.map((b) => b.r))).toBeGreaterThan(0.04);
    expect(new Set(bs.map((b) => Math.round(b.u[1] * 1000))).size).toBe(bs.length); // un poco movidas
    expect(bs.every((b) => Math.abs(b.u[1]) <= 0.1)).toBe(true);
    expect(bs.length).toBeGreaterThanOrEqual(12);
  });

  it("las bocanadas grandes echan bultos de coliflor encima, más pequeños (el cúmulo congesto)", () => {
    const bs = bocanadasDeBloque([0.17, 0.17, 0.25], 3, 0.015);
    const col = bs.filter((b) => b.o);
    expect(col.length).toBeGreaterThan(0);
    for (const c of col) {
      expect(c.o![1]).toBeGreaterThan(0);
      expect(c.r).toBeLessThan(Math.max(...bs.filter((b) => !b.o).map((b) => b.r)));
    }
    expect(bocanadasDeBloque([0.17, 0.17, 0.25], 3).some((b) => b.o)).toBe(false);
  });

  it("lo que no cabe se hace más gordo; rMin: lo fino, de pocas bocanadas", () => {
    const dedo = bocanadasDeBloque([0.62, 0.016, 0.016], 5);
    expect(dedo.length).toBeLessThanOrEqual(MAX_BOCANADAS);
    expect(bocanadasDeBloque([0.01, 0.03, 0.03], 5, 0.015)).toHaveLength(1);
  });
});

describe("D158 (T116): el detalle de la nube por lo que ocupa en pantalla, a la distancia real a la cámara", () => {
  // iPhone 13 en vertical: 664 px CSS de alto por 3 de densidad, con ~70° de campo vertical: ~1 420 px por radián.
  const pxRad = (664 * 3) / 2 / Math.tan((35 * Math.PI) / 180);
  it("una bocanada de 50 m: entera a 2 km, sin coliflor a 5 km, tosca a 12 km, un bulto a 30 km", () => {
    expect(detalleNube(50, 2000, pxRad)).toBe("cerca");
    expect(detalleNube(50, 5000, pxRad)).toBe("medio");
    expect(detalleNube(50, 12000, pxRad)).toBe("tosco");
    expect(detalleNube(50, 30000, pxRad)).toBe("lejos");
  });
  it("una figura pequeña (la forma de ella, bocanadas de 3 cm) de cerca, con todo el detalle", () => {
    expect(detalleNube(0.03, 1.5, pxRad)).toBe("cerca");
  });
  it("los umbrales en píxeles van de mayor a menor", () => {
    expect(PX_CERCA).toBeGreaterThan(PX_MEDIO);
    expect(PX_MEDIO).toBeGreaterThan(PX_LEJOS);
    expect(pxDeBocanada(10, 1000, 1000)).toBeCloseTo(10, 9);
  });
});
