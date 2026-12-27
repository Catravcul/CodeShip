// @ts-expect-error: node's fs and zlib, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: idem
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { estadoDragon, puntosDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { aLaPar } from "@modules/fauna/domain/protector";
import { DRAGON_SABANA_REAL, TALLA_DRAGON_SABANA } from "@modules/lengai/data/dragon-sabana";
import { ENCUENTRO_PANGOLIN, TORMENTA_SABANA, rondaDragonSabMap } from "./guardian";
import { alturaEn, leerHorneado } from "./horneado";

describe("el dragón guardián en la sabana nueva", () => {
  const crudo = gunzipSync(readFileSync("public/modelos/sabana-relieve.bin.gz"));
  const H = leerHorneado(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength));
  const r = rondaDragonSabMap();
  const dia = r.rondaS + r.descansoS;
  const cuerpos = Array.from({ length: 1440 }, (_, i) => puntosDragon(r, estadoDragon(r, (i / 1440) * dia * 3)));

  it("ronda por fuera de la tormenta, esquinas incluidas, sin tocar el relieve", () => {
    for (const ps of cuerpos)
      for (const p of ps) {
        expect(Math.hypot(p.x, p.z)).toBeGreaterThan(TORMENTA_SABANA.r);
        expect(p.y - alturaEn(H, p.x, p.z)).toBeGreaterThan(50);
      }
  });

  it("tiene la talla de los protectores (la anaconda del 1)", () => {
    expect(aLaPar(TALLA_DRAGON_SABANA.largo)).toBe(true);
    expect(TALLA_DRAGON_SABANA.envergadura / TALLA_DRAGON_SABANA.largo).toBeCloseTo(DRAGON_SABANA_REAL.envergaduraM.value / DRAGON_SABANA_REAL.largoM.value, 6);
  });

  it("vuela bajo, como en la imagen de Berón: a menos de 0,6 veces su largo", () => {
    expect(r.altura).toBeLessThan(TALLA_DRAGON_SABANA.largo * 0.6);
  });

  it("su guardia es un baile: sube y baja, y juega en las crestas", () => {
    const estados = Array.from({ length: 1440 }, (_, i) => estadoDragon(r, (i / 1440) * dia * 2));
    const ronda = estados.filter((e) => e.fase === "ronda");
    const ys = ronda.map((e) => e.en.y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.08 * TALLA_DRAGON_SABANA.largo);
    expect(ronda.some((e) => e.pliegue > 0.5)).toBe(true);
    expect(ronda.some((e) => e.cabeceo < -0.1)).toBe(true);
    expect(estados.some((e) => e.fase === "descanso")).toBe(true);
  });

  it("no atraviesa el sitio donde recibe al pangolín", () => {
    const E = ENCUENTRO_PANGOLIN;
    for (const ps of cuerpos) for (const p of ps) expect(Math.hypot(p.x - E.x, p.y - E.y, p.z - E.z)).toBeGreaterThan(E.r + 100);
  });
});
