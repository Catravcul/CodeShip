import { describe, expect, it } from "vitest";
import { PERSONAJES_MAX, conPersonaje, idLibre, leePersonajes, recetaPropia, type PersonajeGuardado } from "./guardados";
import { NOMBRE_MAX, alAzar, azar } from "./receta";

const uno = (id: string, nombre = "Ana"): PersonajeGuardado => ({ id, nombre, receta: alAzar(azar(1)) });

describe("los personajes guardados", () => {
  it("se leen como se guardaron, con su cara", () => {
    const l = [{ ...uno("p1"), cara: "data:image/webp;base64,AAAA" }, uno("p2", "Leo")];
    expect(leePersonajes(JSON.stringify(l))).toEqual(l);
  });
  it("lo roto se deja fuera sin perder el resto", () => {
    expect(leePersonajes(null)).toEqual([]);
    expect(leePersonajes("{")).toEqual([]);
    expect(leePersonajes('{"id":"p1"}')).toEqual([]);
    const l = leePersonajes(JSON.stringify([null, { id: 3 }, { id: 'x" onerror="' }, { ...uno("p1"), cara: "https://otro.sitio/x.png" }, uno("p1", "Repe")]));
    expect(l).toEqual([uno("p1")]);
  });
  it("guardar cambia al que estaba o añade al nuevo, hasta el tope", () => {
    let l: readonly PersonajeGuardado[] = [];
    for (let i = 0; i < PERSONAJES_MAX; i++) l = conPersonaje(l, uno(idLibre(l)));
    expect(new Set(l.map((p) => p.id)).size).toBe(PERSONAJES_MAX);
    expect(conPersonaje(l, uno(idLibre(l)))).toBe(l);
    expect(conPersonaje(l, uno("p2", "Otra"))[1]!.nombre).toBe("Otra");
  });
  it("el nombre: nunca vacío ni más largo de lo que cabe", () => {
    expect(conPersonaje([], uno("p1", "   "))[0]!.nombre).toBe("Sin nombre");
    expect(conPersonaje([], uno("p1", "a".repeat(50)))[0]!.nombre).toHaveLength(NOMBRE_MAX);
  });
  it("«propio:<id>» encuentra su receta, y nada más", () => {
    const l = [uno("p1")];
    expect(recetaPropia(l, "propio:p1")).toEqual(l[0]!.receta);
    expect(recetaPropia(l, "propio:p2")).toBeUndefined();
    expect(recetaPropia(l, "p1")).toBeUndefined();
  });
});
