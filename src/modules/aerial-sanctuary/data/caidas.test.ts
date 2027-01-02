import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { FreeWalk } from "../application/free-walk";
import type { Body } from "../domain/walk";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { dropLimit, hollowPlan, ISLAND_DROP_M } from "./montana";
import { moverAire } from "./agua-nave";

/**
 * Off every floor of the hall's tree-buildings (edificios-y-pisos.md E13; Berón 2026-11-26: «los pisos no deben tener
 * paredes y debe ser posible tirarse por el borde», as in sanctuary 1's caidas.test.ts, whose buildings these are):
 * since D43 (T51) each floor is in a sphere, and since D59 and D60 (T60) the sphere is a bubble of air in the ship's
 * water, with no rim: off its floor's edge, anywhere, she goes into the water and swims.
 */
const L = buildLayout(1);
const plan = hollowPlan(L);
const index = new WalkIndex(L.world);
// The solar system's bubbles of air, as the scene puts them (data/agua-nave.ts): the floors in the Sun breathe its air (D95).
moverAire(plan.aire, plan.aire.length, 0);

/** Running from (x, z) on a floor at y0 the way `yaw` for `s` seconds: where she ends. */
function runTo(y0: number, yaw: number, x: number, z: number, s = 8): Body {
  const walk = new FreeWalk((wx, wz) => index.near(wx, wz, b.y), { walk: 1.6, swim: 1.2, maxDrop: dropLimit }, yaw);
  let b: Body = { x, y: y0, z, motion: "gravedad", area: "" };
  for (let t = 0; t < s; t += 0.1) {
    const c = walk.carry(0.1, b);
    b = c.body;
    if (b.motion === "agua") return b;
    if (!c.busy) b = walk.move(0.1, b, { forward: 1, right: 0, yaw, pitch: 0, run: true });
  }
  return b;
}

/** Running from (x, z) on a floor at y0 the way `yaw`: into the water within `s` seconds? */
function run(y0: number, yaw: number, x: number, z: number, s = 4): boolean {
  let y = y0;
  const walk = new FreeWalk((wx, wz) => index.near(wx, wz, y), { walk: 1.6, swim: 1.2, maxDrop: dropLimit }, yaw);
  let b: Body = { x, y: y0, z, motion: "gravedad", area: "" };
  for (let t = 0; t < s; t += 0.1) {
    const c = walk.carry(0.1, b);
    b = c.body;
    y = b.y;
    if (b.motion === "agua") return true;
    if (!c.busy) b = walk.move(0.1, b, { forward: 1, right: 0, yaw, pitch: 0, run: true });
  }
  return false;
}

describe("se puede tirar desde los pisos de los edificios-árbol de la nave (E13)", () => {
  it("cada piso, en su burbuja (D43, D59, D60): hacia el centro sale al agua y nada; hacia atrás también, sin borde que la pare", () => {
    let fell = 0;
    for (const e of plan.esferas) {
      const land = plan.entradas.find((q) => q.id === e.def.id)!;
      const out = e.burbuja.puerta.out;
      // Facing the middle, where the landing looks (yaw: her forward is −sin, −cos).
      const yaw = Math.atan2(-out.x, -out.z);
      // D126 (T98): a floor in a sphere of the solar system stands on its own glass in the sphere's air (no terraces): off
      // its edge she drops, onto the glass of a floor under it or into the water at the sphere's bottom.
      if (e.def.esfera !== undefined) {
        const end = runTo(land.y, yaw, land.x, land.z);
        expect(end.motion === "agua" || end.y < land.y - 3, `${e.def.id}: ${end.motion} ${end.y.toFixed(1)}`).toBe(true);
        fell++;
        continue;
      }
      if (run(land.y, yaw, land.x, land.z)) fell++;
      else throw new Error(`${e.def.id}: no sale al agua hacia el centro`);
      // To the back, across the floor and its furniture's way round: a long run; if a wall of its own stops her, well.
      const back = { x: e.burbuja.c.x - out.x * (Math.hypot(land.x - e.burbuja.c.x, land.z - e.burbuja.c.z) - 2), z: e.burbuja.c.z - out.z * (Math.hypot(land.x - e.burbuja.c.x, land.z - e.burbuja.c.z) - 2) };
      if (index.near(back.x, back.z, land.y).floors.some((f) => back.x >= f.x0 && back.x <= f.x1 && back.z >= f.z0 && back.z <= f.z1 && Math.abs(f.y - land.y) < 0.1)) expect(run(land.y, yaw + Math.PI, back.x, back.z), `${e.def.id} atrás`).toBe(true);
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
