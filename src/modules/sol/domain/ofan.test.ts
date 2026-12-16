import { describe, expect, it } from "vitest";
import { CAPAS_OJO, ELEFANTE, crearOfan, ejesAnillo, faltasOfan, medidas, ojosDe, ojosDelAnillo, puntasEstrella, puntoAnillo } from "./ofan";

describe("el ofan, fase 1 (Berón 2026-12-16: como la imagen, alas de fuego, anillos quietos, tamaño de elefante)", () => {
  it("un ofan por defecto cumple su diseño, y a otras tallas de elefante también", () => {
    expect(faltasOfan(crearOfan("x", 0xffaa00))).toEqual([]);
    for (const talla of [1.6, 1.75, 1.9]) expect(faltasOfan(crearOfan("x", 1, { talla })), `${talla}`).toEqual([]);
  });

  it("cuatro anillos-órbita cuyas puntas forman una estrella de ocho puntas, dentro del aro", () => {
    const f = crearOfan("x", 1);
    expect(f.anillos).toHaveLength(4);
    const angs = puntasEstrella(f).map((p) => Math.round(((Math.atan2(p.y, p.x) * 180) / Math.PI + 360) % 360)).sort((a, b) => a - b);
    expect(angs).toEqual([0, 45, 90, 135, 180, 225, 270, 315]);
    for (const p of puntasEstrella(f)) expect(Math.hypot(p.x, p.y)).toBeLessThan(f.aro.radio - f.aro.ancho / 2);
  });

  it("los ojos de los anillos van en medio de la banda (en su línea media) y miran por delante y por detrás", () => {
    const f = crearOfan("x", 1);
    for (const a of f.anillos) {
      const { n } = ejesAnillo(a);
      for (const [k, o] of ojosDelAnillo(a).entries()) {
        const { p } = puntoAnillo(a, ((k + 0.5) / a.ojos) * Math.PI * 2);
        expect(Math.hypot(o.centro.x - p.x, o.centro.y - p.y, o.centro.z - p.z)).toBeLessThan(1e-9);
        expect(Math.abs(o.mira.x * n.x + o.mira.y * n.y + o.mira.z * n.z)).toBeCloseTo(1, 9);
        expect(o.doble).toBe(true);
        expect(o.radio).toBeLessThan(a.ancho / 2);
      }
    }
  });

  it("tamaño de elefante: el aro, su alzada; con las alas, su largo", () => {
    const f = crearOfan("x", 1);
    expect(2 * f.aro.radio).toBeGreaterThanOrEqual(ELEFANTE.alzadaM[0]);
    expect(2 * f.aro.radio).toBeLessThanOrEqual(ELEFANTE.alzadaM[1]);
    const m = medidas(f);
    expect(Math.max(m.ancho, m.alto)).toBeGreaterThanOrEqual(ELEFANTE.largoM[0]);
  });

  it("ocho alas de fuego con ojos; el ojo central, sin párpado; cada ojo, esfera de tres capas sin nervios", () => {
    const f = crearOfan("x", 1);
    expect(f.alas).toHaveLength(8);
    expect(ojosDe(f).filter((o) => o.donde === "ala")).toHaveLength(16);
    expect(f.ojoCentral.parpado).toBe(false);
    expect(CAPAS_OJO.map((c) => c.id)).toEqual(["nucleo", "iris", "blanca"]);
    for (const o of ojosDe(f)) expect([o.parpado, o.nervios]).toEqual([false, 0]);
  });

  it("las faltas se detectan: anillos que giran, que tapan el ojo, que chocan o que no forman la estrella", () => {
    const f = crearOfan("x", 1);
    expect(faltasOfan({ ...f, giro: 1 as 0 }).join()).toMatch(/giran/);
    expect(faltasOfan({ ...f, ojoCentral: { ...f.ojoCentral, parpado: true as false } })).toContain("el ojo central tiene párpado");
    const a0 = f.anillos[0]!;
    expect(faltasOfan({ ...f, anillos: [a0, { ...a0, semiMenor: a0.semiMenor * 1.02 }, ...f.anillos.slice(2)] }).join()).toMatch(/chocan|estrella/);
    expect(faltasOfan({ ...f, anillos: f.anillos.map((a) => ({ ...a, inclinacion: 0, semiMenor: f.ojoCentral.radio * 1.1 })) }).join()).toMatch(/tapa el frente|toca/);
    expect(faltasOfan({ ...f, anillos: f.anillos.slice(1) }).join()).toMatch(/cuatro/);
  });
});
