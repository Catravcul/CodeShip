import { describe, expect, it } from "vitest";
import { FAUNA_LENGAI, ESTACIONES_LENGAI } from "../data/lengai";
import { LIMITE_LENGAI } from "@modules/protecciones/data/protecciones";
import { CAMADA_LENGAI, HOGARES_LENGAI, LUGARES_DE, capacidad, dondeFuera, esCria, sitioMiembro } from "./hogares";
import { lugar, uCharca } from "./terreno";

const seca = { charca: ESTACIONES_LENGAI[0]!.charca };

describe("la sabana: una familia por especie, cada una en su hogar", () => {
  it("cada especie tiene exactamente un hogar, y cada hogar es de una especie de la sabana", () => {
    expect(HOGARES_LENGAI.map((h) => h.especie).sort()).toEqual(FAUNA_LENGAI.map((f) => f.id).sort());
    for (const h of HOGARES_LENGAI) expect(h.manada.familias).toBe(1);
  });

  it("cada hogar está dentro de la barrera y en un sitio donde su especie puede estar (en la seca)", () => {
    for (const h of HOGARES_LENGAI) {
      expect(Math.hypot(h.x, h.z) + h.areaM, h.especie).toBeLessThan(LIMITE_LENGAI.radioCalma);
      expect(LUGARES_DE[h.especie], h.especie).toContain(lugar(h.x, h.z, seca));
      for (let i = 0; i < h.miembros.length; i++) {
        const p = sitioMiembro(h, i);
        expect(LUGARES_DE[h.especie], `${h.especie} ${i}`).toContain(lugar(p.x, p.z, seca));
      }
    }
  });

  it("cada hogar cabe a su familia", () => {
    for (const h of HOGARES_LENGAI) {
      const c = capacidad(h);
      expect(c.caben, h.especie).toBeGreaterThanOrEqual(c.hay);
    }
  });

  it("cada uno tiene la seguridad que busca su especie (lejos de sus depredadores, sin escondites, cerca del agua)", () => {
    for (const h of HOGARES_LENGAI) {
      const S = h.seguridad;
      for (const otro of S.lejosDe ?? []) {
        const o = HOGARES_LENGAI.find((q) => q.especie === otro)!;
        expect(Math.hypot(o.x - h.x, o.z - h.z), `${h.especie} lejos de ${otro}`).toBeGreaterThan(S.m);
      }
      if (S.sinLugares?.length)
        for (let a = 0; a < 16; a++)
          for (const r of [S.m * 0.5, S.m]) {
            const l = lugar(h.x + Math.cos((a / 16) * Math.PI * 2) * r, h.z + Math.sin((a / 16) * Math.PI * 2) * r, seca);
            expect(S.sinLugares, `${h.especie}: ${l} a ${r} m`).not.toContain(l);
          }
      if (S.aguaMaxM !== undefined) {
        // From the home to the shore: the elliptic distance's excess, roughly in metres (the short axis).
        let cerca = Infinity;
        for (let a = 0; a < 64; a++)
          for (let r = 0; r <= S.aguaMaxM; r += 5) {
            const x = h.x + Math.cos((a / 64) * Math.PI * 2) * r;
            const z = h.z + Math.sin((a / 64) * Math.PI * 2) * r;
            if (uCharca(x, z) < seca.charca) cerca = Math.min(cerca, r);
          }
        expect(cerca, `${h.especie} cerca del agua`).toBeLessThanOrEqual(S.aguaMaxM);
      }
    }
  });

  it("cada familia lleva la media redondeada de crías de su especie (Berón 2026-12-17 21:06)", () => {
    for (const h of HOGARES_LENGAI) {
      const c = CAMADA_LENGAI[h.especie];
      expect(c, h.especie).toBeDefined();
      expect(h.miembros.filter((m) => esCria(m.rol)).length, h.especie).toBe(Math.round(c!.media));
    }
  });

  it("cada familia tiene su padre: en casa o fuera (cerca o nómada), siempre dentro y en sitios de su especie", () => {
    for (const h of HOGARES_LENGAI) {
      const enCasa = h.miembros.some((m) => /macho|semental|padre/.test(m.rol));
      expect(enCasa || h.fuera.length > 0, h.especie).toBe(true);
      for (const f of h.fuera) {
        const puntos = f.modo === "cerca" ? [dondeFuera(f, 0)] : Array.from({ length: 72 }, (_, i) => dondeFuera(f, (i / 72) * f.ruta!.vueltaMin));
        for (const p of puntos) {
          expect(Math.hypot(p.x, p.z) + 20, `${h.especie} padre dentro`).toBeLessThan(LIMITE_LENGAI.radioCalma);
          expect(LUGARES_DE[h.especie], `${h.especie} padre en ${Math.round(p.x)},${Math.round(p.z)}`).toContain(lugar(p.x, p.z, seca));
        }
      }
    }
  });
});
