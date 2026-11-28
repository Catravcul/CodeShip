import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, NAVE, SHORE, ceilingAt, hollowPlan } from "./montana";
import { WALL_RESIDENCE } from "./residencia-pared";
import { GravityControl, gravWorld, qApply, type Field, type Quat, type Vec3 } from "../domain/gravity-control";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { model } from "@modules/sanctuary-one/data/catalog";

describe("La residencia en el muro norte de la nave (gravedad-s3.md, E17)", () => {
  const L = buildLayout(1.5);
  const res = hollowPlan(L).residencia;
  const wallZ = HOLLOW.z + NAVE.half;

  it("es un piso gigante sobre el muro, del suelo de la orilla al techo", () => {
    expect(res.board.y0).toBe(SHORE.y);
    expect(res.board.y1).toBeGreaterThan(ceilingAt(HOLLOW.x, wallZ - 1) - 1.5);
    expect(res.board.z1).toBeCloseTo(wallZ, 6);
    expect(res.up).toEqual({ x: 0, y: 0, z: -1 });
  });

  it("sus habitaciones son las del santuario 1 tal cual, en filas hasta arriba y sin pisarse", () => {
    expect(res.rooms.length).toBeGreaterThanOrEqual(WALL_RESIDENCE.cols * 15);
    for (const r of res.rooms) expect(model(r.model).id).toMatch(/^res-habitacion-/);
    const top = Math.max(...res.rooms.map((r) => r.origin.y));
    expect(res.board.y1 - top).toBeLessThan(15);
    const H = model("res-habitacion-1").size.z;
    for (let i = 0; i < res.rooms.length; i++)
      for (let j = i + 1; j < res.rooms.length; j++) {
        const a = res.rooms[i]!.origin;
        const b = res.rooms[j]!.origin;
        expect(Math.abs(a.x - b.x) >= 9 || Math.abs(a.y - b.y) >= H, `${res.rooms[i]!.id} ${res.rooms[j]!.id}`).toBe(true);
      }
    // Sanctuary 1's residents have their rooms; hers is a free one.
    expect(res.rooms.filter((r) => r.owner).length).toBeGreaterThan(20);
    expect(res.rooms.find((r) => r.id === res.bed.room)!.owner).toBeUndefined();
  });

  it("su cama está arriba en el muro: se duerme en ella (con su up) y su máquina se alcanza en 3D", () => {
    const bed = L.machines.find((m) => m.id === "residencia-cama")!;
    expect(bed.area).toBe("entrenamiento:residencia");
    expect(bed.y).toBeGreaterThan(20);
    expect(bed.up).toEqual(res.up);
    expect(bed.seat?.up).toEqual(res.up);
    expect(L.machines.find((m) => m.id === "residencia-sueno")?.reto).toBe("sueno");
    expect(L.areas.find((a) => a.id === "entrenamiento:residencia")?.reality).toBe("ficcion");
  });

  it("con el control gravitatorio se llega volando desde su estación y andando por el muro hasta la cama", () => {
    const idx = new WalkIndex(L.world);
    const roof: Field = { id: "techo", sign: -1, heightAt: (x, z) => ceilingAt(x, z) };
    const g = new GravityControl((p) => gravWorld(idx.near(p.x, p.z, p.y), roof), 1.4);
    const pad = L.graph.points.find((p) => p.id === "entrenamiento:residencia:estacion")!;
    const bed = L.machines.find((m) => m.id === "residencia-cama")!;
    g.toggle(true);
    expect(g.takeOff({ x: pad.x, y: pad.y, z: pad.z, motion: "gravedad", area: "entrenamiento:orilla" }, Math.PI)).toBe(true);
    const conj = (q: Quat): Quat => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });
    /** The camera yaw in her frame that points her at `t`. */
    const yawTo = (t: Vec3) => {
      const d = qApply(conj(g.q), { x: t.x - g.at.x, y: t.y - g.at.y, z: t.z - g.at.z });
      return Math.atan2(-d.x, -d.z);
    };
    let t = 0;
    // Up beside her room, then across to the wall a little under her bunk (it stands 3 m out of the wall: she lands on
    // the wall itself, not on the bunk's side), aiming at the bed's spot on the wall.
    const below = { x: bed.x, y: bed.y - 2, z: bed.z };
    for (; t < 60 && g.state === "vuelo" && g.at.y < below.y - 1; t += 0.05) g.step(0.05, { forward: 0, right: 0, yaw: 0, up: true, down: false });
    for (; t < 120 && g.state === "vuelo"; t += 0.05) g.step(0.05, { forward: 1, right: 0, yaw: yawTo(below), up: g.at.y < below.y - 0.5, down: g.at.y > below.y + 0.5 });
    expect(g.state).toBe("pared");
    console.log("DBG", JSON.stringify(g.at), JSON.stringify(g.up), JSON.stringify({ x: bed.x, y: bed.y, z: bed.z }), t);
    for (; t < 200 && Math.hypot(g.at.x - bed.x, g.at.y - bed.y, g.at.z - bed.z) > 1.5; t += 0.05) g.step(0.05, { forward: 1, right: 0, yaw: yawTo(bed), up: false, down: false });
    expect(Math.hypot(g.at.x - bed.x, g.at.y - bed.y, g.at.z - bed.z)).toBeLessThan(1.5);
    console.log("DBG2", JSON.stringify(g.at), JSON.stringify(g.up), t);
    expect(g.up.z).toBeCloseTo(-1, 3);
  });
});
