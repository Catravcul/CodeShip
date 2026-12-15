import { describe, expect, it } from "vitest";
import { JUNTO_MAXIMO, MARGEN_APRENDIZ, enEstela, enTiempoLibre, franjaLibre, revisaAprendiz, revisaGuardia, type Guardia } from "./guardia";

/** A guard going round a circle of radius 1000 in 100 s, a ball of 50 m; a post at the middle, a rock on its way. */
const ronda = (roca: boolean): Guardia => ({
  protector: "protector:prueba",
  donde: "el poste",
  cicloS: 100,
  cuerpo: (t) => [{ x: 1000 * Math.cos((2 * Math.PI * t) / 100), y: 0, z: 1000 * Math.sin((2 * Math.PI * t) / 100), r: 50 }],
  guarda: [{ id: "poste", c: { x: 0, y: 0, z: 0 }, r: 10 }],
  cerca: 1000,
  choca: (b) => (roca && Math.hypot(b.x + 1000, b.z) < 80 + b.r ? "roca" : undefined),
});

describe("D166: la revisión de una guardia", () => {
  it("cuánto recorre, lo cerca que pasa de lo que guarda y lo que atraviesa", () => {
    const r = revisaGuardia(ronda(false));
    expect(r.recorre).toBeCloseTo(2000, -1);
    expect(r.cercania.map((q) => q.id)).toEqual(["poste"]);
    expect(r.cercania[0]!.d).toBeCloseTo(1000 - 50 - 10, 6);
    expect(r.choques).toEqual([]);
    const c = revisaGuardia(ronda(true));
    expect(c.choques.length).toBeGreaterThan(0);
    expect(c.choques[0]!.que).toBe("roca");
  });
});

describe("D172: el emblema, aprendiz de su protector", () => {
  const dia = [
    { desde: 0, que: "dormir" },
    { desde: 8, que: "area" },
    { desde: 20, que: "libre" },
    { desde: 21.5, que: "dormir" },
  ] as const;
  it("su tiempo libre sale de su jornada; fuera de él, la jornada", () => {
    const f = franjaLibre(dia, "libre");
    expect(f).toEqual({ desde: 20, hasta: 21.5 });
    expect(enTiempoLibre(20.5, f)).toBe(true);
    expect(enTiempoLibre(19.9, f)).toBe(false);
    expect(enTiempoLibre(21.5, f)).toBe(false);
    // A stretch that wraps past midnight.
    expect(enTiempoLibre(1, { desde: 23, hasta: 2 })).toBe(true);
    expect(() => franjaLibre(dia, "nada")).toThrow();
  });
  it("en la estela de su protector: detrás, cerca, sin tocarlo, moviéndose; si algo se cruza, lo dice", () => {
    const g = { ...ronda(false), linea: (t: number) => ronda(false).cuerpo(t)[0]! };
    const a = enEstela(g, 40, 20);
    const r = revisaAprendiz(g, { emblema: "emblema:prueba", protector: g.protector, largo: 40, cuerpo: a.cuerpo });
    expect(r.recorre).toBeGreaterThan(1500);
    expect(r.cerca).toBeGreaterThanOrEqual(MARGEN_APRENDIZ - 1);
    expect(r.lejos).toBeLessThan(JUNTO_MAXIMO);
    expect(r.choques).toEqual([]);
    // Its distance behind along the trail: the protector's half (50) + the margin + its own half length.
    expect(a.detras).toBeGreaterThanOrEqual(50 + MARGEN_APRENDIZ + 20 - 1);
    const roca = { ...g, choca: ronda(true).choca };
    expect(revisaAprendiz(roca, { emblema: "emblema:prueba", protector: g.protector, largo: 40, cuerpo: a.cuerpo }).choques.length).toBeGreaterThan(0);
  });
});
