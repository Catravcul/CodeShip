import { describe, expect, it } from "vitest";
import { CARACOLES_CENTRO, PISOS_CENTRO, PUENTES_CENTRO } from "../data/centro-plano";
import { CENTRO_EN, LLANO_CENTRO, PATIO_CENTRO, SITIOS_CENTRO, aEscena, aPlano, ocupaCentro, pisoCentro } from "./centro-entrenamiento";
import { HOGARES_LENGAI } from "./hogares";
import { acacias, llano, lugar, roca, suelo, uCharca } from "./terreno";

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
const piso = (id: string) => PISOS_CENTRO.find((p) => p.id === id)!;
/** Up a winding stair, round its middle line, from `t` turns before its end. */
function sube(id: string, y0: number, vueltas: number): ReturnType<typeof anda> {
  const c = CARACOLES_CENTRO.find((q) => q.id === id)!;
  const r = (c.r0 + c.r1) / 2 + 0.2;
  const n = Math.round(vueltas * 40);
  const en = (i: number): [number, number] => {
    const a = c.fin - 0.03 - vueltas * Math.PI * 2 * (1 - i / n);
    return [c.bx + Math.cos(a) * r, c.by + Math.sin(a) * r];
  };
  return anda(en(0), y0, ...Array.from({ length: n }, (_, i) => en(i + 1)));
}

describe("el centro de entrenamiento de la sabana", () => {
  it("su plano va y vuelve a la escena", () => {
    for (const [bx, by] of [[0, 0], [30, -25], [-26, 16]] as const) {
      const e = aEscena(bx, by);
      const p = aPlano(e.x, e.z);
      expect(p.bx).toBeCloseTo(bx, 6);
      expect(p.by).toBeCloseTo(by, 6);
    }
  });

  it("no molesta a la flora ni a la fauna: todo se pisa por encima de la acacia más alta, y debajo sigue la sabana", () => {
    const alta = Math.max(...acacias().map((t) => t.alto));
    for (const p of PISOS_CENTRO) expect(p.z - alta, p.id).toBeGreaterThan(3);
    for (const t of acacias()) expect(ocupaCentro(t.x, t.z, t.copa)).toBe(false);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - CENTRO_EN.x, h.z - CENTRO_EN.z), h.especie).toBeGreaterThan(LLANO_CENTRO.r + h.areaM);
    for (let a = 0; a < 24; a++)
      for (const r of [0, 14, 28, 43]) {
        const x = CENTRO_EN.x + Math.cos(a) * r;
        const z = CENTRO_EN.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
      }
    const patio = aEscena(PATIO_CENTRO.bx, PATIO_CENTRO.by);
    expect(lugar(patio.x, patio.z)).toBe("claro");
    const centro = aEscena(0, 0);
    expect(lugar(centro.x, centro.z)).not.toBe("claro");
  });

  it("se sube andando desde la llanura por el caracol del árbol del sur", () => {
    // In from the yard, behind the first step.
    const c = CARACOLES_CENTRO.find((q) => q.id === "acceso")!;
    const a = c.fin - 5.4 * Math.PI * 2;
    const llega = anda([0, -46], 0, [c.bx + Math.cos(a) * 8, c.by + Math.sin(a) * 8], [c.bx + Math.cos(a) * 3, c.by + Math.sin(a) * 3]);
    expect(llega.parada, `no llega al pie: ${llega.bx.toFixed(1)}, ${llega.by.toFixed(1)}`).toBe(false);
    const f = sube("acceso", 0, 5.4);
    expect(f.parada, `parada a ${f.y.toFixed(1)} m en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)}`).toBe(false);
    expect(f.y).toBeCloseTo(25, 0);
    // Off it and over the bridge onto the platform.
    const g = anda([f.bx, f.by], f.y, [0, -21.5], [0, -9]);
    expect(g.parada, `parada en ${g.bx.toFixed(1)}, ${g.by.toFixed(1)}`).toBe(false);
  });

  it("cada puente se cruza de una cubierta a la otra", () => {
    for (const { de, a, p, q } of PUENTES_CENTRO) {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L] as const;
      const f = anda([p[0] - u[0] * 0.7, p[1] - u[1] * 0.7], piso(de).z, [q[0] + u[0] * 0.7, q[1] + u[1] * 0.7]);
      expect(f.parada, `${de}-${a}: parada en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)} a ${f.y.toFixed(1)}`).toBe(false);
      expect(f.y, `${de}-${a}`).toBeCloseTo(piso(a).z, 0);
    }
  });

  it("los caracoles llevan a las plantas altas, y arriba y abajo se sale a su suelo", () => {
    for (const c of CARACOLES_CENTRO.filter((q) => q.id !== "acceso")) {
      const abajo = PISOS_CENTRO.find((p) => Math.abs(p.z - c.z0) < 0.1 && Math.hypot(p.bx - c.bx, p.by - c.by) < p.r + 3)!;
      const arriba = PISOS_CENTRO.find((p) => Math.abs(p.z - c.z1) < 0.01 && Math.hypot(p.bx - c.bx, p.by - c.by) < p.r + 3)!;
      const f = sube(c.id, abajo.z, c.vueltas - 0.02);
      expect(f.parada, `${c.id}: parada a ${f.y.toFixed(1)} en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)}`).toBe(false);
      expect(f.y, c.id).toBeCloseTo(arriba.z, 0);
      const radial = (r: number, da = 0): [number, number] => [c.bx + Math.cos(c.fin + da) * r, c.by + Math.sin(c.fin + da) * r];
      const sale = anda([f.bx, f.by], f.y, radial(c.r1 + 1, -0.1));
      expect(sale.parada, `${c.id}: no sale arriba, ${sale.bx.toFixed(1)}, ${sale.by.toFixed(1)}`).toBe(false);
      const entra = anda(radial(c.r1 + 1, 0.15), abajo.z, radial(c.r1 - 0.5, 0.15));
      expect(entra.parada, `${c.id}: no entra abajo, ${entra.bx.toFixed(1)}, ${entra.by.toFixed(1)}`).toBe(false);
    }
  });

  it("de ninguna cubierta se cae: la baranda para", () => {
    for (const p of PISOS_CENTRO)
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r0 = p.r - 1;
        const f = anda([p.bx + Math.cos(a) * r0, p.by + Math.sin(a) * r0], p.z, [p.bx + Math.cos(a) * (p.r + 2), p.by + Math.sin(a) * (p.r + 2)]);
        expect(f.y, `${p.id} ${i}`).toBeGreaterThan(p.z - 2.5);
      }
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie y desde donde se puede andar", () => {
    for (const s of SITIOS_CENTRO) {
      const c = pisoCentro(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
      const { bx, by } = aPlano(s.x, s.z);
      const libres = Array.from({ length: 16 }, (_, i) => anda([bx, by], s.y, [bx + Math.cos((i * Math.PI) / 8), by + Math.sin((i * Math.PI) / 8)])).filter((f) => !f.parada);
      expect(libres.length, s.id).toBeGreaterThan(4);
    }
  });
});
