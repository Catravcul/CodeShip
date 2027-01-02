import { describe, expect, it } from "vitest";
import { ESCULTURAS_GALERIA, ESCULTURA_SOMNIOSUS, ESCULTURA_SOMNIOSUS_HUMANO } from "./esculturas-tiburones";
import { SOMNIOSUS } from "./santuario2-mas";
import { SOMNIOSUS_HUMANO } from "./criatura-humana";
import { triangulos, type Escultura, type Pieza } from "../../domain/escultura";
import type { Morfologia } from "./tipos";

/** H10 (Berón 2026-12-15: «los tiburones parecen peces genéricos»): el tiburón de Groenlandia esculpido, animal y en forma humana. */
const CASOS: [Escultura, Morfologia][] = [
  [ESCULTURA_SOMNIOSUS, SOMNIOSUS],
  [ESCULTURA_SOMNIOSUS_HUMANO, SOMNIOSUS_HUMANO],
];
const huesos = (p: Pieza): string[] => (p.tipo === "tubo" ? p.anclas.map((a) => a.hueso) : p.tipo === "membrana" ? [...p.borde, ...p.fuga].map((a) => a.hueso) : [p.hueso]);
const hay = (e: Escultura, re: RegExp): number => e.piezas.filter((p) => re.test(p.id)).length;

describe("H10: el tiburón de Groenlandia, esculpido", () => {
  it.each(CASOS)("%s: anclas en sus huesos, materiales definidos, fuentes reales, ligero para un móvil", (e, m) => {
    const ids = new Set(m.esqueleto.map((h) => h.id));
    for (const p of e.piezas) {
      for (const h of huesos(p)) expect(ids.has(h), `${e.id}/${p.id}: ${h}`).toBe(true);
      expect(e.materiales[p.material], `${e.id}/${p.id}`).toBeDefined();
    }
    expect(e.fuentes.some((f) => f.startsWith("real:"))).toBe(true);
    expect(triangulos(e)).toBeLessThanOrEqual(12000);
    expect(ESCULTURAS_GALERIA[m.id]).toBe(e);
  });

  it.each(CASOS)("%s: no un pez genérico: boca con filas de dientes (finos arriba, anchos abajo), cinco branquias por lado, dos dorsales, pectorales y pélvicas", (e) => {
    expect(hay(e, /^diente-sup-/)).toBeGreaterThanOrEqual(9);
    expect(hay(e, /^diente-inf-/)).toBeGreaterThanOrEqual(9);
    expect(e.piezas.find((p) => p.id === "diente-sup-0")!.tipo).toBe("tubo");
    expect(e.piezas.find((p) => p.id === "diente-inf-0")!.tipo).toBe("lamina");
    expect(hay(e, /^branquia-\d-izq$/)).toBe(5);
    expect(hay(e, /^branquia-\d-der$/)).toBe(5);
    expect(hay(e, /^dorsal-[12]$/)).toBe(2);
    expect(hay(e, /^(pectoral|pelvica)-(izq|der)$/)).toBe(4);
    expect(hay(e, /^anal/)).toBe(0);
    expect(hay(e, /^copepodo-/)).toBe(2);
  });

  it("en forma humana: la cola en dos piernas con su lóbulo de la caudal, y dedos", () => {
    const e = ESCULTURA_SOMNIOSUS_HUMANO;
    expect(hay(e, /^lobulo-caudal-/)).toBe(2);
    expect(hay(e, /^pierna-/)).toBe(2);
    expect(hay(e, /^brazo-/)).toBe(2);
    expect(hay(e, /^dedo-/)).toBe(2 * 4);
  });
});
