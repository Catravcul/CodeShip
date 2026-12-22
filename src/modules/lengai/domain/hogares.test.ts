import { describe, expect, it } from "vitest";
import { FAUNA_LENGAI, ESTACIONES_LENGAI } from "../data/lengai";
import { LIMITE_LENGAI } from "@modules/protecciones/data/protecciones";
import { ALTO_NOMADA_M, CAMADA_LENGAI, HOGARES_LENGAI, LUGARES_DE, caminoNomada, capacidad, dondeFuera, esCria, sitioMiembro } from "./hogares";
import { EDIFICIOS, lugar, pasoHacia, rodeaEdificios, uCharca } from "./terreno";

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

  it("los machos nómadas, al doble de su tamaño, rodean los edificios-árbol donde no caben bajo sus pisos o entre sus raíces", () => {
    for (const h of HOGARES_LENGAI)
      for (const f of (h.fuera ?? []).filter((q) => q.modo === "nomada"))
        for (const escala of [f.escala, ...(f.grupo ?? []).map((g) => g.escala)]) {
          const alto = ALTO_NOMADA_M[h.especie]! * escala * 2;
          const camino = caminoNomada(f, alto);
          const n = 1440;
          let desvios = 0;
          for (let i = 0; i <= n; i++) {
            const tMin = (f.ruta!.vueltaMin * i) / n;
            const q = camino(tMin);
            for (const e of EDIFICIOS) {
              const t = e.techo(q.x, q.z);
              expect(t === undefined || t - 1.2 >= alto, `${h.especie} ${i}: bajo ${t} m`).toBe(true);
            }
            // No jumps: at most a walk (3 m a step: 1,25 s of the elephant's round, 1 s of the giraffe's).
            const antes = camino((f.ruta!.vueltaMin * (i - 1)) / n);
            expect(Math.hypot(q.x - antes.x, q.z - antes.z), `${h.especie} ${i}: salto`).toBeLessThan(3);
            const recto = dondeFuera(f, tMin);
            if (Math.hypot(q.x - recto.x, q.z - recto.z) > 0.01) desvios++;
          }
          // Only round what is in the way: the rest of the loop as it was.
          expect(desvios / n, h.especie).toBeLessThan(0.15);
        }
  });

  it("un toro que carga contra un edificio-árbol lo bordea sin meterse, vuelve a su camino rodeándolo y, si queda bajo él, sale", () => {
    const alto = 10;
    const cabe = (q: { x: number; z: number }) =>
      EDIFICIOS.every((e) => {
        const t = e.techo(q.x, q.z);
        return t === undefined || t - 1.2 >= alto;
      });
    EDIFICIOS.forEach((e, n) => {
      const c = e.sitio.en;
      const R = e.sitio.llano.r + 10;
      const fuera = (a: number) => ({ x: c.x + Math.cos(a) * R, z: c.z + Math.sin(a) * R });
      // Charging at the trunk from outside, a metre a step: he keeps clear, moving along its edge.
      let p = fuera(0.8);
      for (let k = 0; k < R; k++) {
        const d = Math.hypot(c.x - p.x, c.z - p.z) || 1;
        const q = rodeaEdificios({ x: p.x + (c.x - p.x) / d, z: p.z + (c.z - p.z) / d }, alto, p, 1);
        expect(cabe(q), `${n} ${k}: fuera`).toBe(true);
        expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeLessThanOrEqual(1 + 1e-9);
        p = q;
      }
      // Then back onto his loop on the far side, a metre a step round the building (never through it).
      const meta = fuera(0.8 + Math.PI);
      let ruta: { x: number; z: number }[] | undefined;
      let k = 0;
      for (; k < 2000 && (p.x !== meta.x || p.z !== meta.z); k++) {
        const r = pasoHacia(p, meta, alto, 1, ruta);
        expect(cabe(r.p), `${n} ${k}: rodea`).toBe(true);
        expect(Math.hypot(r.p.x - p.x, r.p.z - p.z)).toBeLessThanOrEqual(1 + 1e-9);
        [p, ruta] = [r.p, r.ruta];
      }
      expect(k, `${n}: llega`).toBeLessThan(2000);
      // Left where he does not fit (pushed in by her magic, say): he walks out, a metre a step.
      let q = { x: c.x, z: c.z };
      expect(cabe(q), `${n}: bajo el tronco`).toBe(false);
      for (k = 0; k < 200 && !cabe(q); k++) {
        const r = rodeaEdificios(q, alto, q, 1);
        expect(Math.hypot(r.x - q.x, r.z - q.z)).toBeLessThanOrEqual(1 + 1e-9);
        q = r;
      }
      expect(cabe(q), `${n}: sale`).toBe(true);
    });
  });
});
