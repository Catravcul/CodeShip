import { describe, expect, it } from "vitest";
import { MORFOLOGIAS } from "./index";
import { pose } from "./gestos";
import { ESCULTURAS_GALERIA } from "./esculturas-tiburones";
import { ALA_ABIERTA_RAD } from "../../domain/escultura";

/**
 * GUARDA (Berón 2026-12-17: «me parece que las palomas no están usando las alas para volar? Revisa que las aves vuelan
 * correctamente»): toda especie con alas de ave (húmero) que vuela, al volar abre las alas y las bate; y si tiene
 * escultura, su escultura tiene el ala abierta sobre los huesos del brazo (la que bate), no solo la plegada del costado.
 */
const VUELA = ["volar", "planear", "cernirse"] as const;
const aves = MORFOLOGIAS.filter((m) => m.plan === "ave" && m.esqueleto.some((h) => h.id === "humero-izq") && m.esqueleto.some((h) => h.id === "mano-izq") && m.movimiento.gestos.some((g) => (VUELA as readonly string[]).includes(g)));

describe("las aves vuelan con sus alas", () => {
  it("hay aves voladoras que revisar", () => expect(aves.length).toBeGreaterThan(5));

  for (const m of aves)
    it(`${m.id}: al volar abre las alas y las bate`, () => {
      const ts = Array.from({ length: 24 }, (_, i) => i * 0.05);
      const giros = ts.map((t) => pose(m, "volar", t).giro["humero-izq"] ?? [0, 0, 0]);
      // Spread: the humerus turned out of its folded rest, as far as the sculpture reads it open.
      expect(Math.max(...giros.map((g) => Math.abs(g[1]))), "abre el ala").toBeGreaterThan(ALA_ABIERTA_RAD);
      // Beating: its up-and-down swing changes over a second (unless the species only glides: then it holds it open).
      const bate = Math.max(...giros.map((g) => g[2])) - Math.min(...giros.map((g) => g[2]));
      if (m.movimiento.gestos.includes("volar")) expect(bate, "bate el ala").toBeGreaterThan(0.2);
      const esc = ESCULTURAS_GALERIA[m.id];
      if (esc) {
        const abierta = esc.piezas.filter((p) => (p.tipo === "membrana" || p.tipo === "tubo") && p.ala === "abierta");
        expect(abierta.length, "su escultura tiene el ala abierta").toBeGreaterThanOrEqual(2);
        for (const p of abierta) if (p.tipo === "membrana") expect(p.borde.some((a) => /^(humero|radio-cubito|mano)-/.test(a.hueso)), p.id).toBe(true);
      }
    });
});
