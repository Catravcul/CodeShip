import { describe, expect, it } from "vitest";
import type { EdificioArbol } from "@modules/lengai/domain/edificio-arbol";
import { SALAS_EN_SITIO } from "@modules/lengai/domain/salas-sitio";
import { EDIFICIOS_SABANA, llegadaSitio, planoDe, TRONCOS_SAB006, unirInteriores } from "./edificios";

/**
 * LOS EDIFICIOS POR DENTRO, UNIDOS AL EXTERIOR (settings.interioresUnidos; Berón 2026-12-27: «navegar por el edificio completo…
 * aplicar la regla del mínimo de separación en estos puentes y caminos… también sobre los demás edificios»): andando desde
 * la puerta se llega a todos los pisos y a todas las salas, con sus muebles puestos, y tres pasan juntos por cada camino.
 */
const G = 0.4;
const CUERPO = 0.2;
// (Three abreast take 2 m, docs/design/reglas.md §2.15: 0.9 m each side of the axis, less the plan's own cells of 0.2; and the rails.)
/** The roof of SAB-001's tower: an awning fills it, one does not go up. */
const SIN_SUBIDA = new Set(["terraza"]);

const suelo = (id: string, plano: EdificioArbol, bx: number, by: number, pies: number): number | "pared" => {
  const p = plano.aEscena(bx, by);
  if (id === "SAB-006" && pies < 60 && TRONCOS_SAB006.some((t) => Math.hypot(p.x - t.x, p.z - t.z) < t.r)) return "pared";
  return plano.piso(p.x, p.z, pies) ?? 0;
};

/** Where one gets from the building's door, a step of G at a time: «i,j» → the heights stood at there. */
function andado(id: string, plano: EdificioArbol, puerta: { readonly x: number; readonly z: number }): Map<string, number[]> {
  const o = plano.aPlano(puerta.x, puerta.z);
  const visto = new Map<string, number[]>();
  const cola: [number, number, number][] = [[Math.round(o.bx / G), Math.round(o.by / G), 0]];
  const cabe = (x: number, y: number, h: number): boolean => [[CUERPO, 0], [-CUERPO, 0], [0, CUERPO], [0, -CUERPO]].every(([u, v]) => suelo(id, plano, x + u!, y + v!, h + 0.05) !== "pared");
  while (cola.length) {
    const [i, j, h] = cola.pop()!;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const [x, y] = [(i + a) * G, (j + b) * G];
      if (h < 0.3 && Math.hypot(x - o.bx, y - o.by) > 75) continue;
      const s = suelo(id, plano, x, y, h);
      if (s === "pared" || Math.abs(s - h) > 0.44 || !cabe(x, y, s)) continue;
      const k = `${i + a},${j + b}`;
      const ya = visto.get(k) ?? visto.set(k, []).get(k)!;
      if (ya.some((q) => Math.abs(q - s) < 0.3)) continue;
      ya.push(s);
      cola.push([i + a, j + b, s]);
    }
  }
  return visto;
}
const pisado = (v: Map<string, number[]>, bx: number, by: number, z: number, cerca: number): boolean => {
  const n = Math.ceil(cerca / G);
  const [i0, j0] = [Math.round(bx / G), Math.round(by / G)];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * G <= cerca && v.get(`${i0 + i},${j0 + j}`)?.some((h) => Math.abs(h - z) < 0.25)) return true;
  return false;
};

/** Each way of a building as the points of its axis: its bridges, its walkways and its winding stairs. */
function caminos(plano: EdificioArbol): { readonly id: string; readonly ancho: number; readonly eje: readonly (readonly [number, number, number])[] }[] {
  const p = plano.plano;
  return [
    ...(p.sendas ?? []).map((s) => ({ id: s.id, ancho: s.ancho, eje: s.pts })),
    ...(p.puentes ?? []).map((b, i) => ({ id: `puente ${i}`, ancho: b.ancho, eje: Array.from({ length: 21 }, (_, k) => k / 20).map((t) => [b.p[0] + (b.q[0] - b.p[0]) * t, b.p[1] + (b.q[1] - b.p[1]) * t, b.p[2] + (b.q[2] - b.p[2]) * t - 4 * b.cae * t * (1 - t)] as const) })),
    ...(p.caracoles ?? []).map((c) => {
      const n = Math.ceil(c.vueltas * 36);
      return { id: c.id, ancho: c.r1 - c.r0, eje: Array.from({ length: n + 1 }, (_, k) => {
        const a = c.fin - (1 - k / n) * c.vueltas * 2 * Math.PI;
        const r = (c.r0 + c.r1) / 2;
        return [c.bx + Math.cos(a) * r, c.by + Math.sin(a) * r, c.z0 + ((c.z1 - c.z0) * k) / n] as const;
      }) };
    }),
  ];
}

describe("los edificios-árbol con el interior unido al exterior", () => {
  for (const e of EDIFICIOS_SABANA) {
    const id = e.sitio.id;
    const plano = planoDe(id)!;
    const salas = SALAS_EN_SITIO[id] ?? [];

    it(`${id}: andando desde la puerta se llega a cada piso y a cada sala`, () => {
      unirInteriores(true);
      const v = andado(id, plano, e.puertas[0]!);
      expect(plano.plano.pisos.filter((p) => !SIN_SUBIDA.has(p.id) && !pisado(v, p.bx, p.by, p.z, p.r)).map((p) => p.id)).toEqual([]);
      const sin = salas.filter((s) => {
        const l = llegadaSitio(plano, s);
        return !pisado(v, l.bx, l.by, s.z, 1);
      });
      expect(sin.map((s) => `${s.id} en ${s.piso}`)).toEqual([]);
    }, 60_000);

    it(`${id}: al llegar a una sala se tiene la vista abierta, sin un tronco delante`, () => {
      unirInteriores(true);
      const tapadas = salas.filter((q) => {
        const l = llegadaSitio(plano, q);
        const a = Math.atan2(l.mira.by - l.by, l.mira.bx - l.bx);
        return [0.5, 1, 1.5, 2, 2.5, 3].some((d) => suelo(id, plano, l.bx + Math.cos(a) * d, l.by + Math.sin(a) * d, q.z) === "pared");
      });
      expect(tapadas.map((q) => `${q.id} en ${q.piso}`)).toEqual([]);
    });

    it(`${id}: por sus puentes, caminos y escaleras pasan tres personas juntas`, () => {
      unirInteriores(true);
      const mal: string[] = [];
      for (const c of caminos(plano)) {
        if (c.ancho < 2.2 - 1e-6) mal.push(`${c.id}: ${c.ancho.toFixed(2)} m de ancho`);
        const total = c.eje.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - c.eje[i]![0], q[1] - c.eje[i]![1]), 0);
        let s = 0;
        for (let i = 1; i < c.eje.length; i++) {
          const [a, b] = [c.eje[i - 1]!, c.eje[i]!];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          s += l;
          const m = s - l / 2;
          if (l < 0.01 || m < 1 || m > total - 1 || (a[2] + b[2]) / 2 < 0.3) continue;
          const [x, y, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
          for (const k of [-0.9, -0.5, 0, 0.5, 0.9]) if (suelo(id, plano, x - ((b[1] - a[1]) / l) * k, y + ((b[0] - a[0]) / l) * k, z + 0.1) === "pared") mal.push(`${c.id}: algo a ${k} m del eje, a los ${m.toFixed(1)} m`);
        }
      }
      expect(mal).toEqual([]);
    });
  }
});
