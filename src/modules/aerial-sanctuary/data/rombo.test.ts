import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { hollowPlan, dropLimit } from "./montana";
import { FreeWalk } from "../application/free-walk";
import type { Body } from "../domain/walk";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { HOLLOW, NAVE, ceilingAt, floorAt, inHollow, lakeWaters } from "./montana";
import { FACE_SLANT, SGR_A, facePoint } from "./cielo-nave";
import { LOWER_HALF, NADIR, lowerFacePoint, lowerWallPoint, nadirPoint } from "./rombo";
import { hallHit, muralDiscs, muralPoint } from "./muros-nave";

/**
 * D17 (Berón 2026-12-09): «reemplaza la pirámide por un rombo… ahora pasará a tener también una [punta] igual hacia
 * abajo… mientras una punta tiene el sol mural de centro, la otra punta tendrá a Sagitario A*»; «quiero dar la impresión
 * de que dentro de la pirámide no hay un arriba ni abajo». D23: la mitad de abajo es agua transparente. D31: «cambia de
 * lado Sagitario A* con la Vía Láctea… el sistema solar usaría la punta baja para poner el Sol».
 */
describe("la nave es un rombo: la mitad de abajo, espejo de la de arriba (D17)", () => {
  it("el suelo es el techo reflejado en la superficie del lago: muros hasta −200 m y caras a ~52° hasta la punta de abajo", () => {
    expect(LOWER_HALF.waistY).toBe(0);
    expect(NAVE.nadirY).toBe(-NAVE.apexY);
    expect(NAVE.wallFootY).toBe(-NAVE.wallTopY);
    expect(floorAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.nadirY);
    expect(floorAt(HOLLOW.x + NAVE.half, HOLLOW.z)).toBe(NAVE.wallFootY);
    for (const [dx, dz] of [[100, 30], [-300, 200], [500, -620]] as const) expect(floorAt(HOLLOW.x + dx, HOLLOW.z + dz)).toBeCloseTo(-ceilingAt(HOLLOW.x + dx, HOLLOW.z + dz), 9);
    // Lo más bajo de la nave es su punta de abajo.
    expect(NAVE.bottomY).toBe(NAVE.nadirY);
  });

  it("dentro de la nave también bajo el agua, hasta la cara de abajo, y fuera de ella al otro lado", () => {
    expect(inHollow(HOLLOW.x, NAVE.nadirY + 5, HOLLOW.z)).toBe(true);
    expect(inHollow(HOLLOW.x + 600, -150, HOLLOW.z)).toBe(true);
    // Bajo la cara de abajo, a 600 m del centro, a −400 m: fuera (la cara está a ~−253 m).
    expect(inHollow(HOLLOW.x + 600, -400, HOLLOW.z)).toBe(false);
  });

  it("cada cara de abajo es la de arriba reflejada (para pintar sobre ella: T36)", () => {
    for (let face = 0; face < 4; face++)
      for (const [u, s] of [[0, 0], [200, 100], [-100, FACE_SLANT / 2], [0, FACE_SLANT]] as const) {
        const up = facePoint(face, u, s);
        const lo = lowerFacePoint(face, u, s);
        expect(lo.x).toBeCloseTo(up.x, 9);
        expect(lo.z).toBeCloseTo(up.z, 9);
        expect(lo.y).toBeCloseTo(-up.y, 9);
        expect(lo.y).toBeCloseTo(floorAt(lo.x, lo.z), 6);
      }
    // Su punta: la de abajo.
    const tip = lowerFacePoint(2, 0, FACE_SLANT);
    expect(tip.y).toBeCloseTo(NAVE.nadirY, 6);
    // Los muros de abajo, del lago al pie de las caras.
    const w = lowerWallPoint(1, 300, -120);
    expect(w.x).toBeCloseTo(HOLLOW.x + NAVE.half, 6);
    expect(w.y).toBe(-120);
  });

  it("un rayo desde el centro llega a las paredes y a la punta de abajo (los murales de T36 pueden pintarse allí)", () => {
    const down = hallHit({ x: 0, y: -1, z: 0 });
    expect(down.y).toBeCloseTo(NAVE.nadirY, 0);
    const side = hallHit({ x: 1, y: -0.2, z: 0 });
    expect(side.x).toBeCloseTo(HOLLOW.x + NAVE.half, 0);
    expect(side.y).toBeLessThan(0);
    const low = hallHit({ x: 0.3, y: -1, z: 0.2 });
    expect(low.y).toBeCloseTo(floorAt(low.x, low.z), 0);
  });
});

describe("el Sol en la punta de abajo, frente a Sagitario A* en la de arriba (D17, cambiados de punta con D31)", () => {
  it("el mural del Sol en el eje, en la punta de abajo; Sagitario A* en la de arriba", () => {
    const sun = muralPoint(muralDiscs().find((d) => d.id === "sol")!, 0, 0);
    expect(sun.x).toBeCloseTo(HOLLOW.x, 6);
    expect(sun.z).toBeCloseTo(HOLLOW.z, 6);
    expect(sun.y).toBeLessThan(NAVE.nadirY + 3);
    expect(SGR_A).toMatchObject({ x: HOLLOW.x, y: NAVE.apexY, z: HOLLOW.z });
    expect(SGR_A.source).toMatch(/GRAVITY/);
  });

  it("el mapa de abajo se mira desde el centro del lago: la punta en su centro, las caras dentro y los muros fuera (en lo oscuro)", () => {
    expect(NADIR.eye.y).toBe(LOWER_HALF.waistY);
    const c = nadirPoint({ x: HOLLOW.x, y: NAVE.nadirY, z: HOLLOW.z });
    expect(Math.hypot(c.x, c.y)).toBeLessThan(1e-9);
    for (let face = 0; face < 4; face++)
      for (const [u, s] of [[0, 0], [NAVE.half * 0.99, 1], [-300, 200]] as const) {
        const q = nadirPoint(lowerFacePoint(face, u, s));
        expect(Math.hypot(q.x, q.y)).toBeLessThanOrEqual(1);
      }
    const wall = nadirPoint(lowerWallPoint(0, 640, -20));
    expect(Math.hypot(wall.x, wall.y)).toBeGreaterThan(1);
    // Sin espejo: el muro norte (+z) arriba del mapa, el este (+x) a la derecha, como el de arriba (DOME).
    const n = nadirPoint(lowerFacePoint(2, 0, 100));
    expect(n.y).toBeGreaterThan(0.3);
    const e = nadirPoint(lowerFacePoint(1, 0, 100));
    expect(e.x).toBeGreaterThan(0.3);
  });
});

describe("el lago es la mitad de abajo, de agua transparente (D23)", () => {
  it("su superficie sigue al nivel de antes y su agua llena el rombo hasta cerca de la punta, sin salirse de sus caras", () => {
    const ws = lakeWaters();
    const top = ws.find((w) => w.id === "lago-montana")!;
    expect(top.yTop).toBe(HOLLOW.lakeTop);
    expect(top.yBottom).toBe(NAVE.wallFootY);
    for (const w of ws) {
      expect(w.id.startsWith("lago-montana")).toBe(true);
      for (const [x, z] of [[w.x0, w.z0], [w.x1, w.z0], [w.x0, w.z1], [w.x1, w.z1]] as const) expect(w.yBottom, w.id).toBeGreaterThanOrEqual(floorAt(x, z) - 1e-6);
    }
    // Sin huecos entre capas, y hasta cerca de la punta.
    const sorted = [...ws].sort((a, b) => b.yTop - a.yTop);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i]!.yTop).toBeCloseTo(sorted[i - 1]!.yBottom, 9);
    expect(sorted.at(-1)!.yBottom).toBeLessThan(NAVE.nadirY + 60);
  });
});

describe("sin quedarse atrapada en el agua (D14, D17): del borde del túnel al lago, hasta abajo y de vuelta", () => {
  const L = buildLayout(1);
  const index = new WalkIndex(L.world);
  const gate = hollowPlan(L).gates[0]!;
  const wall = HOLLOW.z - NAVE.half;
  const run = (b0: Body, s: number, i: { forward: number; yaw: number; pitch: number }, stop: (b: Body) => boolean): Body => {
    let b = b0;
    const walk = new FreeWalk((x, z) => index.near(x, z, b.y), { walk: 1.6, swim: 4, maxDrop: dropLimit }, i.yaw);
    for (let t = 0; t < s && !stop(b); t += 0.1) {
      const c = walk.carry(0.1, b);
      b = c.body;
      if (!c.busy) b = walk.move(0.1, b, { forward: i.forward, right: 0, yaw: i.yaw, pitch: i.pitch, run: false });
    }
    return b;
  };
  it("anda hasta el borde de su túnel y cae al agua (sin muelle: D14), sin límite de caída dentro", () => {
    const b = run({ x: gate.in.x, y: 0, z: wall - 4, motion: "gravedad", area: "" }, 20, { forward: 1, yaw: Math.PI, pitch: 0 }, (q) => q.motion === "agua");
    expect(b.motion).toBe("agua");
    expect(b.z).toBeGreaterThan(wall);
  });
  it("nada hacia abajo hasta la mitad de abajo, sin salirse de sus caras, y vuelve a la superficie y al túnel", () => {
    const start: Body = { x: gate.in.x, y: HOLLOW.lakeTop - 1.5, z: wall + 30, motion: "agua", area: "entrenamiento:lago" };
    const down = run(start, 120, { forward: 1, yaw: Math.PI, pitch: -1.2 }, (q) => q.y < -300);
    expect(down.motion).toBe("agua");
    expect(down.y).toBeLessThan(-300);
    expect(down.y).toBeGreaterThanOrEqual(floorAt(down.x, down.z) - 1e-6);
    const up = run(down, 200, { forward: 1, yaw: 0, pitch: 1.2 }, (q) => q.y > HOLLOW.lakeTop - 2);
    expect(up.y).toBeGreaterThan(HOLLOW.lakeTop - 2);
    // Swimming south to the tunnel's edge, she climbs out onto its floor.
    let b = run({ ...up, x: gate.in.x, z: wall + 8 }, 30, { forward: 1, yaw: 0, pitch: 0 }, (q) => q.motion === "gravedad");
    if (b.motion !== "gravedad") {
      const walk = new FreeWalk((x, z) => index.near(x, z, b.y), { walk: 1.6, swim: 1.2, maxDrop: dropLimit }, 0);
      walk.startClimb(b, 0);
      for (let t = 0; t < 4; t += 0.1) b = walk.carry(0.1, b).body;
    }
    expect(b.motion).toBe("gravedad");
    expect(b.y).toBeCloseTo(0, 1);
  });
});
