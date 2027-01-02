import { describe, expect, it } from "vitest";
import { PUESTOS_DEL_PERMISO, faltanParaElPermiso, permisoEnPartidas, tienePermiso } from "./permiso-cohete";
import { checkAerialState } from "./aerial-state";

describe("El permiso del cohete del santuario 3 (D119, T95)", () => {
  it("lo dan los diez puestos del cuartel del santuario 2", () => {
    expect(PUESTOS_DEL_PERMISO).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(faltanParaElPermiso(new Set([1, 2, 3]))).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(faltanParaElPermiso(new Set(PUESTOS_DEL_PERMISO))).toEqual([]);
  });

  it("se tiene si la partida lo guarda o si ya pasó los diez puestos", () => {
    expect(tienePermiso({ permisoCohete: true })).toBe(true);
    expect(tienePermiso({ posts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] })).toBe(true);
    expect(tienePermiso({ posts: [1, 2, 3] })).toBe(false);
    expect(tienePermiso(undefined)).toBe(false);
    expect(tienePermiso("roto")).toBe(false);
  });

  it("el 3 lo busca en las partidas del 2 (o en la suya)", () => {
    const s2 = { level: 2, state: { permisoCohete: true } };
    const s3 = { level: 3, state: { posts: [1] } };
    expect(permisoEnPartidas([s3, s2])).toBe(true);
    expect(permisoEnPartidas([s3])).toBe(false);
    // Una partida del 6 (tras el lanzamiento) no cuenta: allí ya no hace falta.
    expect(permisoEnPartidas([{ level: 6, state: { permisoCohete: true } }])).toBe(false);
  });

  it("la partida lo guarda y rechaza uno ilegible", () => {
    const base = { boardDays: 1, at: { x: 0, y: 0, z: 0, island: "entrenamiento" } };
    expect(checkAerialState({ ...base, permisoCohete: true })).toBeUndefined();
    expect(checkAerialState({ ...base, permisoCohete: "sí" })).toBe("permiso ilegible");
  });
});
