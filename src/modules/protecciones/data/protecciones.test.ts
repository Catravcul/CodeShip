import { describe, expect, it } from "vitest";
import { PROTECCIONES_SANTUARIOS, barreraDe, proteccion } from "./protecciones";
import { radial, radioTope, alcanceBorde, nivelBorde, type LimiteNatural } from "../domain/limite-escalonado";
import { guardiaDe } from "@modules/fauna/application/guardias";
import { GUARDIAN_AREA2_S1, PROTECTOR_S1 } from "@modules/sanctuary-one/application/personajes";
import { GUARDIAN_ISLA_S3, PROTECTOR_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { GUARDIAN_OASIS } from "@modules/oasis/application/personajes";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { buildS1Layout } from "@modules/sanctuary-one/data/layout";
import { Wildlife } from "@modules/sanctuary-one/application/wildlife";
import { planViajes } from "@modules/sanctuary-one/data/viajes";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { mundoDeZona, zonaDeArea } from "@modules/aerial-sanctuary/data/reino-nubes";

/**
 * O7b (Berón 2026-12-16 17:37): «cada sanctuary debe tener su protección natural/artificial… van en escalada de modo que
 * alguien que se acerque va sintiendo el movimiento y evita acercarse más, de ese modo ningún animal es afectado».
 */
const calma = (L: LimiteNatural, x: number, y: number, z: number, r = 0): boolean => radial(L, x, z).r + r < L.radioCalma && y + r < L.techoCalma;

describe("O7b: la protección de cada santuario", () => {
  it("cada santuario tiene la suya (hecha, propuesta o, la nave del 2, sin borde abierto), con su porqué y sus fenómenos reales con fuente", () => {
    for (const n of [1, 2, 3, 4, 5, 6, 8]) expect(PROTECCIONES_SANTUARIOS.some((p) => p.santuario === n), `santuario ${n}`).toBe(true);
    for (const p of PROTECCIONES_SANTUARIOS) {
      expect(p.porque.length, p.id).toBeGreaterThan(20);
      if (p.estado === "no-hace-falta") continue;
      expect(p.fenomenos.some((f) => f.reality === "real" && f.source.length > 10), p.id).toBe(true);
      for (const f of p.fenomenos) expect(["real", "en-desarrollo", "licencia", "ficcion"], p.id).toContain(f.reality);
    }
    const hechas = PROTECCIONES_SANTUARIOS.filter((p) => p.estado === "hecha").map((p) => p.id);
    expect(hechas).toEqual(["hielo", "sabana", "selva", "earth-medium", "polo", "sab-map", "fondo", "reino", "isla", "nubes", "oasis"]);
    // What is made says, in its corner messages, that it is the sanctuary's protection; what is exaggerated, ficción.
    for (const id of hechas) {
      const p = id === "fondo" ? barreraDe(id) : id === "selva" ? PROTECCIONES_SANTUARIOS.find((q) => q.id === id)! : proteccion(id);
      expect(p.textos!.lado[1], id).toMatch(/protección del santuario|la protección/);
      expect(p.textos!.lado[1], id).toMatch(/animales no pasan/);
      expect(p.fenomenos.some((f) => f.reality === "ficcion"), id).toBe(true);
    }
  });

  it("O13: la del fondo del 2, una esfera (ni anillo ni techo: nada de «un cuadrado de burbujas»), con un mensaje por zona", () => {
    const p = barreraDe("fondo");
    expect(p.limite).toBeUndefined();
    expect(p.textos.arriba).toBeUndefined();
    expect(p.textos.lado[3]).toMatch(/lanza/);
    expect(() => proteccion("fondo")).toThrow();
  });

  it("en escalada: el aviso empuja menos que su paso más lento (se nota y se sigue) y el tope, más que cualquier marcha", () => {
    for (const id of ["hielo", "sabana", "polo", "reino", "isla", "nubes", "oasis"]) {
      const L = proteccion(id).limite;
      expect(L.empujeAvisoMs, id).toBeLessThan(1.6);
      expect(L.empujeTopeMs, id).toBeGreaterThan(Math.max(CARRERA.corre, CARRERA.nada, CARRERA.vuela));
      // Walking slowly she gets past the warning band into the push (she feels each step).
      expect(alcanceBorde(L, 1.6).radio, id).toBeGreaterThan(L.radioCalma + L.bandaAviso);
      const fuera = (d: number) => nivelBorde(L, L.centro.x + d, 0, L.centro.z);
      expect([fuera(L.radioCalma - 1), fuera(L.radioCalma + 1), fuera(L.radioCalma + L.bandaAviso + 1), fuera(radioTope(L) - 1)], id).toEqual([0, 1, 2, 3]);
    }
  });

  it("ningún guardián entra: su cuerpo entero, en toda su ronda, en la calma de su área", () => {
    for (const [id, quien] of [["hielo", PROTECTOR_S1.id], ["sabana", GUARDIAN_AREA2_S1.id], ["reino", PROTECTOR_S3], ["isla", GUARDIAN_ISLA_S3], ["oasis", GUARDIAN_OASIS.id]] as const) {
      const L = proteccion(id).limite;
      const g = guardiaDe(quien);
      for (let t = 0; t < g.cicloS; t += g.cicloS / 300) for (const b of g.cuerpo(t)) expect(calma(L, b.x, b.y, b.z, b.r), `${id} ${quien} t ${t.toFixed(0)}`).toBe(true);
    }
  }, 120_000);

  it("la sabana: todos sus sitios (con su radio) y el camino de la migración, en la calma; el tope, dentro de su terreno", () => {
    const L = proteccion("sabana").limite;
    for (const s of AREA2_S1.sitios()) expect(calma(L, s.x, 0, s.z, s.r), s.id).toBe(true);
    for (const p of AREA2_S1.migracion?.camino ?? []) expect(calma(L, p.x, 0, p.z, AREA2_S1.migracion!.ancho), p.mes).toBe(true);
    expect(radioTope(L)).toBeLessThan(AREA2_S1.half - 50);
  });

  it("el hielo: su fauna (una hora de vida, con sus viajes) y todo lo construido, en la calma", () => {
    const L = proteccion("hielo").limite;
    const S1 = buildS1Layout(1);
    for (const i of S1.instances) expect(calma(L, i.x, 0, i.z), `${i.model} ${i.area}`).toBe(true);
    const animales = S1.instances.filter((i) => i.wander && !i.wander.climb);
    const w = new Wildlife(S1.instances, animales, 320, planViajes(S1.instances, S1.towers));
    for (let s = 0; s < 3600; s += 10) {
      w.step(10, s, 320 + s / 86400);
      if (s % 120 !== 0) continue;
      for (const a of animales) {
        const n = w.get(a);
        if (n) expect(calma(L, n.x, 0, n.z), a.model).toBe(true);
      }
    }
  }, 120_000);

  it("el reino y la isla: todo lo de cada zona, en su calma; en la isla, el mar llega más allá del tope (se nada hasta las trombas, nunca fuera del mar)", () => {
    const S3 = buildLayout(WORLD_SCALE, "nubes");
    const suelo = (x: number, z: number): number | undefined => {
      for (const g of S3.world.grounds ?? []) {
        const y = g.heightAt(x, z);
        if (y !== undefined) return y;
      }
      return undefined;
    };
    const za = new Map(S3.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
    for (const z of ["reino", "isla"] as const) {
      const L = proteccion(z).limite;
      const W = mundoDeZona(S3.world, z, (a) => za.get(a), suelo);
      for (const q of [...W.floors, ...W.waters, ...W.solids]) {
        if ("area" in q && (q.area === "reino:vacio" || ("id" in q && q.id === "mar"))) continue;
        for (const [x, zz] of [[q.x0, q.z0], [q.x1, q.z1], [q.x0, q.z1], [q.x1, q.z0]] as const) expect(calma(L, x, 0, zz), `${z} ${"id" in q ? q.id : "sólido"}`).toBe(true);
      }
      if (z === "isla") {
        const mar = W.waters.find((q) => q.id === "mar")!;
        const R = radioTope(L) + 100;
        expect(Math.min(L.centro.x - mar.x0, mar.x1 - L.centro.x, L.centro.z - mar.z0, mar.z1 - L.centro.z)).toBeGreaterThan(R);
      }
    }
  }, 120_000);
});
