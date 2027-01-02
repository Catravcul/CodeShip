import { describe, expect, it, vi } from "vitest";
vi.mock("./portada.css", () => ({}));
vi.mock("./marco.css", () => ({}));
import { cuentaMapa, cuentaPlazas, faltaSala, grupoMenor, ordenSala, primerasLetras, repartoGrupos } from "./guerras";

describe("Guerras: cuándo se puede crear la sala", () => {
  const b = (tipo: "humano" | "ia", escenario = "sabana") => ({ nombre: "x", tipo, escenario });
  it("una persona contra la IA, con santuarios que ya tienen su versión de guerra", () => {
    expect(faltaSala([b("humano"), b("ia", "polo-dragon")])).toBeUndefined();
    expect(faltaSala([b("humano"), b("ia", "selva")])).toMatch(/versión de guerra/);
    expect(faltaSala([b("humano"), b("humano")])).toMatch(/un humano/);
    expect(faltaSala([b("ia"), b("ia")])).toMatch(/«Humano»/);
  });
  it("al elegir el mapa se dice qué colosal toca, y en el subterráneo son dos", () => {
    expect(cuentaMapa("fondo")).toContain("Comandante del Fuego Abisal");
    expect(cuentaMapa("oasis")).toMatch(/Comandante del Agua del oasis y el Comandante del Fuego/);
  });
  it("el mapa puede ser para más de los que juegan, y se dice cuánto toca a cada uno (Berón 2027-01-01)", () => {
    expect(cuentaPlazas(8, 2)).toMatch(/hasta 400 de población: las 800 del mapa, repartidas entre 2\. Quedan 6 tierras libres/);
    expect(cuentaPlazas(3, 2)).toMatch(/hasta 150 .* Queda una tierra libre/);
    expect(cuentaPlazas(8, 8)).toMatch(/hasta 100 .* entre 8\.$/);
  });
  it("por grupos hacen falta al menos dos (Berón 2026-12-31)", () => {
    const con = (...gs: string[]) => gs.map((grupo, i) => ({ ...b(i ? "ia" : "humano"), grupo }));
    expect(faltaSala(con("A", "A", "B"))).toBeUndefined();
    expect(faltaSala(con("A", "A", "A"))).toMatch(/mismo grupo/);
  });
  it("se reparten por mitades, y quien llega va al grupo más pequeño", () => {
    expect(repartoGrupos(5)).toEqual(["A", "A", "A", "B", "B"]);
    expect(grupoMenor(["A", "A", "B"])).toBe("B");
    expect(grupoMenor(["A", "B"])).toBe("A");
    // One gone: the letters move up, and nobody changes company.
    expect(primerasLetras(["A", "D", "D"])).toEqual(["A", "B", "B"]);
  });
  it("en el mapa, quien juega va primero y cada grupo junto", () => {
    const s = (["ia", "ia", "humano", "ia"] as const).map((tipo, i) => ({ id: i, tipo, grupo: "ABBA"[i]! }));
    expect(ordenSala(s, true).map((x) => x.id)).toEqual([2, 1, 0, 3]);
    expect(ordenSala(s, false).map((x) => x.id)).toEqual([2, 0, 1, 3]);
  });
});
