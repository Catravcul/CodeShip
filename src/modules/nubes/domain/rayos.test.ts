import { describe, expect, it } from "vitest";
import { destelloEn, destelloK, rayoQuebrado } from "./rayos";
import { RAYOS_DRAGON, RAYOS_REAL } from "../data/rayos";

const P = RAYOS_DRAGON;

describe("los destellos (D149, T114)", () => {
  it("son deterministas y a intervalos al azar: ni todos iguales ni más juntos que un destello", () => {
    const ini = Array.from({ length: 40 }, (_, k) => destelloK(P, 9, k).inicio);
    expect(ini).toEqual(Array.from({ length: 40 }, (_, k) => destelloK(P, 9, k).inicio));
    const huecos = ini.slice(1).map((t, i) => t - ini[i]!);
    for (const h of huecos) {
      expect(h).toBeGreaterThanOrEqual(P.duracion);
      expect(h).toBeLessThanOrEqual(2 * P.hueco);
    }
    expect(Math.max(...huecos) - Math.min(...huecos)).toBeGreaterThan(1);
  });

  it("cada destello dura ~0,2 s con 3–4 golpes (lo real), y entre destellos está apagado", () => {
    for (let k = 0; k < 20; k++) {
      const d = destelloK(P, 3, k);
      expect(d.golpes.length).toBeGreaterThanOrEqual(3);
      expect(d.golpes.length).toBeLessThanOrEqual(4);
      expect(Math.max(...d.golpes)).toBeLessThan(P.duracion);
      expect(destelloEn(P, 3, d.inicio + 0.001)?.brillo).toBeGreaterThan(0.9);
      expect(destelloEn(P, 3, d.inicio + 0.001)?.n).toBe(k);
      expect(destelloEn(P, 3, d.inicio - 0.01)).toBeNull();
      expect(destelloEn(P, 3, d.inicio + P.duracion + 0.01)).toBeNull();
    }
    // A lo largo de un minuto, luce una parte pequeña del tiempo.
    let on = 0;
    for (let t = 0; t < 60; t += 0.01) if (destelloEn(P, 3, t)) on++;
    expect(on / 6000).toBeGreaterThan(0.01);
    expect(on / 6000).toBeLessThan(0.08);
  });

  it("parpadea: entre golpe y golpe la luz baja", () => {
    const d = destelloK(P, 5, 2);
    const g1 = d.golpes[1]!;
    const antes = destelloEn(P, 5, d.inicio + g1 - 0.001)?.brillo ?? 0;
    expect(destelloEn(P, 5, d.inicio + g1 + 0.001)!.brillo).toBeGreaterThan(antes + 0.2);
  });
});

describe("la forma quebrada de un rayo", () => {
  it("va de 0 a 1 por su camino, en 2^niveles tramos, sin apartarse más de lo que se quiebra", () => {
    const r = rayoQuebrado(42, 4);
    expect(r.tronco).toHaveLength(17);
    expect(r.tronco[0]).toEqual([0, 0, 0]);
    expect(r.tronco[16]).toEqual([1, 0, 0]);
    for (const p of r.tronco) expect(Math.hypot(p[1], p[2])).toBeLessThan(0.45);
    expect(r.tronco.some((p) => Math.hypot(p[1], p[2]) > 0.02)).toBe(true);
    expect(rayoQuebrado(42, 4)).toEqual(r);
  });

  it("sus ramas salen del tronco", () => {
    const r = rayoQuebrado(7, 4, 3);
    expect(r.ramas).toHaveLength(3);
    for (const b of r.ramas) expect(r.tronco).toContainEqual(b[0]);
  });
});

describe("lo real de los rayos", () => {
  it("cada dato con su etiqueta y su fuente; la ficción, marcada", () => {
    for (const d of RAYOS_REAL) expect(d.source.length).toBeGreaterThan(10);
    expect(RAYOS_REAL.filter((d) => d.reality === "ficcion")).toHaveLength(2);
    expect(RAYOS_REAL.some((d) => /30 000 K/.test(d.valor))).toBe(true);
    expect(RAYOS_REAL.some((d) => /30 µs/.test(d.valor))).toBe(true);
  });
});
