import { describe, expect, it } from "vitest";
import { crearOfan, CAPAS_OJO } from "./ofan";
import { absorcionMedia, motor, STEFAN_BOLTZMANN } from "./motor";

describe("el motor del ofan (D167): absorbe luz, calor y presión del Sol y con eso recrea su entorno", () => {
  const f = crearOfan("x", 1);
  it("la fotosfera radia σT⁴ (real): ~6,3 × 10⁷ W/m² a 5 772 K", () => {
    expect(STEFAN_BOLTZMANN * 5772 ** 4).toBeGreaterThan(6.2e7);
    expect(STEFAN_BOLTZMANN * 5772 ** 4).toBeLessThan(6.4e7);
  });
  it("el núcleo negro pesa más que la capa blanca en lo que absorbe el ojo", () => {
    const a = absorcionMedia(CAPAS_OJO);
    expect(a).toBeGreaterThan(0.16);
    expect(a).toBeLessThan(1);
  });
  it("en la fotosfera ve en todas direcciones a la vez y tiene todos sus hilos", () => {
    const m = motor(f, { temperaturaK: 5772 });
    expect(m.vision).toBe(1);
    expect(m.hilos).toBe(f.anillos.length + 1);
  });
  it("en la umbra de una mancha (~3 700 K) absorbe menos y ve solo una parte; con presión, más", () => {
    const umbra = motor(f, { temperaturaK: 3700 });
    expect(umbra.vision).toBeLessThan(1);
    expect(umbra.potenciaW).toBeLessThan(motor(f, { temperaturaK: 5772 }).potenciaW);
    expect(motor(f, { temperaturaK: 3700, presionBar: 50 }).potenciaW).toBeGreaterThan(umbra.potenciaW);
  });
});
