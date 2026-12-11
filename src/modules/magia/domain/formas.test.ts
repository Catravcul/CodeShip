import { describe, expect, it } from "vitest";
import { alElegirForma, formaPropia, formasPosibles, opcionesDeForma, type Forma } from "./formas";

const TODAS: readonly Forma[] = [
  { id: "humana", nombre: "Humana", clase: "humana" },
  { id: "abeja", nombre: "Abeja", clase: "insecto" },
  { id: "mantis", nombre: "Mantis", clase: "insecto" },
];

describe("T54 (D49): el cambio de forma, «un cambio a cualquier forma»; al pulsarlo, un selector con las formas posibles", () => {
  it("las posibles: su forma natural primero, luego la humana y las demás especies, sin repetir", () => {
    expect(formasPosibles("humana", TODAS).map((f) => f.id)).toEqual(["humana", "abeja", "mantis"]);
    expect(formasPosibles("mantis", TODAS).map((f) => f.id)).toEqual(["mantis", "humana", "abeja"]);
  });

  it("una forma natural que no está en la lista (otra especie) va primero igualmente, como insecto", () => {
    const fs = formasPosibles("hormiga", TODAS, "Hormiga");
    expect(fs[0]).toEqual({ id: "hormiga", nombre: "Hormiga", clase: "insecto" });
    expect(fs.length).toBe(4);
  });

  it("las opciones del selector dicen cuál es la natural y cuál la de ahora; sin hechizo activo, la de ahora es la natural", () => {
    const o = opcionesDeForma("humana", undefined, TODAS);
    expect(o[0]).toMatchObject({ id: "humana", natural: true, actual: true });
    expect(o.filter((x) => x.actual).length).toBe(1);
    const a = opcionesDeForma("humana", "abeja", TODAS);
    expect(a.find((x) => x.id === "abeja")).toMatchObject({ actual: true, natural: false });
    expect(a[0]).toMatchObject({ natural: true, actual: false });
    expect(a[0]!.etiqueta).toMatch(/vuelves a tu forma/i);
  });

  it("elegir: la natural cancela el hechizo (si estaba activo), la de ahora no hace nada, otra la toma", () => {
    expect(alElegirForma("humana", "abeja", "humana")).toBe("cancelar");
    expect(alElegirForma("humana", undefined, "humana")).toBe("nada");
    expect(alElegirForma("humana", "abeja", "abeja")).toBe("nada");
    expect(alElegirForma("humana", "abeja", "mantis")).toBe("tomar");
    expect(alElegirForma("abeja", undefined, "humana")).toBe("tomar");
  });

  it("T85 (D109): cada hechicera tiene su forma propia, siempre la misma, y no todas la misma", () => {
    const aladas = ["abeja", "libelula", "mariposa", "fragata", "piquero", "mosca"];
    expect(formaPropia("karen", aladas)).toBe(formaPropia("karen", aladas));
    expect(aladas).toContain(formaPropia("karen", aladas));
    const quienes = ["karen", "julian", "linduarda", "lizmibet", "adaguchi", "luciana", "andrea", "tote"];
    expect(new Set(quienes.map((q) => formaPropia(q, aladas))).size).toBeGreaterThanOrEqual(3);
    expect(formaPropia("karen", [])).toBeUndefined();
  });
});
