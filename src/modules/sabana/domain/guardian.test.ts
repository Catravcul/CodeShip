// @ts-expect-error: node's fs and zlib, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: idem
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { estadoDragon, puntosDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { ESFERA_PANGOLIN, TORMENTA_SABANA, rondaDragonSabMap } from "./guardian";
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

  it("no atraviesa la esfera del pangolín", () => {
    const E = ESFERA_PANGOLIN;
    for (const ps of cuerpos) for (const p of ps) expect(Math.hypot(p.x - E.x, p.y - E.y, p.z - E.z)).toBeGreaterThan(E.r + 100);
  });
});
