import { describe, expect, it } from "vitest";
import { aire } from "./caida-libre";
import { DESPEGUE_ANIM, capturaEn, despegueEn, frenadoEnElReino, paracaidasEnElReino, propulsanteDeFrenado, viaDelPedido } from "./recepcion";
import { safetyDistanceM } from "./safety";

describe("la recepción del 6 en el reino (D140, T107): qué llega a 40 km y cómo", () => {
  it("a 40 km el aire es más fino que en la superficie de Marte (~0,016 kg/m³, NASA)", () => {
    const rho = aire(40000).rho;
    expect(rho).toBeGreaterThan(0.003);
    expect(rho).toBeLessThan(0.0045);
    expect(rho).toBeLessThan(0.016 / 3);
  });
  it("un paracaídas de Dragon (24 km/h al llegar al mar) bajaría a más de 100 m/s en el reino: no sirve para aterrizar allí", () => {
    const v = paracaidasEnElReino(24 / 3.6, 40000);
    expect(v).toBeGreaterThan(100);
    expect(v).toBeLessThan(130);
  });
  it("una Starship que cae de panza llega al reino a más de 1 km/s: hay que frenarla con sus motores y cazarla con la torre", () => {
    const f = frenadoEnElReino({ masaKg: 135000, cdA: 450 }, 350, 40000);
    expect(f.vTerminal).toBeGreaterThan(900);
    expect(f.vTerminal).toBeLessThan(1500);
    expect(f.deltaV).toBeGreaterThan(f.vTerminal);
    // The burn needs tens of tonnes of propellant (Tsiolkovsky), far more than a landing at sea level.
    expect(f.propulsanteKg).toBeGreaterThan(40000);
    expect(f.propulsanteKg).toBeLessThan(120000);
    expect(f.propulsanteMarKg).toBeLessThan(f.propulsanteKg / 5);
  });
  it("Tsiolkovsky: frenar 0 m/s no gasta nada; frenar g0·Isp gasta (e − 1) veces la masa", () => {
    expect(propulsanteDeFrenado(1000, 0, 350)).toBe(0);
    expect(propulsanteDeFrenado(1000, 9.80665 * 350, 350)).toBeCloseTo(1000 * (Math.E - 1), 3);
  });
  it("cada pedido del 6 sale de su plataforma del reino: Falcon a la 39A, Starship a la torre; lo que vuelve con paracaídas cae al mar de la isla", () => {
    expect(viaDelPedido("falcon-9", "cygnus").plataforma).toBe("39A");
    expect(viaDelPedido("falcon-heavy", "dragon").plataforma).toBe("39A");
    expect(viaDelPedido("starship", "libre").plataforma).toBe("torre");
    expect(viaDelPedido("falcon-9", "cygnus").vuelta).toMatch(/se quema/);
    expect(viaDelPedido("falcon-9", "dragon").vuelta).toMatch(/mar de la isla/);
    expect(viaDelPedido("starship", "libre").vuelta).toMatch(/torre/);
  });
  it("lanzar una Starship llena pide más de 2 km de distancia (la regla de Cold Sanctuary): el reino entero se vacía", () => {
    expect(safetyDistanceM(4900000)).toBeGreaterThan(2000);
  });
});

describe("la captura y el despegue, como se ven (T121, D158)", () => {
  it("la captura: cae de panza, gira encendiendo, baja cada vez más despacio, los brazos se cierran y se apagan los motores", () => {
    expect(capturaEn(0)).toMatchObject({ tumbada: 1, motores: false, brazos: 0 });
    expect(capturaEn(5).motores).toBe(true);
    let antes = Infinity;
    for (let t = 0; t < 17; t += 0.5) {
      const c = capturaEn(t);
      expect(c.alto).toBeLessThanOrEqual(antes);
      expect(c.brazos).toBe(0);
      antes = c.alto;
    }
    expect(capturaEn(16.9).alto).toBeLessThan(1);
    expect(capturaEn(16.9).tumbada).toBe(0);
    const fin = capturaEn(30);
    expect(fin).toEqual({ alto: 0, tumbada: 0, motores: false, brazos: 1, fin: true });
  });

  it("el despegue sube con ~0,5 g hasta perderse de vista", () => {
    expect(despegueEn(0)).toEqual({ alto: 0, motores: true, fin: false });
    expect(despegueEn(10).alto).toBeCloseTo(0.5 * 0.5 * 9.80665 * 100, 3);
    expect(despegueEn(DESPEGUE_ANIM.duraS).fin).toBe(true);
    expect(despegueEn(DESPEGUE_ANIM.duraS).alto).toBeGreaterThan(1000);
  });
});
