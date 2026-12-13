import { describe, expect, it } from "vitest";
import { aerialOpens, checkAerialState, INSECTOS_A_SUPERAR } from "./aerial-state";

describe("the aerial sanctuary's saved state (level 3)", () => {
  const ok = { boardDays: 0.4, at: { x: 200, y: 0, z: -95, island: "entrenamiento" }, yaw: 1, k: 1.5, settings: { ajustes: "{}" } };

  it("resumes with where she is; the rest is optional", () => {
    expect(checkAerialState(ok)).toBeUndefined();
    expect(checkAerialState({ boardDays: 0, at: { x: 0, y: 0, z: 0, island: "lanzadera" } })).toBeUndefined();
  });

  it("says why a broken one cannot be resumed", () => {
    expect(checkAerialState(null)).toBe("sin estado");
    expect(checkAerialState({ ...ok, boardDays: -1 })).toBe("sin día");
    expect(checkAerialState({ ...ok, at: { x: 0, y: 0, z: 0, island: "luna" } })).toBe("sin el sitio de Doménica");
    expect(checkAerialState({ ...ok, at: { x: Number.NaN, y: 0, z: 0, island: "muelle" } })).toBe("sin el sitio de Doménica");
    expect(checkAerialState({ ...ok, settings: 3 })).toBe("ajustes ilegibles");
    expect(checkAerialState({ ...ok, posts: [1, 2] })).toBeUndefined();
    expect(checkAerialState({ ...ok, posts: [0] })).toBe("puestos ilegibles");
    expect(checkAerialState({ ...ok, posts: "1" })).toBe("puestos ilegibles");
    expect(checkAerialState({ ...ok, member: { satiety: 0.4, loneliness: 0.2, fitness: 0.6 } })).toBeUndefined();
    expect(checkAerialState({ ...ok, member: "x" })).toBe("necesidades ilegibles");
    // D110 (T88): the zone of the 3 (the kingdom or the island); an old game without it is read by her place.
    expect(checkAerialState({ ...ok, zona: "reino" })).toBeUndefined();
    expect(checkAerialState({ ...ok, zona: "isla" })).toBeUndefined();
    expect(checkAerialState({ ...ok, zona: "luna" })).toBe("zona ilegible");
    // The bee's cell and the giant bees born of it (as sanctuary 1's octopuses).
    expect(checkAerialState({ ...ok, abejaK: 0.4, abejas: [{ n: 1, nacido: 2.5, lecciones: ["abe-balbuceo"] }] })).toBeUndefined();
    // D34 (T44): sin lecciones; una partida de antes, con ellas, se sigue leyendo.
    expect(checkAerialState({ ...ok, abejaK: 0.4, abejas: [{ n: 1, nacido: 2.5 }] })).toBeUndefined();
    expect(checkAerialState({ ...ok, abejas: [{ n: 1, nacido: 2.5, lecciones: [3] }] })).toBe("abejas ilegibles");
    expect(checkAerialState({ ...ok, abejaK: "x" })).toBe("celda de la abeja ilegible");
    expect(checkAerialState({ ...ok, abejas: [{ n: 1, lecciones: [] }] })).toBe("abejas ilegibles");
  });
});

describe("los insectos superados y el santuario 4 (T21)", () => {
  const ok = { boardDays: 1, at: { x: 0, y: 0, z: 0, island: "entrenamiento" } };
  const ids = Array.from({ length: INSECTOS_A_SUPERAR }, (_, i) => `insecto-${i}`);
  it("se guardan los insectos superados; una partida antigua sin ellos sigue valiendo", () => {
    expect(checkAerialState({ ...ok, insectos: ["avispon"] })).toBeUndefined();
    expect(checkAerialState(ok)).toBeUndefined();
    expect(checkAerialState({ ...ok, insectos: [3] })).toBe("insectos superados ilegibles");
    expect(checkAerialState({ ...ok, insectos: "avispon" })).toBe("insectos superados ilegibles");
  });
  it("superados los 17 (sin contar repetidos), la partida abre el santuario 4; antes, nada", () => {
    expect(aerialOpens(ok)).toEqual([]);
    expect(aerialOpens({ ...ok, insectos: ids.slice(1) })).toEqual([]);
    expect(aerialOpens({ ...ok, insectos: [...ids.slice(1), ids[1]] })).toEqual([]);
    expect(aerialOpens({ ...ok, insectos: ids })).toEqual([4]);
    expect(aerialOpens(null)).toEqual([]);
  });
});

describe("el grimorio (T23)", () => {
  const ok = { boardDays: 1, at: { x: 0, y: 0, z: 0, island: "entrenamiento" } };
  it("se guarda lo aprendido; una partida antigua sin grimorio sigue valiendo, uno ilegible no", () => {
    expect(checkAerialState({ ...ok, grimorio: { conocidos: ["talla", "centinela"], energia: 0.5 } })).toBeUndefined();
    expect(checkAerialState(ok)).toBeUndefined();
    expect(checkAerialState({ ...ok, grimorio: "talla" })).toBe("grimorio ilegible");
    expect(checkAerialState({ ...ok, grimorio: { conocidos: "talla" } })).toBe("grimorio ilegible");
  });
});
