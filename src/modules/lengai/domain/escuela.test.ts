import { describe, expect, it } from "vitest";
import { PLANO_ESCUELA } from "../data/escuela-plano";
import { CENTRO_EN, LLANO_CENTRO } from "./centro-entrenamiento";
import { EDIFICIO_ESCUELA as E, SITIOS_ESCUELA } from "./escuela";
import { HOGARES_LENGAI } from "./hogares";
import { TERMITEROS, acacias, llano, lugar, roca, suelo, uCharca } from "./terreno";

type P2 = readonly [number, number];
/** Walks from a point towards others of the model's plan as Paseo does (steps of 10 cm, up to 45 cm of rise). */
function anda(desde: P2, y0: number, ...hasta: P2[]): { bx: number; by: number; y: number; parada: boolean } {
  let [bx, by] = desde;
  let y = y0;
  for (const [tx, ty] of hasta) {
    const n = Math.max(1, Math.ceil(Math.hypot(tx - bx, ty - by) / 0.1));
    const dx = (tx - bx) / n;
    const dy = (ty - by) / n;
    for (let i = 0; i < n; i++) {
      const p = E.aEscena(bx + dx, by + dy);
      const c = E.piso(p.x, p.z, y);
      const g = c === "pared" ? undefined : (c ?? suelo(p.x, p.z));
      if (g === undefined || g - y > 0.45) return { bx, by, y, parada: true };
      bx += dx;
      by += dy;
      y = g;
    }
  }
  return { bx, by, y, parada: false };
}
const donde = (f: { bx: number; by: number; y: number }): string => `parada en ${f.bx.toFixed(1)}, ${f.by.toFixed(1)} a ${f.y.toFixed(1)}`;
const senda = (id: string) => PLANO_ESCUELA.sendas.find((s) => s.id === id)!;
const recorre = (id: string, y: number, alReves = false) => {
  const pts = senda(id).pts.map(([x, y2]) => [x, y2] as P2);
  if (alReves) pts.reverse();
  return anda(pts[0]!, y, ...pts.slice(1));
};

describe("la escuela de la sabana", () => {
  it("no molesta a la flora ni a la fauna: en su claro no hay acacias, las jirafas pasan bajo sus pisos, lejos de los hogares y del otro edificio", () => {
    const { en, llano: ll } = E.sitio;
    // Berón 2026-12-21, «sigue el diseño tal cual»: la lámina pone la recepción a unos 6 m, no por encima de las acacias.
    for (const p of PLANO_ESCUELA.pisos) expect(p.z, p.id).toBeGreaterThan(6);
    for (const t of acacias()) expect(E.ocupa(t.x, t.z, t.copa)).toBe(false);
    for (const h of HOGARES_LENGAI) expect(Math.hypot(h.x - en.x, h.z - en.z), h.especie).toBeGreaterThan(ll.r + h.areaM);
    for (const t of TERMITEROS) expect(Math.hypot(t.x - en.x, t.z - en.z), t.id).toBeGreaterThan(ll.funde);
    expect(Math.hypot(CENTRO_EN.x - en.x, CENTRO_EN.z - en.z)).toBeGreaterThan(LLANO_CENTRO.funde + ll.funde);
    for (let a = 0; a < 24; a++)
      for (const r of [0, 14, 28, 42]) {
        const x = en.x + Math.cos(a) * r;
        const z = en.z + Math.sin(a) * r;
        expect(Math.abs(llano(x, z))).toBeLessThan(1e-9);
        expect(roca(x, z)).toBeUndefined();
        expect(uCharca(x, z)).toBeGreaterThan(1.35);
      }
    const patio = E.aEscena(E.sitio.patio.bx, E.sitio.patio.by);
    expect(lugar(patio.x, patio.z)).toBe("claro");
  });

  it("se sube andando desde la llanura hasta el observatorio", () => {
    let f = anda([-1.5, -40], 0, [-1.5, -21.5]);
    expect(f.parada, `al pie: ${donde(f)}`).toBe(false);
    for (const [id, piso] of [["entrada", "recepcion"], ["espiral", ""], ["subida", "aula"], ["ronda", ""], ["paseo", "biblioteca"], ["a-estudio", "estudio"], ["escalinata", "balcon"], ["a-lucernario", "lucernario"], ["al-observatorio", "observatorio"]] as const) {
      const pts = senda(id).pts;
      // From where the last one left her, over the floor to the next one's start.
      let ini = 0;
      if (id === "paseo") ini = pts.reduce((m, p, i) => (Math.hypot(p[0] - f.bx, p[1] - f.by) < Math.hypot(pts[m]![0] - f.bx, pts[m]![1] - f.by) ? i : m), 0);
      const p = PLANO_ESCUELA.pisos.find((q) => Math.abs(q.z - f.y) < 0.6 && Math.hypot(q.bx - f.bx, q.by - f.by) < q.r);
      const ruta: P2[] = [];
      if (p && Math.hypot(pts[ini]![0] - f.bx, pts[ini]![1] - f.by) > 4) {
        // Round the floor by its rim (or by its well), where there is always a way.
        const r = p.hueco ? p.hueco + 1.1 : p.r - 0.9;
        const a0 = Math.atan2(f.by - p.by, f.bx - p.bx);
        const a1 = Math.atan2(pts[ini]![1] - p.by, pts[ini]![0] - p.bx);
        for (const s of [1, -1]) {
          const da = s > 0 ? (a1 - a0 + Math.PI * 4) % (Math.PI * 2) : -((a0 - a1 + Math.PI * 4) % (Math.PI * 2));
          const arco = Array.from({ length: 41 }, (_, i): P2 => [p.bx + Math.cos(a0 + (da * i) / 40) * r, p.by + Math.sin(a0 + (da * i) / 40) * r]);
          if (!anda([f.bx, f.by], f.y, ...arco, [pts[ini]![0], pts[ini]![1]]).parada) {
            ruta.push(...arco);
            break;
          }
        }
      }
      f = anda([f.bx, f.by], f.y, ...ruta, ...pts.slice(ini).map((q): P2 => [q[0], q[1]]));
      expect(f.parada, `${id}: ${donde(f)}`).toBe(false);
      if (piso) expect(f.y, id).toBeCloseTo(PLANO_ESCUELA.pisos.find((q) => q.id === piso)!.z, 0);
    }
  });

  it("cada rampa, paseo y escalera se recorre en los dos sentidos", () => {
    for (const s of PLANO_ESCUELA.sendas) {
      const arriba = recorre(s.id, s.pts[0]![2]);
      expect(arriba.parada, `${s.id}: ${donde(arriba)}`).toBe(false);
      expect(arriba.y, s.id).toBeCloseTo(s.pts.at(-1)![2], 0);
      const abajo = recorre(s.id, s.pts.at(-1)![2], true);
      expect(abajo.parada, `${s.id} de vuelta: ${donde(abajo)}`).toBe(false);
      expect(abajo.y, s.id).toBeCloseTo(s.pts[0]![2], 0);
    }
  });

  it("ninguna rampa deja menos de 2,2 m de alto bajo lo que pasa por encima", () => {
    const techos = (bx: number, by: number, z: number, propia: string): number[] => [
      ...PLANO_ESCUELA.pisos.filter((p) => {
        const d = Math.hypot(bx - p.bx, by - p.by);
        if (d > p.r - 0.3 || d < p.hueco) return false;
        const corte = (p as { readonly corte?: readonly [number, number, number, number] }).corte;
        if (!corte) return true;
        const [r0, r1, a0, a1] = corte;
        const a = (((Math.atan2(by - p.by, bx - p.bx) - a0) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        return !(d > r0 && d < r1 && a < a1 - a0);
      }).map((p) => p.z),
      ...PLANO_ESCUELA.sendas.filter((s) => s.id !== propia).flatMap((s) => s.pts.filter((q) => Math.hypot(q[0] - bx, q[1] - by) < s.ancho / 2).map((q) => q[2])),
    ].filter((t) => t > z + 0.7);
    for (const s of PLANO_ESCUELA.sendas)
      for (const [x, y, z] of s.pts) for (const t of techos(x, y, z, s.id)) expect(t - z, `${s.id} en ${x}, ${y} a ${z}`).toBeGreaterThan(2.2);
  });

  it("de ningún piso se cae: la baranda para", () => {
    for (const p of PLANO_ESCUELA.pisos)
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const f = anda([p.bx + Math.cos(a) * (p.r - 1), p.by + Math.sin(a) * (p.r - 1)], p.z, [p.bx + Math.cos(a) * (p.r + 2), p.by + Math.sin(a) * (p.r + 2)]);
        expect(f.y, `${p.id} ${i}`).toBeGreaterThan(p.z - 2.5);
      }
  });

  it("cada sitio del Mapa está en un suelo donde cabe de pie y desde donde se puede andar", () => {
    for (const s of SITIOS_ESCUELA) {
      const c = E.piso(s.x, s.z, s.y);
      expect(c, s.id).not.toBe("pared");
      expect((c as number | undefined) ?? suelo(s.x, s.z), s.id).toBeCloseTo(s.y, 0);
      const { bx, by } = E.aPlano(s.x, s.z);
      const libres = Array.from({ length: 16 }, (_, i) => anda([bx, by], s.y, [bx + Math.cos((i * Math.PI) / 8), by + Math.sin((i * Math.PI) / 8)])).filter((f) => !f.parada);
      expect(libres.length, s.id).toBeGreaterThan(4);
    }
  });
});
