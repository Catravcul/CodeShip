import { describe, expect, it } from "vitest";
import { ANCHO_CAPARAZON, ESCULTURA_LIMULO, LARGO_TELSON } from "./esculturas-limulo";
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
    expect(triangulos(E)).toBeLessThanOrEqual(7000);
    for (const p of E.piezas) if (p.tipo === "tubo") expect(p.radial, p.id).toBeGreaterThanOrEqual(6);
    expect(ESCULTURAS_GALERIA[LIMULUS.id]).toBe(E);
  });

  it("no una caja ni una mantarraya (B8): prosoma en herradura, bisagra, opistosoma más estrecho, telson largo", () => {
    const pro = tubo("prosoma");
    const opi = tubo("opistosoma");
    const ancho = (t: Tubo, u: number) => seccionEn(t.secciones, u).a;
    expect(2 * Math.max(...[0.3, 0.5, 0.6, 0.7].map((u) => ancho(pro, u)))).toBeCloseTo(ANCHO_CAPARAZON, 2);
    // Round in front, widest towards its back corners (a horseshoe, not a ray's point), its hinge edge straight across.
    expect(ancho(pro, 0.03)).toBeGreaterThan(0.4 * ancho(pro, 0.5));
    expect(ancho(pro, 0.85)).toBeGreaterThan(0.9 * ancho(pro, 0.5));
    expect(ancho(pro, 1)).toBe(0);
    // Low: a dome, not a box.
    for (const u of [0.1, 0.5, 0.8]) expect(seccionEn(pro.secciones, u).b).toBeLessThan(0.25 * ancho(pro, u));
    // The opisthosoma: narrower than the prosoma.
    expect(Math.max(...[0, 0.1, 0.3, 0.5].map((u) => ancho(opi, u)))).toBeLessThan(0.8 * ancho(pro, 0.5));
    // The long telson, pointed.
    expect(seccionEn(tubo("telson").secciones, 1).a).toBe(0);
    expect(LARGO_TELSON).toBeGreaterThanOrEqual(0.45);
    const ids = E.piezas.map((p) => p.id);
    const n = (re: RegExp) => ids.filter((i) => re.test(i)).length;
    expect(n(/^ojo-/)).toBe(2);
    expect(n(/^ocelo-/)).toBe(2);
    expect(n(/^genal-/)).toBe(2);
    expect(n(/^espina-\d-(izq|der)$/)).toBe(12);
    expect(n(/^pata-\d-(izq|der)$/)).toBe(10);
    expect(n(/^queli-/)).toBe(2);
    expect(n(/^branquia-/)).toBe(10);
  });
});
