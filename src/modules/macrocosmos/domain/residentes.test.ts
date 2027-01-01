import { describe, expect, it } from "vitest";
import { HUMANOS_HEROE } from "../data/heroes";
import { NOMBRES } from "../data/nombres";
import { claseDe, esResidente, Partida } from "./partida";
import { Censo } from "./residentes";

const guerra = (n: number, suerte = 1) =>
  new Partida({ bandos: Array.from({ length: n }, (_, i) => ({ nombre: "", santuario: i % 2 ? "polo-dragon" : "sabana", ia: true, heroe: HUMANOS_HEROE[i]!.id })), conJefes: true, suerte });
const llano = (n: string) => n.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

describe("los nombres (Berón 2027-01-01)", () => {
  const todos = NOMBRES.flatMap((p) => [...p.mujer, ...p.hombre]);
  it("ninguno sale dos veces ni es de un personaje; cada país da al menos uno", () => {
    const vistos = [...todos, ...HUMANOS_HEROE.map((h) => h.nombre), "Nevaeh", "Leo"].map(llano);
    expect(vistos.filter((n, i) => vistos.indexOf(n) !== i)).toEqual([]);
    expect(NOMBRES.filter((p) => !p.mujer.length && !p.hombre.length)).toEqual([]);
    expect(new Set(NOMBRES.map((p) => p.pais)).size).toBe(NOMBRES.length);
  });
  it("hay para toda una partida de 8: 800 de tope y quienes trabajan dentro, que no cuentan en él", () => {
    for (const base of ["mujer", "hombre"] as const) expect(NOMBRES.flatMap((p) => p[base]).length).toBeGreaterThan(550);
  });
});

describe("quiénes son los residentes (Berón 2027-01-01)", () => {
  it("primero los personajes que nadie juega, una vez cada uno; luego, gente con nombre propio, uno de cada país por vuelta", () => {
    const c = new Censo(3, ["lale"]);
    const nacen = Array.from({ length: 1000 }, (_, i) => c.nace(i % 2 ? "hombre" : "mujer"));
    const n = HUMANOS_HEROE.length - 1;
    expect(nacen.slice(0, n).map((x) => x.persona).sort()).toEqual(HUMANOS_HEROE.map((h) => h.id).filter((id) => id !== "lale").sort());
    expect(nacen.slice(n).every((x) => !x.persona)).toBe(true);
    expect(new Set(nacen.map((x) => x.nombre)).size).toBe(1000);
    const pais = (x: string) => NOMBRES.findIndex((p) => p.mujer.includes(x));
    const primeras = nacen.slice(n).map((x) => pais(x.nombre)).filter((i) => i >= 0).slice(0, 100);
    expect(new Set(primeras).size).toBe(100);
  });
  it("si se acabaran, se repiten con su número: nunca dos iguales", () => {
    const c = new Censo(1, []);
    const nacen = Array.from({ length: 3000 }, () => c.nace("mujer").nombre);
    expect(new Set(nacen).size).toBe(3000);
  });
  it("con otra suerte salen otros, y con la misma, los mismos", () => {
    const quienes = (s: number) => guerra(2, s).unidades.map((u) => u.nombre);
    expect(quienes(4)).toEqual(quienes(4));
    expect(quienes(4)).not.toEqual(quienes(5));
  });
  it("se reparten entre los santuarios; los héroes no salen de residentes, y nadie más que un residente lleva nombre", () => {
    const p = guerra(8);
    const res = p.unidades.filter(esResidente);
    const personas = res.flatMap((u) => u.persona ?? []);
    expect(new Set(personas).size).toBe(HUMANOS_HEROE.length - 8);
    for (const b of p.bandos) expect(Math.abs(res.filter((u) => u.bando === b.id && u.persona).length - personas.length / 8)).toBeLessThan(1);
    expect(personas.filter((id) => p.unidades.some((u) => u.heroe?.id === id))).toEqual([]);
    expect(p.unidades.filter((u) => !!u.nombre !== (claseDe(u) === 1 && !u.heroe))).toEqual([]);
    expect(new Set(res.map((u) => u.nombre)).size).toBe(res.length);
  });
  it("quien llega después también es alguien, y nadie repetido", () => {
    const p = guerra(2);
    const b = p.bandos[0]!;
    Object.assign(b.recursos, { biomasa: 9e4, materiaTecnica: 9e4, energia: 9e4, alimentos: 9e4 });
    for (let i = 0; i < 3; i++) p.reclutar(b, 1);
    const antes = p.unidades.length;
    p.avanza(40);
    const res = p.unidades.filter(esResidente);
    expect(p.unidades.length).toBeGreaterThan(antes);
    expect(res.every((u) => u.nombre)).toBe(true);
    expect(new Set(res.map((u) => u.nombre)).size).toBe(res.length);
  });
});
