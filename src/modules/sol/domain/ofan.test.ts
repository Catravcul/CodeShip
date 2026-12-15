import { describe, expect, it } from "vitest";
import { CAPAS_OJO, crearOfan, faltasOfan, ojosDe, ojosDelAnillo, radioOjoAnillo } from "./ofan";

describe("el ofan (D167): ojo central sin párpado, anillos entrelazados con ojos por las dos caras, sin alas", () => {
  it("un ofan por defecto cumple su diseño", () => {
    const f = crearOfan("x", 0xffaa00);
    expect(faltasOfan(f)).toEqual([]);
    expect(f.alas).toBe(0);
    expect(f.ojoCentral.parpado).toBe(false);
    expect(f.anillos.length).toBe(3);
  });

  it("con 2, 3 y 4 anillos y varias tallas y semillas, siempre cumple", () => {
    for (const anillos of [2, 3, 4]) for (const talla of [1.5, 3, 6]) for (const semilla of [0, 0.3, 0.77]) expect(faltasOfan(crearOfan("x", 1, { anillos, talla, semilla })), `${anillos}/${talla}/${semilla}`).toEqual([]);
  });

  it("los ojos de cada anillo miran la mitad hacia el ojo central y la mitad hacia fuera, y salen de su cara", () => {
    const f = crearOfan("x", 1);
    for (const a of f.anillos) {
      const ojos = ojosDelAnillo(a);
      expect(ojos.length).toBe(a.ojosPorCara * 2);
      for (const o of ojos) {
        const r = Math.hypot(o.centro.x, o.centro.y, o.centro.z);
        // «mira» towards the centre (dentro) or away from it (fuera).
        const radial = (o.centro.x * o.mira!.x + o.centro.y * o.mira!.y + o.centro.z * o.mira!.z) / r;
        if (o.cara === "dentro") {
          expect(radial).toBeCloseTo(-1, 5);
          expect(r).toBeLessThan(a.radio);
        } else {
          expect(radial).toBeCloseTo(1, 5);
          expect(r).toBeGreaterThan(a.radio);
        }
        expect(o.radio).toBeCloseTo(radioOjoAnillo(a));
      }
    }
  });

  it("cada ojo es una esfera entera en capas: núcleo negro que lo absorbe todo, iris y capa blanca; sin párpado ni nervios", () => {
    expect(CAPAS_OJO.map((c) => c.id)).toEqual(["nucleo", "iris", "blanca"]);
    expect(CAPAS_OJO[0]!.absorbe).toBe(1);
    for (const o of ojosDe(crearOfan("x", 1))) {
      expect(o.parpado).toBe(false);
      expect(o.nervios).toBe(0);
    }
  });

  it("las faltas se detectan: alas, párpado, anillos paralelos o que chocan, anillos quietos", () => {
    const f = crearOfan("x", 1);
    expect(faltasOfan({ ...f, alas: 2 as 0 })).toContain("tiene alas");
    expect(faltasOfan({ ...f, ojoCentral: { radio: f.ojoCentral.radio, parpado: true as false } })).toContain("el ojo central tiene párpado");
    const a0 = f.anillos[0]!;
    expect(faltasOfan({ ...f, anillos: [a0, { ...a0, radio: a0.radio * 0.99 }] }).join()).toMatch(/paralelos|chocan/);
    expect(faltasOfan({ ...f, anillos: f.anillos.map((a) => ({ ...a, giro: 0 })) }).join()).toMatch(/no gira/);
    expect(faltasOfan({ ...f, anillos: [a0] }).join()).toMatch(/ruedas dentro de ruedas/);
  });
});
