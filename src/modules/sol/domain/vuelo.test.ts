import { describe, expect, it } from "vitest";
import { enRuta, rutaVolando, techoRuta, volar, VUELO_OFAN } from "./vuelo";
import { arcosDe } from "./edificio";

const L = { radio: 500, alturaMin: 5, alturaMax: 300, cuerpo: 3 };

describe("el vuelo del ofan sobre la fotosfera", () => {
  it("adelante va hacia donde mira la cámara, a la marcha que lleva", () => {
    const p = volar({ x: 0, h: 50, z: 0 }, { avance: 1, lado: 0, subir: 0, rumbo: 0, marcha: 3 }, 1, L);
    expect(p.z).toBeCloseTo(-VUELO_OFAN.planta * 3);
    expect(p.x).toBeCloseTo(0);
    const q = volar({ x: 0, h: 50, z: 0 }, { avance: 0, lado: 1, subir: 0, rumbo: Math.PI / 2, marcha: 1 }, 1, L);
    expect(q.z).toBeCloseTo(-VUELO_OFAN.planta);
  });
  it("A sube y X baja, sin bajar del mínimo ni pasar del techo ni salir del trozo", () => {
    expect(volar({ x: 0, h: 6, z: 0 }, { avance: 0, lado: 0, subir: -1, rumbo: 0, marcha: 9 }, 5, L).h).toBe(5);
    expect(volar({ x: 0, h: 290, z: 0 }, { avance: 0, lado: 0, subir: 1, rumbo: 0, marcha: 9 }, 5, L).h).toBe(300);
    const p = volar({ x: 490, h: 50, z: 0 }, { avance: 0, lado: 1, subir: 0, rumbo: 0, marcha: 9 }, 5, L);
    expect(Math.hypot(p.x, p.z)).toBeLessThanOrEqual(500 + 1e-9);
  });
  it("no atraviesa el plasma de un edificio", () => {
    const arcos = arcosDe({ id: "e", nombre: "E", uso: "", centro: { x: 0, z: -60 }, forma: "nave", radio: 30, altura: 60, arcos: 3, plasma: { densidadM3: 1e16, temperaturaK: 8000, campoG: 10 } });
    let p = { x: 0, h: 30, z: 0 };
    for (let i = 0; i < 200; i++) p = volar(p, { avance: 1, lado: 0, subir: 0, rumbo: 0, marcha: 1 }, 0.05, L, arcos);
    expect(p.z).toBeGreaterThan(-60 + 30 * 1.2 - 60);
    for (const a of arcos) expect(Math.abs(p.z - a.a.z) > a.tubo + 2 || Math.abs(p.x) > 1 || p.h > a.altura).toBe(true);
  });
  it("«Ir» cruza solo por encima de los edificios que pisa su recta", () => {
    const e = { id: "e", nombre: "E", uso: "", centro: { x: 50, z: 0 }, forma: "cupula" as const, radio: 20, altura: 100, arcos: 3, plasma: { densidadM3: 1e16, temperaturaK: 8000, campoG: 10 } };
    expect(techoRuta({ x: 0, h: 10, z: 0 }, { x: 100, h: 20, z: 0 }, [e])).toBe(130);
    expect(techoRuta({ x: 0, h: 10, z: 200 }, { x: 100, h: 20, z: 200 }, [e])).toBe(20);
  });
  it("«Ir» volando: sube al techo, cruza y baja; llega al sitio", () => {
    const r = rutaVolando({ x: 0, h: 10, z: 0 }, { x: 100, h: 20, z: 0 }, 200);
    expect(enRuta(r, 0).p).toEqual({ x: 0, h: 10, z: 0 });
    expect(enRuta(r, 190).p.h).toBeCloseTo(200);
    expect(enRuta(r, r.largo + 1)).toEqual({ p: { x: 100, h: 20, z: 0 }, fin: true });
  });
});
