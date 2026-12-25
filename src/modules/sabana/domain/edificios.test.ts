import { describe, expect, it } from "vitest";
import { SALAS_INTERIOR_SAB002 } from "@modules/lengai/domain/salas-interiores";
import { EMPLAZAMIENTOS } from "../data/sab-map";
import { PLANO_SAB002, PUERTAS_SAB002, SITIO_SAB002, pisoSab002, puertaEn } from "./edificios";
import { altura } from "./relieve";

describe("SAB-002 en su sitio de la sabana", () => {
  it("está en el sector D2, hecho, y lejos de los demás edificios (solo un exterior pesado cerca)", () => {
    expect(SITIO_SAB002.sector).toBe("D2");
    expect(SITIO_SAB002.hecho).toBe(true);
    for (const e of EMPLAZAMIENTOS) if (e.id !== "SAB-002") expect(Math.hypot(e.x - SITIO_SAB002.x, e.z - SITIO_SAB002.z), e.id).toBeGreaterThan(900);
  });

  it("su puerta principal está al sur, en el suelo llano de su claro", () => {
    const p = PUERTAS_SAB002.find((q) => q.principal)!;
    expect(p.z).toBeGreaterThan(SITIO_SAB002.z + 30);
    expect(Math.hypot(p.x - SITIO_SAB002.x, p.z - SITIO_SAB002.z)).toBeLessThan(SITIO_SAB002.claro);
    expect(Math.abs(altura(p.x, p.z) - altura(SITIO_SAB002.x, SITIO_SAB002.z))).toBeLessThan(0.05);
    expect(pisoSab002(p.x, p.z, 0)).toBeUndefined(); // the clearing's own ground
    expect(puertaEn(p.x, p.z, 0)).toBe(p);
  });

  it("cada sala cerrada tiene su puerta en su terraza, a su altura, y abre una sala que existe", () => {
    const salas = PUERTAS_SAB002.filter((q) => !q.principal);
    expect(salas.map((q) => q.sala)).toEqual(SALAS_INTERIOR_SAB002.map((s) => s.id));
    for (const p of salas) {
      // On the ring of deck outside the room's wall there is floor at the room's height.
      let pisa = 0;
      for (let a = 0; a < 16; a++) {
        const x = p.x + Math.cos(a * 0.3927) * (p.r - 1);
        const z = p.z + Math.sin(a * 0.3927) * (p.r - 1);
        const h = pisoSab002(x, z, p.y);
        if (typeof h === "number" && Math.abs(h - p.y) < 0.6) {
          pisa++;
          expect(puertaEn(x, z, h)?.sala, p.sala).toBe(p.sala);
        }
      }
      expect(pisa, p.sala).toBeGreaterThan(3);
      // Under it, on the ground, it is not offered.
      expect(puertaEn(p.x, p.z, 0)).toBeUndefined();
    }
  });

  it("lejos del edificio no hay puerta ni piso", () => {
    expect(puertaEn(SITIO_SAB002.x + 300, SITIO_SAB002.z, 0)).toBeUndefined();
    expect(pisoSab002(SITIO_SAB002.x + 300, SITIO_SAB002.z, 0)).toBeUndefined();
    expect(PLANO_SAB002.sitio.en.yaw).toBe(SITIO_SAB002.mira);
  });
});
