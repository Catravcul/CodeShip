import { describe, expect, it } from "vitest";
import { arbolDeFormacion, estadoDe, hijos, rama, simbolos, tablaDeFormacion, type NodoBase } from "./formacion";

const N = (id: string, familia: string, padre?: string): NodoBase => ({ id, nombre: id, corto: id, familia, que: "", clave: id, ...(padre ? { padre } : {}) });
const BASE = [N("impulso", "cuerpo"), N("volar", "estado", "impulso"), N("talla", "estado"), N("forma", "estado", "talla"), N("aire", "mundo", "volar"), N("seis", "cuerpo", "impulso")];

describe("T78 (D102): la formación, los hechizos como árbol (unos dependen de otros)", () => {
  it("el nivel de cada uno sale de su rama: las raíces, 1; cada paso, uno más", () => {
    const a = arbolDeFormacion(BASE);
    const nivel = Object.fromEntries(a.map((n) => [n.id, n.nivel]));
    expect(nivel).toEqual({ impulso: 1, volar: 2, talla: 1, forma: 2, aire: 3, seis: 2 });
    expect(rama("aire", a).map((n) => n.id)).toEqual(["impulso", "volar", "aire"]);
    expect(hijos("impulso", a).map((n) => n.id)).toEqual(["volar", "seis"]);
  });

  it("un requisito que no existe, un ciclo o un id repetido rompen el árbol (la prueba de los datos lo ve)", () => {
    expect(() => arbolDeFormacion([N("a", "x", "nadie")])).toThrow(/no existe/);
    expect(() => arbolDeFormacion([N("a", "x", "b"), N("b", "x", "a")])).toThrow(/ciclo/);
    expect(() => arbolDeFormacion([N("a", "x"), N("a", "x")])).toThrow(/repetidos/);
  });

  it("dónde está ella: lo tiene; al alcance si tiene su requisito (o es raíz); si no, lejos", () => {
    const a = arbolDeFormacion(BASE);
    const sabe = new Set(["impulso"]);
    const e = (id: string) => estadoDe(a.find((n) => n.id === id)!, a, (k) => sabe.has(k));
    expect(e("impulso")).toBe("tienes");
    expect(e("volar")).toBe("al-alcance");
    expect(e("talla")).toBe("al-alcance");
    expect(e("aire")).toBe("lejos");
  });

  it("símbolos de dos letras como los de la tabla periódica, sin repetir", () => {
    expect(simbolos(["Talla", "Tierra", "Volar", "Vuelo", "Ánsar"])).toEqual(["Ta", "Ti", "Vo", "Vu", "An"]);
    expect(simbolos(["Eco", "Eco", "Eco"])).toEqual(["Ec", "Eo", "Ea"]);
  });

  it("la tabla: columnas por familia (en su orden), filas por nivel, un hijo bajo su padre si cabe, nunca dos en una casilla", () => {
    const a = arbolDeFormacion(BASE);
    const t = tablaDeFormacion(a, ["estado", "mundo", "cuerpo"]);
    const en = Object.fromEntries(t.casillas.map((c) => [c.id, [c.col, c.fila]]));
    expect(t.bloques.map((b) => b.familia)).toEqual(["estado", "mundo", "cuerpo"]);
    // Estado: talla (raíz) y, en el nivel 2, volar y forma.
    expect(en.talla).toEqual([0, 0]);
    expect(en.forma![1]).toBe(1);
    expect(en.volar![1]).toBe(1);
    expect(en.aire).toEqual([t.bloques[1]!.col, 2]);
    expect(en.impulso).toEqual([t.bloques[2]!.col, 0]);
    expect(en.seis).toEqual([t.bloques[2]!.col, 1]);
    const claves = t.casillas.map((c) => `${c.col},${c.fila}`);
    expect(new Set(claves).size).toBe(claves.length);
    expect(t.filas).toBe(3);
    expect(t.cols).toBe(t.bloques.reduce((s, b) => s + b.ancho, 0));
  });
});
