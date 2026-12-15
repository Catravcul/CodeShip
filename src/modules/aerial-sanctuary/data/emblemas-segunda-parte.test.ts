import { describe, expect, it } from "vitest";
import { duracionCiclo, faltasFases, faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import {
  BORRON_FONDO, BORRON_REAL, FASES_BORRON, FASES_PALOMA, NIDO_BORRON, NIDO_PALOMA, PALOMA_REAL, RELOJ_BORRON, RELOJ_PALOMA,
  VIENTRE_BORRON, VIENTRE_PALOMA, larvasBorron, pichonPaloma,
} from "./emblemas-segunda-parte";
import { FOSA } from "./fondo-hadal";

/**
 * T128 (B1, B3): los vientres de los emblemas de la segunda parte, dibujados: el nido de la cornisa de la isla (la
 * paloma bravía) y el nido del fondo de la fosa (el pez borrón), con sus fases a ×776 (D145: dentro solo lo prenatal;
 * al nacer sale y crece fuera).
 */
const NIDOS = [
  { n: "paloma", v: VIENTRE_PALOMA, fases: FASES_PALOMA, reloj: RELOJ_PALOMA },
  { n: "borrón", v: VIENTRE_BORRON, fases: FASES_BORRON, reloj: RELOJ_BORRON },
] as const;

describe("T128: las fases de los nidos de la segunda parte", () => {
  it.each(NIDOS)("$n: sus fases cubren el ciclo de su vientre, cada una con lo que se ve y su fuente", ({ v, fases }) => {
    expect(faltasFases(fases, v.fin)).toEqual([]);
    for (const f of fases) {
      expect(f.nombre.length, f.id).toBeGreaterThan(3);
      expect(f.que.length, f.id).toBeGreaterThan(20);
      expect(f.fuente.source.length, f.id).toBeGreaterThan(10);
      // Una fase de dentro del nido es prenatal en todo su tramo; las de fuera, nacidas (D145).
      for (let i = 0; i <= 10; i++) {
        const k = f.desde + ((f.hasta - f.desde) * i) / 10.0001;
        expect(v.en(k).prenatal, `${f.id} k=${k}`).toBe(f.lugar === "vientre");
        expect(v.en(k).lugar, `${f.id} k=${k}`).toBe(f.lugar);
      }
    }
  });

  it.each(NIDOS)("$n: su reloj enseña el huevo, la eclosión despacio (≥ 8 s) y el crecimiento, en menos de 2 minutos", ({ v, fases, reloj }) => {
    expect(reloj[reloj.length - 1]!.hasta).toBe(v.fin);
    const s = duracionCiclo(reloj);
    expect(s).toBeGreaterThan(40);
    expect(s).toBeLessThan(120);
    const salir = fases.find((f) => f.lugar === "saliendo")!;
    let visto = 0;
    for (let t = 0; t < s; t += 0.05) if (kDeReloj(reloj, t) >= salir.desde && kDeReloj(reloj, t) < salir.hasta) visto += 0.05;
    expect(visto).toBeGreaterThanOrEqual(8);
    expect(faseEn(fases, kDeReloj(reloj, 1)).fase.lugar).toBe("vientre");
  });

  it("la paloma: el huevo de 39 mm (~30 m), el pichón que sale del nido a la repisa y crece hasta 256 m; luego vuela", () => {
    const P = PALOMA_REAL;
    expect(VIENTRE_PALOMA.en(5).largo).toBeCloseTo(P.huevoM.value * ESCALA_EMBLEMA);
    const inc = P.incubacionD.value;
    expect(pichonPaloma(inc - 1).visible).toBe(false);
    expect(pichonPaloma(inc + 0.01).camino).toBeLessThan(0.1);
    expect(pichonPaloma(inc + 0.49).camino).toBeGreaterThan(0.9);
    expect(pichonPaloma(inc + 5).camino).toBe(1);
    // Mientras sale no crece (D145); fuera crece hasta la talla de adulto.
    expect(pichonPaloma(inc + 0.4).largo).toBeCloseTo(pichonPaloma(inc + 0.01).largo);
    expect(pichonPaloma(inc + 0.5 + P.vuelaD.value - 0.01).largo).toBeCloseTo(P.largoM.value * ESCALA_EMBLEMA, -1);
    expect(pichonPaloma(inc + 0.5 + P.vuelaD.value + 1).vuelo).toBeGreaterThan(0);
    expect(pichonPaloma(VIENTRE_PALOMA.fin - 0.1).visible).toBe(false);
    // El nido cabe en la repisa de la cornisa, y el huevo en el nido; el pichón crecido, en la repisa.
    expect(NIDO_PALOMA.nidoR * 2).toBeLessThan(NIDO_PALOMA.nicho.ancho);
    expect(P.huevoM.value * ESCALA_EMBLEMA).toBeLessThan(NIDO_PALOMA.nidoR);
    expect(NIDO_PALOMA.repisa.ancho).toBeGreaterThan(P.largoM.value * ESCALA_EMBLEMA);
  });

  it("el borrón: miles de huevos rosados de ~3 m en su nido junto al adulto que lo guarda; las larvas salen nadando", () => {
    expect(NIDO_BORRON.huevos).toBeGreaterThanOrEqual(1000);
    expect(NIDO_BORRON.huevoM).toBeCloseTo(BORRON_REAL.huevoM.value * ESCALA_EMBLEMA);
    // Junto al adulto (a menos de su largo), sin tocarlo, en el fondo plano de la cuenca.
    const d = Math.hypot(NIDO_BORRON.x - BORRON_FONDO.x, NIDO_BORRON.z - BORRON_FONDO.z);
    expect(d).toBeLessThan(2 * BORRON_FONDO.r);
    expect(d).toBeGreaterThan(NIDO_BORRON.r + 0.15 * 2 * BORRON_FONDO.r);
    expect(Math.abs(NIDO_BORRON.z) + NIDO_BORRON.r).toBeLessThan(FOSA.fondoHalfZ);
    for (const c of FOSA.chimeneas) expect(Math.hypot(NIDO_BORRON.x - c.x, NIDO_BORRON.z - c.z)).toBeGreaterThan(NIDO_BORRON.r + 20);
    const ecl = BORRON_REAL.eclosionD.value;
    expect(larvasBorron(ecl - 1).sube).toBe(0);
    expect(larvasBorron(ecl + 0.25).sube).toBeGreaterThan(0);
    expect(larvasBorron(ecl + 0.25).sube).toBeLessThan(1);
    expect(larvasBorron(ecl + 3).sube).toBe(1);
    // El emblema, la que se queda: crece fuera hasta 233 m.
    expect(larvasBorron(VIENTRE_BORRON.fin - 0.01).largo).toBeCloseTo(BORRON_REAL.largoM.value * ESCALA_EMBLEMA, -1);
  });
});
