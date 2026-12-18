import { describe, expect, it } from "vitest";
import { CENTRO_EN, CLARO_CENTRO, MEDIDAS_CENTRO, PABELLONES_CENTRO, SITIOS_CENTRO, aEscena, aPlano, enClaro, pisoCentro } from "./centro-entrenamiento";
import { HOGARES_LENGAI } from "./hogares";
import { acacias, altoHierba, llano, lugar, roca, suelo, uCharca } from "./terreno";

/** Walks from a point towards others of the model's plan as Paseo does (steps of 10 cm, up to 45 cm of rise). */
function anda(desde: [number, number], y0: number, ...hasta: [number, number][]): { bx: number; by: number; y: number; parada: boolean } {
  let [bx, by] = desde;
  let y = y0;
  for (const [tx, ty] of hasta) {
    const n = Math.ceil(Math.hypot(tx - bx, ty - by) / 0.1);
    const dx = (tx - bx) / n;
    const dy = (ty - by) / n;
    for (let i = 0; i < n; i++) {
      const p = aEscena(bx + dx, by + dy);
      const c = pisoCentro(p.x, p.z, y);
      const g = c === "pared" ? undefined : (c ?? suelo(p.x, p.z));
      if (g === undefined || g - y > 0.45) return { bx, by, y, parada: true };
      bx += dx;
      by += dy;
      y = g;
    }
  }
  return { bx, by, y, parada: false };
}
const arriba = MEDIDAS_CENTRO.plataformaM;

describe("el centro de entrenamiento de la sabana", () => {
  it("su plano va y vuelve a la escena", () => {
    for (const [bx, by] of [[0, 0], [14, -4.9], [-3, 15]] as const) {
      const e = aEscena(bx, by);
      const p = aPlano(e.x, e.z);
      expect(p.bx).toBeCloseTo(bx, 6);
      expect(p.by).toBeCloseTo(by, 6);
    }
  });

  it("su claro es llano y está libre: ni acacias, ni roca, ni agua, ni hierba, ni el hogar de nadie", () => {
    for (let a = 0; a < 24; a++)
      for (const r of [0, 8, 16, CLARO_CENTRO.r - 0.5]) {
        const x = CENTRO_EN.x + Math.cos(a) * r;
        const z = CENTRO_EN.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
        expect(lugar(x, z)).toBe("claro");
        expect(altoHierba(lugar(x, z), 1)).toBe(0);
      }
    for (const t of acacias()) expect(Math.hypot(t.x - CENTRO_EN.x, t.z - CENTRO_EN.z) - t.copa).toBeGreaterThan(CLARO_CENTRO.r);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - CENTRO_EN.x, h.z - CENTRO_EN.z), h.especie).toBeGreaterThan(CLARO_CENTRO.r + h.areaM);
  });

  it("se sube andando por la escalera y por los puentes se llega a las tres salas", () => {
    const pie: [number, number] = [0, -14];
    const entrada = anda(pie, 0, [0, -4]);
    expect(entrada.parada).toBe(false);
    expect(entrada.y).toBeCloseTo(arriba, 0);
    // Out by the bay on each side, then along the bridge.
    const rutas: Record<string, [number, number][]> = {
      yoga: [[0, -2], [2.2, 2.5], [0.8, 4.8], [0, 6], [0, 12]],
      gimnasio: [[-2, -1], [-5, 0], [-6.4, -1.2], [-6.6, -2.31], [-11, -3.85]],
      marciales: [[2, -1], [5, 0], [6.4, -1.2], [6.6, -2.31], [11, -3.85]],
    };
    for (const [id, ruta] of Object.entries(rutas)) {
      const f = anda(pie, 0, [0, -4], ...ruta);
      expect(f.parada, `${id}: parada en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)}`).toBe(false);
      const p = PABELLONES_CENTRO.find((q) => q.id === id)!;
      expect(Math.hypot(f.bx - p.bx, f.by - p.by), id).toBeLessThan(p.r);
      expect(f.y, id).toBeCloseTo(arriba, 0);
    }
  });

  it("de las plataformas, los puentes y la escalera no se cae: la baranda para", () => {
    for (const p of PABELLONES_CENTRO)
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const f = anda([p.bx, p.by], arriba + 0.05, [p.bx + Math.cos(a) * (p.r + 1.6), p.by + Math.sin(a) * (p.r + 1.6)]);
        expect(f.y, `${p.id} ${i}`).toBeGreaterThan(2.5);
      }
    expect(anda([0, 8.5], arriba + 0.05, [3, 8.5]).parada).toBe(true);
    expect(anda([0, -9], 2.9, [3, -9]).parada).toBe(true);
  });

  it("bajo la plataforma se anda entre los vestuarios, sin subir de golpe", () => {
    const f = anda([0, 11], 0, [0, 3.2]);
    expect(f.parada).toBe(false);
    expect(f.y).toBeLessThan(0.2);
    const e = aEscena(6.1 * Math.cos(Math.PI / 8), 6.1 * Math.sin(Math.PI / 8));
    expect(pisoCentro(e.x, e.z, 0)).toBe("pared");
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie", () => {
    for (const s of SITIOS_CENTRO) {
      const c = pisoCentro(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
    }
  });
});
