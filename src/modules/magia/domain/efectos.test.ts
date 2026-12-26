import { describe, expect, it } from "vitest";
import { EfectosActivos, aireA, duracionDe, revelados, type Ser } from "./efectos";

describe("los efectos de los hechizos en el mundo (T31)", () => {
  it("los que duran se guardan, se renuevan al relanzarse y se acaban; los de un momento no", () => {
    const e = new EfectosActivos();
    e.poner("resorte", { tipo: "cuerpo", paso: 1.6, segundos: 10 });
    e.poner("aire", { tipo: "medir", que: "aire" });
    expect(e.lista.map((a) => a.id)).toEqual(["resorte"]);
    e.tick(8);
    e.poner("resorte", { tipo: "cuerpo", paso: 1.6, segundos: 10 });
    e.tick(8);
    expect(e.paso).toBeCloseTo(1.6);
    e.tick(2.5);
    expect(e.paso).toBe(1);
    expect(e.lista).toEqual([]);
  });

  it("el paso y el nado toman el mayor de los activos (no se multiplican)", () => {
    const e = new EfectosActivos();
    expect([e.paso, e.nado]).toEqual([1, 1]);
    e.poner("a", { tipo: "cuerpo", paso: 1.4, segundos: 5 });
    e.poner("b", { tipo: "cuerpo", paso: 1.6, nado: 2, segundos: 5 });
    expect(e.paso).toBeCloseTo(1.6);
    expect(e.nado).toBeCloseTo(2);
  });

  it("revelar: el de mayor alcance de cada clase; y el rumbo", () => {
    const e = new EfectosActivos();
    e.poner("centinela", { tipo: "revelar", que: "seres", radioM: 80, segundos: 10 });
    e.poner("rastro", { tipo: "revelar", que: "animales", radioM: 300, segundos: 10 });
    e.poner("bigotes", { tipo: "revelar", que: "animales", radioM: 30, segundos: 10 });
    expect(e.revela.map((r) => `${r.que}:${r.radioM}`).sort()).toEqual(["animales:300", "seres:80"]);
    expect(e.rumbo).toBe(false);
    e.poner("rumbo", { tipo: "rumbo", segundos: 5 });
    expect(e.rumbo).toBe(true);
    expect(duracionDe({ tipo: "talla" })).toBe(0);
  });

  it("seis manos (D39): sus brazos de luz duran y dicen hasta dónde y cuánto más deprisa trepa", () => {
    const e = new EfectosActivos();
    expect(e.manos).toBeUndefined();
    e.poner("seis-manos", { tipo: "manos", brazos: 4, trepaM: 5.2, trepaX: 2, segundos: 30 });
    expect(e.manos).toMatchObject({ brazos: 4, trepaM: 5.2, trepaX: 2, queda: 30 });
    e.tick(29);
    expect(e.manos?.queda).toBeCloseTo(1);
    e.tick(1.5);
    expect(e.manos).toBeUndefined();
  });

  it("revelados: los de su clase dentro del radio, del más cercano al más lejano", () => {
    const S: Ser[] = [
      { x: 50, y: 0, z: 0, nombre: "oso", clase: "animal" },
      { x: 10, y: 0, z: 0, nombre: "Ana", clase: "persona" },
      { x: 0, y: 0, z: 20, nombre: "avispón", clase: "persona" },
      { x: 500, y: 0, z: 0, nombre: "ballena", clase: "animal" },
    ];
    const o = { x: 0, y: 0, z: 0 };
    expect(revelados(S, o, "personas", 100).map((s) => s.nombre)).toEqual(["Ana", "avispón"]);
    expect(revelados(S, o, "animales", 100).map((s) => s.nombre)).toEqual(["oso"]);
    expect(revelados(S, o, "seres", 1000).map((s) => [s.nombre, s.d])).toEqual([["Ana", 10], ["avispón", 20], ["oso", 50], ["ballena", 500]]);
  });

  it("el aire a cada altura (real: atmósfera estándar de 1976)", () => {
    expect(aireA(0).kPa).toBeCloseTo(101.325, 2);
    expect(aireA(1000).kPa).toBeCloseTo(89.87, 1);
    expect(aireA(5000).kPa).toBeCloseTo(54.0, 0);
    expect(aireA(8848).oxigenoComoMar).toBeGreaterThan(6.5);
    expect(aireA(8848).oxigenoComoMar).toBeLessThan(7.2);
  });
});
