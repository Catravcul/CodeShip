import { describe, expect, it } from "vitest";
import { SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006 } from "@modules/lengai/domain/salas-interiores";
import { EMPLAZAMIENTOS } from "../data/sab-map";
import { EDIFICIOS_SABANA, PLANO_SAB002, PUERTAS_SAB002, PUERTAS_SAB006, SITIO_SAB002, SITIO_SAB006, TRONCOS_SAB006, pisoSab002, pisoSab006, puertaEn } from "./edificios";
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

describe("SAB-006, el Centro de Alimentación, en su sitio de la sabana", () => {
  it("está en el sector G3, hecho, mirando al sur y lejos de los demás edificios", () => {
    expect(SITIO_SAB006.sector).toBe("G3");
    expect(SITIO_SAB006.hecho).toBe(true);
    expect(SITIO_SAB006.mira).toBe(0);
    for (const e of EMPLAZAMIENTOS) if (e.id !== "SAB-006") expect(Math.hypot(e.x - SITIO_SAB006.x, e.z - SITIO_SAB006.z), e.id).toBeGreaterThan(900);
    // Berón: «siendo que los edificios son tan pesados se colocan separados entre sí».
    expect(Math.hypot(SITIO_SAB002.x - SITIO_SAB006.x, SITIO_SAB002.z - SITIO_SAB006.z)).toBeGreaterThan(2500);
  });

  it("su puerta, en el suelo llano bajo el salón, abre una de sus salas; no es un tronco", () => {
    const p = PUERTAS_SAB006.find((q) => q.principal)!;
    expect(PUERTAS_SAB006.filter((q) => q.principal).length).toBe(1);
    expect(Math.hypot(p.x - SITIO_SAB006.x, p.z - SITIO_SAB006.z)).toBeLessThan(15);
    expect(Math.abs(altura(p.x, p.z) - altura(SITIO_SAB006.x, SITIO_SAB006.z))).toBeLessThan(0.05);
    expect(SALAS_INTERIOR_SAB006.some((s) => s.id === p.sala)).toBe(true);
    expect(pisoSab006(p.x, p.z, 0)).toBeUndefined();
    expect(puertaEn(p.x, p.z, 0, PUERTAS_SAB006)).toBe(p);
    // Not from the air over it, and not at SAB-002's.
    expect(puertaEn(p.x, p.z, 20, PUERTAS_SAB006)).toBeUndefined();
    expect(puertaEn(p.x, p.z, 0)).toBeUndefined();
  });

  it("sus tres manzanos son pared: uno detrás (al norte) y dos delante; entre ellos se anda", () => {
    expect(TRONCOS_SAB006.length).toBe(3);
    expect(TRONCOS_SAB006.filter((t) => t.z < SITIO_SAB006.z).length).toBe(1);
    for (const t of TRONCOS_SAB006) {
      expect(pisoSab006(t.x, t.z, 0)).toBe("pared");
      expect(pisoSab006(t.x + t.r + 1, t.z, 0)).toBeUndefined();
      // Over its crown she flies.
      expect(pisoSab006(t.x, t.z, 80)).toBeUndefined();
      expect(Math.hypot(t.x - SITIO_SAB006.x, t.z - SITIO_SAB006.z)).toBeLessThan(60);
    }
    expect(pisoSab006(SITIO_SAB006.x, SITIO_SAB006.z, 0)).toBeUndefined();
    expect(pisoSab006(SITIO_SAB006.x + 300, SITIO_SAB006.z, 0)).toBeUndefined();
  });
});

describe("los edificios-árbol que ya están en la sabana", () => {
  it("cada sitio hecho tiene su edificio (puertas, piso y mirador), y solo ellos", () => {
    expect(EDIFICIOS_SABANA.map((e) => e.sitio.id).sort()).toEqual(EMPLAZAMIENTOS.filter((e) => e.hecho).map((e) => e.id).sort());
    for (const e of EDIFICIOS_SABANA) {
      expect(e.puertas.filter((p) => p.principal).length, e.sitio.id).toBe(1);
      for (const p of e.puertas) expect(p.edificio, e.sitio.id).toBe(e.sitio.id);
      // Its viewpoint: in its clearing, south of it, on its flat ground, looking at it.
      const d = Math.hypot(e.mirador.x - e.sitio.x, e.mirador.z - e.sitio.z);
      expect(d, e.sitio.id).toBeGreaterThan(60);
      expect(d, e.sitio.id).toBeLessThan(e.sitio.claro);
      expect(e.mirador.z, e.sitio.id).toBeGreaterThan(e.sitio.z);
      expect(e.piso(e.mirador.x, e.mirador.z, 0), e.sitio.id).toBeUndefined();
    }
  });
  it("ninguna puerta de un edificio se ofrece en otro", () => {
    for (const a of EDIFICIOS_SABANA) for (const b of EDIFICIOS_SABANA) if (a !== b) for (const p of a.puertas) expect(puertaEn(p.x, p.z, p.y, b.puertas), `${a.sitio.id} en ${b.sitio.id}`).toBeUndefined();
  });
});
