import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { hollowPlan, dropLimit, gateWallZ } from "./montana";
import { FreeWalk } from "../application/free-walk";
import type { Body } from "../domain/walk";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { HOLLOW, NAVE, RHOMBUS, ceilingAt, floorAt, inHollow, lakeWaters } from "./montana";
import { SGR_A } from "./cielo-nave";
import { ESFERA, NADIR, fromCentre, nadirPoint, sizes, sphereDir, spherePoint } from "./esfera";
import { hallHit } from "./muros-nave";
import { AGUJERO_NEGRO, CUERPOS } from "./centro-galactico";
import { BIOME_ISLAND, CORE_DEF, MOUNTAIN } from "./bioma-island";
import { ESCALA_NAVE } from "./tallas-nave";
import { heightAt } from "../domain/mountain";

/**
 * D36 (Berón 2026-12-10): «¿puedes cambiar el rombo a una esfera?». Sigue D23 (la mitad de abajo de agua transparente) y
 * D31 (Sagitario A* y la Vía Láctea arriba; el Sol y los planetas abajo).
 */
describe("la nave es una esfera con el lago en su ecuador (D36)", () => {
  it("su radio es el de las puntas del rombo: cabe el rombo entero (sus puntas y las esquinas de su base), y la superficie del lago sigue donde estaba", () => {
    // D146 (T110): ×3 the rhombus' points (data/tallas-nave.ts ESCALA_NAVE, the one parameter).
    expect(ESFERA.r).toBe(RHOMBUS.point * ESCALA_NAVE.factor);
    expect(ESFERA.r).toBe(3075);
    expect(ESFERA.centre).toEqual({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z });
    expect(ESFERA.waterY).toBe(HOLLOW.lakeTop);
    expect(Math.abs(ESFERA.waterY - ESFERA.centre.y)).toBeLessThan(1);
    const z = sizes();
    expect(z.rhombusApex).toBeLessThanOrEqual(z.sphere);
    expect(z.rhombusCorner).toBeLessThan(z.sphere);
    expect(z.rhombusCorner).toBeCloseTo(927, 0);
    expect(NAVE.waistY).toBe(0);
    expect(NAVE.apexY).toBe(ESFERA.r);
    expect(NAVE.nadirY).toBe(-ESFERA.r);
    for (const [dx, dz] of [[0, 0], [300, 200], [-600, 500], [1000, 0]] as const) {
      expect(ceilingAt(HOLLOW.x + dx, HOLLOW.z + dz)).toBeCloseTo(Math.sqrt(ESFERA.r ** 2 - dx * dx - dz * dz), 6);
      expect(floorAt(HOLLOW.x + dx, HOLLOW.z + dz)).toBeCloseTo(-Math.sqrt(ESFERA.r ** 2 - dx * dx - dz * dz), 6);
    }
  });

  it("contra la montaña de fuera: la nave es otra escena, más grande por dentro (como el rombo); no la toca ni la ve", () => {
    // The outside mountain: its summit 520 m over the sea, its pyramid 520 m a side. The rhombus already was 1280 m a side
    // and 2050 m point to point; the sphere, 2050 m across: inside it is bigger, as since 2026-11-28 («más ancho»).
    let summit = 0;
    for (let x = -800; x <= 800; x += 20) for (let z = -600; z <= 600; z += 20) summit = Math.max(summit, heightAt(MOUNTAIN.value, x, z));
    expect(summit).toBeLessThan(600);
    expect(sizes().diameter).toBeGreaterThan(2 * CORE_DEF.half);
    // Its scene, the sphere and its tunnels, is far from the mountain's island (over 6 km).
    const C = BIOME_ISLAND.centre.value;
    expect(Math.hypot(HOLLOW.x - C.x, HOLLOW.z - C.z) - NAVE.sceneHalf - 800).toBeGreaterThan(6000);
  });

  it("dentro de la esfera también bajo el agua, hasta su fondo, y fuera de ella al otro lado", () => {
    expect(inHollow(HOLLOW.x, NAVE.nadirY + 5, HOLLOW.z)).toBe(true);
    const k = ESFERA.r / 1025;
    expect(inHollow(HOLLOW.x + 600 * k, -150 * k, HOLLOW.z)).toBe(true);
    expect(inHollow(HOLLOW.x + 600 * k, -900 * k, HOLLOW.z)).toBe(false);
    expect(inHollow(HOLLOW.x + 800 * k, 700 * k, HOLLOW.z)).toBe(false);
  });

  it("un rayo desde el centro llega a la esfera en cualquier dirección (los murales y las órbitas se pintan allí)", () => {
    for (const [t, f] of [[0, 0], [45, 30], [90, 200], [135, 300], [180, 0]] as const) {
      const d = sphereDir(t, f);
      const h = hallHit(d);
      expect(fromCentre(h)).toBeCloseTo(ESFERA.r, 6);
      expect(spherePoint(d).x).toBeCloseTo(h.x, 6);
    }
    expect(hallHit({ x: 0, y: -1, z: 0 }).y).toBeCloseTo(NAVE.nadirY, 6);
  });
});

describe("Sagitario A* en el centro de la esfera, el Sol a su alrededor (D43, T50); su sitio en el mapa de arriba (D31, D36)", () => {
  it("D78: el agujero negro en el polo de abajo, opuesto al sitio de Sagitario A* en el mapa de la Vía Láctea de arriba; el Sol en el centro", () => {
    expect(AGUJERO_NEGRO.centro).toMatchObject({ x: ESFERA.centre.x, z: ESFERA.centre.z });
    expect(AGUJERO_NEGRO.centro.y).toBeLessThan(ESFERA.centre.y - 0.75 * ESFERA.r);
    expect(CUERPOS[0]!.id).toBe("sol");
    expect(SGR_A).toMatchObject({ x: HOLLOW.x, y: NAVE.apexY, z: HOLLOW.z });
    expect(SGR_A.source).toMatch(/GRAVITY/);
  });

  it("el mapa de abajo se mira desde el centro de la esfera: el polo en su centro, el borde a 80° de él (cerca del lago, en lo oscuro)", () => {
    expect(NADIR.eye).toEqual(ESFERA.centre);
    const c = nadirPoint({ x: HOLLOW.x, y: NAVE.nadirY, z: HOLLOW.z });
    expect(Math.hypot(c.x, c.y)).toBeLessThan(1e-9);
    expect(Math.hypot(...Object.values(nadirPoint(spherePoint(sphereDir(180 - 40, 70)))) as [number, number])).toBeCloseTo(0.5, 6);
    expect(Math.hypot(...Object.values(nadirPoint(spherePoint(sphereDir(95, 0)))) as [number, number])).toBeGreaterThan(1);
    // Sin espejo: el norte (+z) arriba del mapa, el este (+x) a la derecha, como el de arriba (DOME).
    expect(nadirPoint(spherePoint(sphereDir(150, 90))).y).toBeGreaterThan(0.3);
    expect(nadirPoint(spherePoint(sphereDir(150, 0))).x).toBeGreaterThan(0.3);
  });
});

describe("el agua es la esfera entera, transparente (D23, D36, D60)", () => {
  it("llena la esfera de polo a polo, sin salirse de ella, con las burbujas de aire que se le den", () => {
    const ws = lakeWaters();
    expect(ws.length).toBe(1);
    const w = ws[0]!;
    expect(w.yTop).toBe(NAVE.apexY);
    expect(w.yBottom).toBe(NAVE.nadirY);
    expect(w.ball).toEqual({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: ESFERA.r - 0.5 });
    const aire = [{ x: 0, y: 0, z: 0, r: 5 }];
    expect(lakeWaters(aire)[0]!.air).toBe(aire);
  });
});

describe("sin quedarse atrapada en el agua (D14, D36): del borde del túnel al lago, hasta abajo y de vuelta", () => {
  const L = buildLayout(1);
  const index = new WalkIndex(L.world);
  const gate = hollowPlan(L).gates[0]!;
  const wall = gateWallZ(gate.in.x);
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
  it("nada hacia abajo hasta la mitad de abajo, sin salirse de la esfera, y vuelve a la superficie y al túnel", () => {
    const start: Body = { x: gate.in.x, y: HOLLOW.lakeTop - 1.5, z: wall + 30, motion: "agua", area: "entrenamiento:lago" };
    const down = run(start, 120, { forward: 1, yaw: Math.PI, pitch: -1.2 }, (q) => q.y < -300);
    expect(down.motion).toBe("agua");
    expect(down.y).toBeLessThan(-300);
    expect(down.y).toBeGreaterThanOrEqual(floorAt(down.x, down.z) - 1e-6);
    expect(fromCentre(down)).toBeLessThan(ESFERA.r);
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
