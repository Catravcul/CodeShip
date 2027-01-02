import { describe, expect, it } from "vitest";
import { PELIGROS_FUENTE, faltanParaNadar, peligrosDelAgua } from "./abismo";

describe("T105 (D137): los peligros del agua honda y los hechizos que los contrarrestan", () => {
  const fosa = { profM: 7434, aguaC: -0.05 };

  it("en la Factorian Deep (7 434 m, −0,05 °C): sin aire, ~744 bar, frío y oscuridad total", () => {
    const p = peligrosDelAgua(fosa);
    expect(p.map((x) => x.id)).toEqual(["agua", "presion", "frio", "oscuridad"]);
    expect(p.find((x) => x.id === "presion")!.valor).toBeCloseTo(744.4, 1);
    expect(p.find((x) => x.id === "frio")!.valor).toBe(-0.05);
    expect(p.find((x) => x.id === "presion")!.texto).toMatch(/744 bar/);
    expect(p.every((x) => x.real)).toBe(true);
  });

  it("respirar, la presión y el frío los contrarresta «Abismo»; la oscuridad, «Luz»", () => {
    const p = peligrosDelAgua(fosa);
    expect(p.filter((x) => x.hechizo === "abismo").map((x) => x.id)).toEqual(["agua", "presion", "frio"]);
    expect(p.filter((x) => x.hechizo === "luz").map((x) => x.id)).toEqual(["oscuridad"]);
  });

  it("en el agua somera y templada solo falta el aire: ni presión que mate, ni frío, ni oscuridad", () => {
    const p = peligrosDelAgua({ profM: 5, aguaC: 24 });
    expect(p.map((x) => x.id)).toEqual(["agua"]);
  });

  it("por debajo de ~1 000 m no llega la luz del sol; a 200 m, aún hay algo", () => {
    expect(peligrosDelAgua({ profM: 1200, aguaC: 4 }).some((x) => x.id === "oscuridad")).toBe(true);
    expect(peligrosDelAgua({ profM: 200, aguaC: 12 }).some((x) => x.id === "oscuridad")).toBe(false);
  });

  it("los hechizos que faltan para salir nadando, sin repetir, en el orden del peligro", () => {
    const p = peligrosDelAgua(fosa);
    expect(faltanParaNadar(p, () => false)).toEqual(["abismo", "luz"]);
    expect(faltanParaNadar(p, (id) => id === "abismo")).toEqual(["luz"]);
    expect(faltanParaNadar(p, () => true)).toEqual([]);
  });

  it("cada peligro lleva su fuente real", () => {
    expect(PELIGROS_FUENTE).toMatch(/Aphotic/);
    for (const x of peligrosDelAgua(fosa)) expect(x.fuente.length, x.id).toBeGreaterThan(10);
  });
});
