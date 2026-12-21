// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_RESIDENCIAS } from "./residencias";
import { PUERTAS_SALAS, SALAS_INTERIORES, camaraEnSala, libreEnSala, puertaCerca, salaInterior, sueloSala, techoSala } from "./salas-interiores";

describe("las salas interiores, escena aparte", () => {
  it("tiene las tres de las Residencias y las catorce del Centro de Convivencia, cada una con su modelo", () => {
    expect(SALAS_INTERIORES.filter((s) => s.id.startsWith("residencias:")).map((s) => s.id)).toEqual(["residencias:dormitorio", "residencias:comedor", "residencias:huerto"]);
    expect(SALAS_INTERIORES.filter((s) => s.id.startsWith("convivencia:"))).toHaveLength(14);
    expect(new Set(SALAS_INTERIORES.map((s) => s.id)).size).toBe(SALAS_INTERIORES.length);
    for (const s of SALAS_INTERIORES) expect(existsSync(`public/modelos/${s.glb}.glb.gz`), s.glb).toBe(true);
  });

  it("se llega a un sitio libre del suelo, mirando dentro de la sala", () => {
    for (const s of SALAS_INTERIORES) {
      expect(libreEnSala(s, s.llegada.x, s.llegada.y, 0.2), s.id).toBe(true);
      expect(Math.hypot(s.llegada.mira.x - s.llegada.x, s.llegada.mira.y - s.llegada.y), s.id).toBeGreaterThan(1);
    }
  });

  it("las paredes y los muebles paran; el suelo está a 0", () => {
    const comedor = salaInterior("residencias:comedor")!;
    expect(sueloSala(comedor, 0, -7)).toBe(0);
    expect(sueloSala(comedor, 0, 0)).toBeUndefined(); // the bar round the tree of water
    expect(sueloSala(comedor, 0, -9.5)).toBeUndefined(); // the glass
    const pintura = salaInterior("convivencia:S04-R01")!;
    expect(sueloSala(pintura, 7.2, 0)).toBe(0); // the neck to the door
    expect(sueloSala(pintura, 7.2, 2)).toBeUndefined();
    expect(sueloSala(pintura, 0, 4.2)).toBeUndefined();
  });

  it("en las salas del Centro de Convivencia los muebles paran, pero desde la puerta se llega al fondo de la sala", () => {
    for (const s of SALAS_INTERIORES.filter((q) => q.id.startsWith("convivencia:"))) {
      expect(s.obstaculos.length, s.id).toBeGreaterThan(20);
      const paso = 0.25;
      const libre = (i: number, j: number) => libreEnSala(s, i * paso, j * paso, 0.05);
      const clave = (i: number, j: number) => `${i},${j}`;
      let total = 0;
      for (let i = -30; i <= 40; i++) for (let j = -20; j <= 20; j++) if (libre(i, j)) total++;
      const inicio: [number, number] = [Math.round(s.llegada.x / paso), Math.round(s.llegada.y / paso)];
      const visto = new Set([clave(...inicio)]);
      const cola = [inicio];
      while (cola.length) {
        const [i, j] = cola.pop()!;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = clave(i + di, j + dj);
          if (!visto.has(k) && libre(i + di, j + dj)) {
            visto.add(k);
            cola.push([i + di, j + dj]);
          }
        }
      }
      // the full rooms (dining, tasting) leave pockets between chairs: enough that most of the floor and the far end are reached
      expect(visto.size / total, s.id).toBeGreaterThan(0.35);
      expect(Math.min(...[...visto].map((k) => Number(k.split(",")[0]) * paso)), s.id).toBeLessThan(-3.5);
    }
  });

  it("la cúpula baja hacia la pared; la cámara se queda dentro", () => {
    const d = salaInterior("residencias:dormitorio")!;
    expect(techoSala(d, 0, 0)).toBeCloseTo(5, 5);
    expect(techoSala(d, 5.5, 0)).toBeLessThan(3.5);
    const c = camaraEnSala(d, { x: 0, y: -5, z: 1.6 }, { x: 0, y: -8.5, z: 2.4 });
    expect(Math.hypot(c.x, c.y)).toBeLessThanOrEqual(6.2);
    expect(c.z).toBeLessThan(techoSala(d, c.x, c.y));
  });

  it("cada sala tiene su puerta fuera, en un suelo que se pisa", () => {
    for (const s of SALAS_INTERIORES) expect(PUERTAS_SALAS.some((p) => p.sala === s.id), s.id).toBe(true);
    expect(PUERTAS_SALAS.filter((p) => p.sala === "residencias:dormitorio")).toHaveLength(24);
    for (const p of PUERTAS_SALAS) {
      const e = p.sala.startsWith("residencias:") ? EDIFICIO_RESIDENCIAS : EDIFICIO_CONVIVENCIA;
      const h = e.piso(p.x, p.z, p.y);
      expect(typeof h === "number" && Math.abs(h - p.y) < 0.3, `${p.sala} ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBe(true);
      // Where she stands on leaving, the button offers that room again.
      expect(puertaCerca(p.x, p.z, p.y)?.sala, p.sala).toBe(p.sala);
    }
  });

  it("en el llano no hay puerta", () => {
    expect(puertaCerca(-120, -40, 0)).toBeUndefined();
    const v = PUERTAS_SALAS[0]!;
    expect(puertaCerca(v.cx, v.cz, v.y - 8)).toBeUndefined(); // the deck under it
  });
});
