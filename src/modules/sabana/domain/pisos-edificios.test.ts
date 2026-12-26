import { describe, expect, it } from "vitest";
import { Caminos } from "@modules/lengai/domain/caminos";
import { AREAS_SABANA } from "@modules/lengai/domain/jornada-sabana";
import { INTERIORES } from "@modules/lengai/domain/interior-edificio";
import { SALAS_INTERIOR_SAB002, SALAS_INTERIORES } from "@modules/lengai/domain/salas-interiores";
import { EDIFICIOS_SABANA, PLANO_SAB001, PLANO_SAB002, PUERTAS_SAB001, SITIO_SAB001, puertaEn } from "./edificios";
import { EDIFICIOS_JORNADA, PISOS_EDIFICIOS, enSalaDe } from "./pisos-edificios";

describe("SAB-001, el centro de entrenamiento, en su sitio de la sabana", () => {
  it("está en C7, hecho, con el pie de su escalera en el suelo y sin salas aparte", () => {
    expect([SITIO_SAB001.sector, SITIO_SAB001.hecho]).toEqual(["C7", true]);
    const p = PUERTAS_SAB001[0]!;
    expect(puertaEn(p.x, p.z, 0, PUERTAS_SAB001)).toBe(p);
    expect(INTERIORES["SAB-001"]).toBeUndefined();
    expect(PLANO_SAB001.piso(p.x, p.z, 0)).toBeUndefined();
    expect(EDIFICIOS_SABANA.some((e) => e.sitio.id === "SAB-001")).toBe(true);
    for (const [tx, ty, r] of PLANO_SAB001.plano.troncos) expect(Math.hypot(tx, ty) + r).toBeLessThan(SITIO_SAB001.claro);
  });
});

describe("los pisos de los edificios en el Mapa", () => {
  it("cada uno deja a Doménica de pie en su piso", () => {
    expect(new Set(PISOS_EDIFICIOS.map((p) => p.id)).size).toBe(PISOS_EDIFICIOS.length);
    for (const p of PISOS_EDIFICIOS) {
      const y = EDIFICIOS_SABANA.find((e) => e.sitio.id === p.edificio)!.piso(p.x, p.z, p.y);
      expect(typeof y === "number" ? Math.abs(y - p.y) : y, `${p.edificio} ${p.id}`).toBeLessThan(0.5);
    }
  });
});

describe("la jornada de los humanos en los edificios de la sabana nueva", () => {
  const caminos = Object.fromEntries(Object.entries(EDIFICIOS_JORNADA).map(([k, e]) => [k, new Caminos(e.plano)]));
  it("cada sala tiene sitio para los suyos y se llega a ella andando desde el pie de su edificio", () => {
    for (const a of AREAS_SABANA) {
      const c = caminos[a.edificio]!;
      const ps = c.plazas(a.piso, a.aforo);
      expect(ps.length, a.id).toBeGreaterThanOrEqual(a.aforo);
      expect(c.ruta(c.pie, ps[0]!), a.id).toBeDefined();
    }
  });

  it("quien está en una sala con su modelo aparte se ve en ella, en su sitio", () => {
    const quimica = SALAS_INTERIOR_SAB002.find((s) => s.id === "sab-002:quimica")!;
    const o = quimica.origen!;
    const p = PLANO_SAB002.aEscena(o.bx + 2, o.by + 3);
    const q = enSalaDe(quimica, PLANO_SAB002, p.x, o.z, p.z)!;
    expect(q.x).toBeCloseTo(2);
    expect(q.y).toBeCloseTo(0);
    expect(q.z).toBeCloseTo(-3);
    expect(enSalaDe(SALAS_INTERIORES.find((s) => !s.origen)!, PLANO_SAB002, 0, 0, 0)).toBeUndefined();
  });
});
