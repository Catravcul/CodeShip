import { describe, expect, it } from "vitest";
import { JUNTO_MAXIMO, alCostado, juntoMaximo, MARGEN_APRENDIZ, RECIBE_MAXIMO, enEstela, recibe, revisaAprendiz, revisaGuardia, type Guardia } from "./guardia";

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

describe("K2: el emblema, con su protector desde que nace", () => {
  it("su protector lo recibe al nacer: el momento de su ciclo en que pasa más cerca de su vientre, y a cuánto", () => {
    const g = ronda(false);
    // The womb at (1200, 0, 0): the guard's ball comes nearest at t = 0 (x = 1000), skin to skin 200 − 50.
    const r = recibe(g, { x: 1200, y: 0, z: 0 });
    expect(r.t).toBeCloseTo(0, 6);
    expect(r.d).toBeCloseTo(150, 6);
    // On the other side: at half its cycle.
    expect(recibe(g, { x: -1300, y: 0, z: 0 }).t).toBeCloseTo(50, 0);
    expect(RECIBE_MAXIMO).toBeLessThanOrEqual(JUNTO_MAXIMO);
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
  it("varios en fila (los cerdos del 1): cada uno, más atrás lo que se le pida, sin tocar al de delante", () => {
    const g = { ...ronda(false), linea: (t: number) => ronda(false).cuerpo(t)[0]! };
    const a = enEstela(g, 40, 20);
    const b = enEstela(g, 40, 20, undefined, undefined, 40 + MARGEN_APRENDIZ);
    expect(b.detras - a.detras).toBeCloseTo(40 + MARGEN_APRENDIZ, 6);
    for (let t = 0; t < 100; t += 5) {
      const A = a.cuerpo(t);
      for (const q of b.cuerpo(t)) for (const p of A) expect(Math.hypot(q.x - p.x, q.z - p.z) - q.r - p.r).toBeGreaterThan(MARGEN_APRENDIZ - 15);
    }
  });
});

describe("O16: a su costado, junto a la cabeza de su protector", () => {
  const cabeza = { x: 0, y: 100, z: 0, r: 50 };
  it("a su izquierda, a nivel, a su margen más su juego de la piel de la cabeza, mirando adonde va", () => {
    const B = alCostado(cabeza, { x: 0, y: 0, z: 10 }, 50, 20, 6, { lado: 1, mas: 0 }, 4);
    const m = B[1]!;
    expect(m.y).toBeCloseTo(100);
    expect(m.z).toBeCloseTo(0);
    expect(Math.abs(m.x)).toBeCloseTo(50 + MARGEN_APRENDIZ + 3 + 4);
    expect(B[0]!.z).toBeGreaterThan(B[2]!.z);
  });
  it("delante (0): su cola, a su margen de la cabeza; y lo aparta de un brazo que pasa", () => {
    const B = alCostado(cabeza, { x: 0, y: 0, z: 1 }, 50, 20, 6, { lado: 0, mas: 0 });
    expect(B[2]!.z - B[2]!.r).toBeCloseTo(50 + MARGEN_APRENDIZ);
    const brazo = { x: 0, y: 100, z: 100, r: 30 };
    const C = alCostado(cabeza, { x: 0, y: 0, z: 1 }, 50, 20, 6, { lado: 0, mas: 0 }, 0, 0, 3, undefined, [cabeza, brazo]);
    for (const b of C) expect(Math.hypot(b.x - brazo.x, b.y - brazo.y, b.z - brazo.z) - b.r - brazo.r).toBeGreaterThanOrEqual(MARGEN_APRENDIZ - 1e-6);
  });
  it("cerca: a lo más dos márgenes y talla y media de la piel", () => {
    expect(juntoMaximo(8)).toBe(2 * MARGEN_APRENDIZ + 12);
  });
});
