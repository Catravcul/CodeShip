import { describe, expect, it } from "vitest";
import { DETALLE, DETALLES_MUNDO, enteros, interiorALaVista, SALE_INTERIOR_M } from "./detalle";

describe("el detalle del mundo abierto", () => {
  it("cada nivel dibuja más que el anterior", () => {
    const ds = DETALLES_MUNDO.map((k) => DETALLE[k]);
    for (let i = 1; i < ds.length; i++) {
      expect(ds[i]!.enteras).toBeGreaterThan(ds[i - 1]!.enteras);
      expect(ds[i]!.plantas).toBeGreaterThan(ds[i - 1]!.plantas);
    }
  });
  it("un corro visto desde fuera, todos a casi la misma distancia, no pasa del tope", () => {
    const corro = Array.from({ length: 33 }, (_, i) => ({ d: 20 + i * 0.05, entero: true }));
    expect(enteros(corro, 6, 26).size).toBe(6);
  });
  it("los más cercanos, y nadie más allá del máximo", () => {
    expect([...enteros([{ d: 30, entero: false }, { d: 5, entero: false }, { d: 9, entero: false }, { d: 2, entero: false }], 2, 26)].sort()).toEqual([1, 3]);
    expect(enteros([{ d: 30, entero: false }], 6, 26).size).toBe(0);
  });
  it("quien ya estaba entero no se cambia por otro que está casi igual de cerca", () => {
    expect([...enteros([{ d: 10, entero: true }, { d: 9.5, entero: false }], 1, 26)]).toEqual([0]);
    expect([...enteros([{ d: 10, entero: true }, { d: 8, entero: false }], 1, 26)]).toEqual([1]);
  });
});

describe("interiorALaVista", () => {
  const cajas = [
    { id: "a", x0: 0, x1: 10, z0: 0, z1: 10 },
    { id: "b", x0: 15, x1: 25, z0: 0, z1: 10 },
  ];
  it("unidos, se dibujan todos; si no, solo el del edificio en el que está", () => {
    expect(interiorALaVista(true, cajas, 100, 100)).toBeUndefined();
    expect(interiorALaVista(false, cajas, 100, 100)).toBeNull();
    expect(interiorALaVista(false, cajas, 5, 5)).toBe("a");
  });
  it("al salir sigue a la vista unos metros, y en otro edificio manda ese", () => {
    expect(interiorALaVista(false, cajas, -5, 5, "a")).toBe("a");
    expect(interiorALaVista(false, cajas, -5, 5)).toBeNull();
    expect(interiorALaVista(false, cajas, -5 - SALE_INTERIOR_M, 5, "a")).toBeNull();
    expect(interiorALaVista(false, cajas, 16, 5, "a")).toBe("b");
  });
});
