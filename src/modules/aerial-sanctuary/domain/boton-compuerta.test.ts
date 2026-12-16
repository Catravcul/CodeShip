import { describe, expect, it } from "vitest";
import { RADIO_BOTON_COMPUERTA_M, junto } from "./boton-compuerta";
import { FOSA } from "../data/fondo-hadal";
import { alturaFosa } from "./terreno-fosa";
import { llegadaFondo } from "../application/fondo-rico";
import { barreraDe } from "@modules/protecciones/data/protecciones";
import { radioEmpuje } from "@modules/protecciones/domain/barrera-esferica";

describe("O16: el botón de la compuerta del fondo, solo en su radio", () => {
  const boca = { x: FOSA.compuerta.x, y: alturaFosa(FOSA.compuerta.x, FOSA.compuerta.z), z: FOSA.compuerta.z };
  it("sale al llegar (en la boca, 4 m sobre el sedimento) y junto al submarino amarrado", () => {
    const l = llegadaFondo();
    expect(junto({ x: l.x, y: alturaFosa(l.x, l.z) + 4, z: l.z }, boca)).toBe(true);
    const x = FOSA.compuerta.x + FOSA.compuerta.r + 6;
    expect(junto({ x, y: alturaFosa(x, FOSA.compuerta.z) + 1.2, z: FOSA.compuerta.z }, boca)).toBe(true);
  });
  it("no sale en la barrera (en ningún punto de su esfera) ni encima de la compuerta, nadando hacia arriba", () => {
    const B = barreraDe("fondo").barrera;
    const r = radioEmpuje(B);
    for (let i = 0; i < 64; i++) {
      const a = (2 * Math.PI * i) / 64;
      for (const e of [-0.6, 0, 0.6, 1.4]) {
        const p = { x: B.centro.x + r * Math.cos(e) * Math.cos(a), y: B.centro.y + r * Math.sin(e), z: B.centro.z + r * Math.cos(e) * Math.sin(a) };
        expect(junto(p, boca), JSON.stringify(p)).toBe(false);
      }
    }
    expect(junto({ ...boca, y: boca.y + RADIO_BOTON_COMPUERTA_M + 1 }, boca)).toBe(false);
  });
  it("la escena del fondo lo pide así (y no por la distancia en planta)", async () => {
    // @ts-expect-error: node's fs, in a test only
    const { readFileSync } = await import("node:fs");
    const s = readFileSync("src/fondo-hadal.ts", "utf8") as string;
    expect(s).toMatch(/junto\(yo3, bocaCompuerta\)|juntoACompuerta\(/);
    expect(s).not.toMatch(/dg < VOLVER_M/);
  });
});
