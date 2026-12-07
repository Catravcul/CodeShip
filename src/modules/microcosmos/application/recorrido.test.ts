/**
 * Walking the three microcosms as she walks them (Berón 2026-12-07: «el microcosmos de Aristóteles parece ser el más
 * bugeado, no podía pasar por la entrada, en la biblio tampoco podía acercarme a la estantería»): every doorway is
 * crossed with the walk's own steps, every room is reached from outside and every piece of furniture has a free face to
 * stand at. The world tested is the one the scene walks (`academiaWorld(true, d)`), whichever microcosm was open before.
 */
import { afterAll, describe, expect, it } from "vitest";
import { blocked, BODY_RADIUS_M, placeAt, STEP_M, step, type Body, type WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import { academiaWorld, huella, K, usarMicrocosmos } from "./mundo";
import { ACADEMIA, LICEO, REPUBLICA } from "../data/microcosmos";
import type { MicroDatos } from "../data/tipos";
import type { Edificio, Muro } from "../data/academia";

const MICROS: readonly MicroDatos[] = [ACADEMIA, REPUBLICA, LICEO];
type R = { x0: number; x1: number; z0: number; z1: number };
const inRect = (r: R, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
const overlaps = (a: R, b: R) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;

/** Only what lies near a rectangle (world units), so a walk round one building is quick. */
function local(w: WalkWorld, r: R): WalkWorld {
  return { floors: w.floors.filter((f) => overlaps(f, r)), solids: w.solids.filter((s) => overlaps(s, r)), waters: w.waters.filter((v) => overlaps(v, r)) };
}

/** She walks from a to b in small steps; where she ends. */
function walkTo(w: WalkWorld, b: Body, x: number, z: number): Body {
  for (let i = 0; i < 400; i++) {
    const dx = x - b.x;
    const dz = z - b.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) break;
    const s = Math.min(0.1, d);
    b = step(w, b, { dx: (dx / d) * s, dz: (dz / d) * s });
  }
  return b;
}

/** Her body standing at (x, z) (world), on the highest floor at most `top` high. */
function standAt(w: WalkWorld, x: number, z: number, top: number): Body | undefined {
  for (const y of [top, ...w.floors.filter((f) => inRect(f, x, z) && f.y <= top).map((f) => f.y)].sort((a, b) => b - a)) {
    const b = placeAt(w, x, y + 0.01, z);
    if (b && !blocked(w, b.x, b.y, b.z)) return b;
  }
  return undefined;
}

/** Each doorway of a wall: its middle and the two points it joins (real metres), on either side of the wall. */
function doorways(m: Muro, e?: Edificio): { label: string; a: [number, number]; b: [number, number] }[] {
  return (m.gaps ?? []).map((gp) => {
    const mid = (gp.from + gp.to) / 2;
    const pt = (off: number): [number, number] => (m.axis === "x" ? [mid, m.at + off] : [m.at + off, mid]);
    // Inside a building, a metre in; outside it, two (past the steps up to a high floor).
    const off = (sgn: number) => {
      const [x, z] = pt(sgn * 0.01);
      return e && inRect(e, x, z) ? 1 : 2;
    };
    return { label: `${e?.id ?? "muro"} ${m.axis}@${m.at} [${gp.from}, ${gp.to}]`, a: pt(-off(-1)), b: pt(off(1)) };
  });
}

describe("walking the microcosms (Berón 2026-12-07)", () => {
  afterAll(() => usarMicrocosmos(ACADEMIA));

  it("the scene walks its own microcosm's world, whichever was open before", () => {
    usarMicrocosmos(ACADEMIA);
    const w = academiaWorld(false, LICEO);
    for (const e of LICEO.EDIFICIOS) expect(w.floors.some((f) => f.id === e.id), e.id).toBe(true);
    expect(w.floors.some((f) => f.id === "casa" && Math.abs(f.x0 - LICEO.EDIFICIOS.find((e) => e.id === "casa")!.x0 * K) < 1e-6)).toBe(true);
  });

  for (const D of MICROS)
    describe(D.nombre, () => {
      const w = academiaWorld(false, D);

      it("every floor higher than a step has steps up to it", () => {
        for (const e of D.EDIFICIOS) if (e.floor * K > STEP_M) expect(e.stairs?.length ?? 0, e.id).toBeGreaterThan(0);
      });

      it("every doorway and gate is crossed both ways, walking", () => {
        const all = [...D.EDIFICIOS.flatMap((e) => e.walls.map((m) => [m, e] as const)), ...D.PERIBOLO_MUROS.map((m) => [m, undefined] as const)];
        for (const [m, e] of all)
          for (const dw of doorways(m, e)) {
            const top = (e?.floor ?? 0) * K;
            const near = local(w, { x0: (Math.min(dw.a[0], dw.b[0]) - 4) * K, x1: (Math.max(dw.a[0], dw.b[0]) + 4) * K, z0: (Math.min(dw.a[1], dw.b[1]) - 4) * K, z1: (Math.max(dw.a[1], dw.b[1]) + 4) * K });
            for (const [p, q] of [[dw.a, dw.b], [dw.b, dw.a]] as const) {
              const from = standAt(near, p[0] * K, p[1] * K, top);
              expect(from, `${dw.label}: no se puede estar en (${p[0].toFixed(1)}, ${p[1].toFixed(1)})`).toBeDefined();
              const end = walkTo(near, from!, q[0] * K, q[1] * K);
              expect(Math.hypot(end.x - q[0] * K, end.z - q[1] * K), `${dw.label}: de (${p.join(", ")}) a (${q.join(", ")}) se queda en (${(end.x / K).toFixed(1)}, ${(end.z / K).toFixed(1)})`).toBeLessThan(0.2);
            }
          }
      });

      it("every room is reached from outside, and every piece of furniture has a free face to stand at", () => {
        const G = 0.5;
        for (const e of D.EDIFICIOS) {
          const M = 4 * K;
          const box = { x0: e.x0 * K - M, x1: e.x1 * K + M, z0: e.z0 * K - M, z1: e.z1 * K + M };
          const near = local(w, box);
          const nx = Math.floor((box.x1 - box.x0) / G);
          const nz = Math.floor((box.z1 - box.z0) / G);
          const at = (i: number, j: number) => [box.x0 + (i + 0.5) * G, box.z0 + (j + 0.5) * G] as const;
          // A cell may be stood in at more than one height (under a flight's side and on its step).
          const key = (i: number, j: number, y: number) => (i * nz + j) * 1000 + Math.round(y * 20);
          const seen = new Map<number, Body>();
          const queue: number[] = [];
          // Seeds: the open ground round the building.
          for (let i = 0; i < nx; i++)
            for (const j of [0, nz - 1]) {
              const [x, z] = at(i, j);
              const b = standAt(near, x, z, 0);
              if (b && b.y === 0) {
                seen.set(key(i, j, 0), b);
                queue.push(key(i, j, 0));
              }
            }
          while (queue.length) {
            const k = queue.pop()!;
            const b = seen.get(k)!;
            const cell = Math.floor(k / 1000);
            const i = Math.floor(cell / nz);
            const j = cell % nz;
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              const ii = i + di;
              const jj = j + dj;
              if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue;
              const [x, z] = at(ii, jj);
              const n = step(near, b, { dx: x - b.x, dz: z - b.z });
              if (Math.abs(n.x - x) > 1e-6 || Math.abs(n.z - z) > 1e-6) continue;
              const kk = key(ii, jj, n.y);
              if (seen.has(kk)) continue;
              seen.set(kk, n);
              queue.push(kk);
            }
          }
          const inside = [...seen.values()].filter((b) => Math.abs(b.y - e.floor * K) < 0.01 && inRect(e, b.x / K, b.z / K));
          for (const r of [...e.rooms, ...(e.courts ?? [])]) expect(inside.some((b) => inRect(r, b.x / K, b.z / K)), `${e.id}: no se llega a ${r.id}`).toBe(true);
          for (const c of e.things) {
            if (!c.solid) continue;
            const f = huella(c);
            const reach = BODY_RADIUS_M + G + 0.05;
            const ok = inside.some((b) => Math.hypot(Math.max(f.x0 * K - b.x, 0, b.x - f.x1 * K), Math.max(f.z0 * K - b.z, 0, b.z - f.z1 * K)) <= reach);
            expect(ok, `${e.id}: no se llega a ${c.id} (${c.label})`).toBe(true);
          }
        }
      }, 120_000);
    });
});
