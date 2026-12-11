import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { FreeWalk } from "../application/free-walk";
import type { Body } from "../domain/walk";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { dropLimit, hollowPlan, ISLAND_DROP_M } from "./montana";

/**
 * Off every floor of the hall's tree-buildings (edificios-y-pisos.md E13; Berón 2026-11-26: «los pisos no deben tener
 * paredes y debe ser posible tirarse por el borde», as in sanctuary 1's caidas.test.ts, whose buildings these are):
 * since D43 (T51) each floor is in a glass sphere: out of its door she falls (or flies); elsewhere its rim keeps her in.
 */
const L = buildLayout(1);
const plan = hollowPlan(L);
const index = new WalkIndex(L.world);

function run(y0: number, yaw: number, x: number, z: number): boolean {
  let y = y0;
  const walk = new FreeWalk((wx, wz) => index.near(wx, wz, y), { walk: 1.6, swim: 1.2, maxDrop: dropLimit }, yaw);
  let b: Body = { x, y: y0, z, motion: "gravedad", area: "" };
  for (let t = 0; t < 4; t += 0.1) {
    const c = walk.carry(0.1, b);
    b = c.body;
    y = b.y;
    if (b.y < y0 - 3) return true;
    if (!c.busy) b = walk.move(0.1, b, { forward: 1, right: 0, yaw, pitch: 0, run: true });
  }
  return false;
}

describe("se puede tirar desde los pisos de los edificios-árbol de la nave (E13)", () => {
  it("cada piso, en su esfera (D43): por la puerta se tira (y cae al lago o vuela); por el resto, el borde de cristal la para", () => {
    let fell = 0;
    for (const e of plan.esferas) {
      const land = plan.entradas.find((q) => q.id === e.def.id)!;
      const out = e.burbuja.puerta.out;
      // Facing out of the door (yaw: her forward is −sin, −cos).
      const yaw = Math.atan2(-out.x, -out.z);
      if (run(land.y, yaw, land.x, land.z)) fell++;
      else throw new Error(`${e.def.id}: no cae por su puerta`);
      // To the back, across the floor: the rim of glass keeps her in (she stays at the floor's height).
      expect(run(land.y, yaw + Math.PI, land.x - out.x * 3, land.z - out.z * 3), `${e.def.id} atrás`).toBe(false);
    }
    expect(fell).toBe(plan.esferas.length);
  }, 120_000);

  it("fuera de la montaña, del borde de una isla no se tira más de 10 m; dentro, hasta abajo", () => {
    const out: Body = { x: 0, y: 30, z: 0, motion: "gravedad", area: "x" };
    expect(dropLimit(out, { ...out, y: 0 })).toBe(ISLAND_DROP_M);
    const t = plan.s1.towers[0]!;
    const f = t.floors[0]!;
    expect(dropLimit({ x: f.rect.x0 + 1, y: f.y, z: f.rect.z0 + 1, motion: "gravedad", area: "" }, out)).toBe(Infinity);
  });
});
