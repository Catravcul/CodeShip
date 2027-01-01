import { describe, expect, it } from "vitest";
import { TRATOS_S1 } from "@modules/sanctuary-one/data/tratos-humano";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { CONDUCTAS_EN_ESCENA } from "@modules/sanctuary-one/data/conductas-escena";
import { TRATOS_SELVA } from "@modules/selva/data/tratos-selva";
import { TRATOS_NUBES } from "@modules/nubes-abierto/data/fauna";
import { TRATOS_SAB_MAP } from "@modules/sabana/data/fauna";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";

/**
 * GUARDA (2026-12-16, Berón: «la revisión de comportamiento se debe aplicar sobre todos los animales»): cómo trata cada
 * animal a una persona, en todas las áreas que lo tienen, es real y entero. Un catálogo nuevo de tratos entra en `AREAS`.
 */
const AREAS: Readonly<Record<string, Readonly<Record<string, TratoHumano>>>> = { "s1:hielo": TRATOS_S1, [`s1:${AREA2_S1.id}`]: AREA2_S1.tratos, "s1:selva": TRATOS_SELVA, "sabana nueva": TRATOS_SAB_MAP, nubes: TRATOS_NUBES };

describe("los tratos con las personas, reales y enteros en todas las áreas", () => {
  for (const [area, tratos] of Object.entries(AREAS))
    for (const [sp, t] of Object.entries(tratos)) {
      it(`${area} · ${sp}: con fuente real, y si puede atacar, su aviso, su golpe y cómo sigue el ataque`, () => {
        expect(t.fuente.length).toBeGreaterThan(20);
        expect(["real", "en desarrollo", "licencia", "ficcion", "ficción"]).toContain(t.reality);
        if (!t.motivos.length) return;
        expect(t.aviso, "su aviso").not.toBe("");
        expect(t.ataque, "su golpe").not.toBe("");
        // El ataque no acaba en un golpe y marcharse: dice cómo sigue (Berón 2026-12-16).
        expect(t.acoso, "cómo sigue el ataque al alcanzarla").toBeDefined();
        expect(t.acoso!.golpes).toBeGreaterThanOrEqual(2);
        expect(t.acoso!.como).not.toBe("");
        if (t.motivos.includes("presa")) expect(t.acecho, "el depredador acecha en vez de avisar").toBeTruthy();
        if (t.motivos.includes("presa")) expect(t.acoso!.despues, "el depredador se queda con su presa").toBe("vigila");
      });
    }

  it("el oso polar caza personas también sin estar famélico y ataca si lo sorprenden de cerca (Wilder 2017; Pagano 2018)", () => {
    expect(TRATOS_S1.Bear!.hambrePresa).toBeLessThan(0.6);
    expect(TRATOS_S1.Bear!.motivos).toContain("invadido");
  });

  it("en el 1, cada especie que amenaza a una persona tiene también su gesto de atacarla", () => {
    for (const [sp, m] of Object.entries(CONDUCTAS_EN_ESCENA)) if (m["amenazar-humano"]) expect(m["atacar-humano"], sp).toBeDefined();
  });
});
