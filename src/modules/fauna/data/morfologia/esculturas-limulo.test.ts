import { describe, expect, it } from "vitest";
import { ANCHO_CAPARAZON, ESCULTURA_LIMULO } from "./esculturas-limulo";
import { ESCULTURAS_GALERIA } from "./esculturas-tiburones";
import { LIMULUS } from "./santuario2-mas";
import { seccionEn, triangulos, type Pieza, type Tubo } from "../../domain/escultura";

/** J1 (T132, D170: «un cubo gigante sobre la compuerta»): el cangrejo herradura, con su forma real y no en bloques. */
const huesos = (p: Pieza): string[] => (p.tipo === "tubo" ? p.anclas.map((a) => a.hueso) : p.tipo === "membrana" ? [...p.borde, ...p.fuga].map((a) => a.hueso) : [p.hueso]);
const E = ESCULTURA_LIMULO;
const tubo = (id: string): Tubo => E.piezas.find((p) => p.id === id) as Tubo;

describe("J1: el cangrejo herradura, esculpido", () => {
  it("cada ancla en un hueso suyo, cada material definido, fuentes reales, ligero para un móvil, en la galería", () => {
    const ids = new Set(LIMULUS.esqueleto.map((h) => h.id));
    for (const p of E.piezas) {
      for (const h of huesos(p)) expect(ids.has(h), `${p.id}: ${h}`).toBe(true);
      expect(E.materiales[p.material], p.id).toBeDefined();
    }
    expect(E.fuentes.some((f) => f.startsWith("real:"))).toBe(true);
    expect(triangulos(E)).toBeLessThanOrEqual(4000);
    for (const p of E.piezas) if (p.tipo === "tubo") expect(p.radial, p.id).toBeGreaterThanOrEqual(6);
    expect(ESCULTURAS_GALERIA[LIMULUS.id]).toBe(E);
  });

  it("no una caja: el caparazón en herradura, ancho delante, más estrecho atrás, abombado y bajo; telson en punta; dos ojos", () => {
    const c = tubo("caparazon");
    const ancho = (u: number) => seccionEn(c.secciones, u).a;
    expect(2 * Math.max(...[0.1, 0.2, 0.25, 0.3].map(ancho))).toBeCloseTo(ANCHO_CAPARAZON);
    expect(ancho(0)).toBeLessThan(0.1);
    expect(ancho(0.75)).toBeLessThan(0.7 * ancho(0.25));
    expect(ancho(1)).toBe(0);
    for (const u of [0.1, 0.25, 0.5, 0.8]) expect(seccionEn(c.secciones, u).b).toBeLessThan(0.4 * ancho(u));
    expect(seccionEn(tubo("telson").secciones, 1).a).toBe(0);
    expect(E.piezas.filter((p) => p.tipo === "esfera" && /^ojo-/.test(p.id))).toHaveLength(2);
  });
});
