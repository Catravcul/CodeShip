import { describe, expect, it } from "vitest";
import { aire, caer, caidaEntera, gravedad, velocidadTerminal } from "./caida-libre";

describe("caída libre desde el reino (D112, T88)", () => {
  it("la atmósfera estándar de 1976: densidad al nivel del mar, a 11 km geométricos y a 40 km (tabla del estándar)", () => {
    expect(aire(0).rho).toBeCloseTo(1.225, 3);
    expect(aire(11000).rho).toBeCloseTo(0.3648, 3);
    expect(aire(40000).rho).toBeGreaterThan(0.0037);
    expect(aire(40000).rho).toBeLessThan(0.0042);
    expect(aire(0).sonido).toBeCloseTo(340.3, 0);
  });
  it("la gravedad baja con la altura (a 40 km, ~1,2 % menos)", () => {
    expect(gravedad(0)).toBeCloseTo(9.80665, 5);
    expect(gravedad(40000) / gravedad(0)).toBeCloseTo(0.9875, 3);
  });
  it("su velocidad terminal al nivel del mar, la de un paracaidista boca abajo (~55 m/s)", () => {
    expect(velocidadTerminal(0)).toBeGreaterThan(50);
    expect(velocidadTerminal(0)).toBeLessThan(60);
  });
  it("de 40 km a la cima del mar de nubes (12 km) tarda unos 2 minutos y pasa la barrera del sonido, como Baumgartner (Mach 1,25)", () => {
    const c = caidaEntera(40000, 12000);
    expect(c.segundos).toBeGreaterThan(100);
    expect(c.segundos).toBeLessThan(170);
    expect(c.machMax).toBeGreaterThan(1);
    expect(c.machMax).toBeLessThan(1.5);
    // Low down the air brakes her: she reaches the clouds far slower than her top speed.
    expect(c.vFinal).toBeLessThan(c.vMax * 0.6);
  });
  it("caer es determinista y no depende del tamaño del paso", () => {
    const a = caer({ h: 40000, v: 0, t: 0 }, 10);
    let b = { h: 40000, v: 0, t: 0 };
    for (let i = 0; i < 100; i++) b = caer(b, 0.1);
    expect(a.h).toBeCloseTo(b.h, 0);
    expect(a.t).toBeCloseTo(10, 6);
  });
});
