import { describe, expect, it } from "vitest";
import { buildLayout, roomSize as sizeOf } from "./layout";
import { carpetRoute, Grid, obstaclesOf, STATION_PAD } from "@modules/sanctuary-one/data/alfombras";
import { buildTowers } from "@modules/sanctuary-one/data/layout";
import { TOWERS, WATER_Y } from "@modules/sanctuary-one/data/site";
import { CENTRE_FREE_M, GATE_TUNNEL, LIP_M, RING_TOP_M, isHallLake, GIANT, HOLLOW, HOLLOW_INSIDE, NAVE, SPECIAL_FLOOR, ceilingAt, colossalTrees, MARCO, towerRafts, flightTouches, flightWorld, gateWallZ, hollowPlan, specialFloorPlan, sphereAt, sphereRing, sphereRingHigh } from "./montana";
import { BIOME_ISLAND, CORE_DEF, GATE_H_M, GATE_HALF_M, GATE_PASSAGE, LARGEST_S3_ANIMAL, MOUNTAIN, PORTAL, gates } from "./bioma-island";
import { heightAt } from "../domain/mountain";
import { CAMPUS_IN_S1 } from "./campus";
import { NEEDED as S1_DOOR, PASSAGE } from "@modules/sanctuary-one/data/paso";
import { blocked, placeAt, step } from "../domain/walk";
import { shortestWay } from "../domain/route";
import { pupaSolid } from "./pupa-abeja";
import { CEDRO_PARED, blockFrame, fibonacciDirs, inBlock, wallSpacing } from "./arboles-colosales";

for (const k of [1, 1.5]) {
  describe(`La nave dentro de la montaña a escala ${k} (montana-hueca.md)`, () => {
    const L = buildLayout(k);
    const plan = hollowPlan(L);

    it("de pie en la raíz de un árbol colosal (su estación del pie), el cartel dice «Raíz de …» (PX-49; sin la base negra de los árboles-edificio)", () => {
      for (const t of TOWERS) {
        const a = L.areas.find((q) => q.id === `entrenamiento:${t.id}:pie`)!;
        expect(a, t.id).toBeDefined();
        const p = L.graph.points.find((q) => q.id === a.point)!;
        const on = placeAt(L.world, p.x, p.y, p.z);
        expect(on?.area, `${t.id}: ${a.point}`).toBe(a.id);
      }
      for (const t of TOWERS) expect(L.areas.find((q) => q.id === `entrenamiento:${t.id}:pie`)!.label).toMatch(/^Raíz de /);
      expect(L.world.floors.some((f) => f.area.startsWith("base:") || f.area.startsWith("raiz:"))).toBe(false);
    });

    it("es otra escena: una esfera más ancha que la montaña (D36), su mitad de abajo de agua transparente bajo el lago y lejos de todas las islas", () => {
      expect(2 * NAVE.r).toBeGreaterThan(2 * CORE_DEF.half);
      expect(NAVE.bottomY).toBe(NAVE.nadirY);
      expect(NAVE.apexY - NAVE.waistY).toBe(NAVE.r);
      expect(NAVE.waistY - NAVE.nadirY).toBe(NAVE.r);
      const lakes = L.world.waters.filter((w) => isHallLake(w.id));
      expect(lakes.length).toBe(1);
      expect(lakes[0]!.yTop).toBe(WATER_Y);
      expect(lakes[0]!.yBottom).toBe(NAVE.nadirY);
      expect(lakes[0]!.ball).toMatchObject({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z });
      for (const i of L.islands) {
        if (i.id === "entrenamiento") continue;
        const d = Math.max(Math.max(i.rect.x0 - HOLLOW.x, HOLLOW.x - i.rect.x1, 0), Math.max(i.rect.z0 - HOLLOW.z, HOLLOW.z - i.rect.z1, 0));
        expect(d, i.id).toBeGreaterThan(NAVE.sceneHalf + 2000);
      }
    });

    it("las compuertas dejan pasar al mayor animal con 2 m a cada lado y por encima, nunca menores que la puerta de un tronco del santuario 1", () => {
      expect(LARGEST_S3_ANIMAL.x).toBeGreaterThan(1);
      expect(2 * GATE_HALF_M).toBeGreaterThanOrEqual(LARGEST_S3_ANIMAL.x + 2 * PASSAGE.beside);
      expect(GATE_H_M).toBeGreaterThanOrEqual(LARGEST_S3_ANIMAL.y + PASSAGE.over);
      expect(GATE_PASSAGE.w).toBeGreaterThanOrEqual(S1_DOOR.w);
      expect(GATE_H_M).toBeGreaterThanOrEqual(S1_DOOR.h);
    });

    it("cada compuerta une su lado de fuera (en la cara sur) con su túnel de dentro, que tiene estación de alfombras en su borde (D14)", () => {
      expect(plan.gates.length).toBe(gates().length);
      for (const g of plan.gates) {
        const out = L.graph.points.find((p) => p.id === g.out.point)!;
        const inn = L.graph.points.find((p) => p.id === g.in.point)!;
        expect(out.gate).toBe(g.id);
        expect(inn.gate).toBe(g.id);
        expect(L.graph.links.some(([a, b]) => (a === out.id && b === inn.id) || (a === inn.id && b === out.id))).toBe(true);
        expect(Math.max(Math.abs(inn.x - HOLLOW.x), Math.abs(inn.z - HOLLOW.z))).toBeLessThan(NAVE.sceneHalf);
        expect(Math.hypot(out.x - HOLLOW.x, out.z - HOLLOW.z)).toBeGreaterThan(5000);
        expect(plan.stations.some((s) => s.id === `entrenamiento:compuerta-${g.id}:tunel:alfombras` && s.reach === "santuario")).toBe(true);
      }
      // From the helipad outside, «Ir» reaches the hall through the south gate.
      const way = shortestWay(L.graph, L.start, plan.gates[0]!.in.point)!;
      expect(way.some((p) => p.gate === "sur")).toBe(true);
    });

    it("cada compuerta, a ras del suelo donde se llega andando y en una cara de la montaña, no en el aire (Berón 2026-12-07)", () => {
      const C = BIOME_ISLAND.centre.value;
      for (const g of plan.gates) {
        const lx = g.out.x - C.x;
        const lz = g.out.z - C.z;
        // Her sill is the ground in front of it.
        expect(Math.abs(heightAt(MOUNTAIN.value, lx, lz - 4) - g.out.y), g.id).toBeLessThan(0.6);
        // Behind the leaf's headwall the mountain stands over the whole opening.
        const face = lz + 1.5 + PORTAL.face;
        for (const dx of [-GATE_HALF_M, 0, GATE_HALF_M]) expect(heightAt(MOUNTAIN.value, lx + dx, face + PORTAL.depth / 2 + 1), `${g.id} ${dx}`).toBeGreaterThan(g.out.y + GATE_H_M);
        // Its headwall holds the leaf: as wide as the opening and over it.
        const wall = L.blocks.find((q) => q.look === "portal-compuerta" && q.x0 <= g.out.x - GATE_HALF_M && q.x1 >= g.out.x + GATE_HALF_M && Math.abs(q.z0 - (C.z + face)) < 0.01);
        expect(wall, g.id).toBeDefined();
        expect(wall!.y1).toBeGreaterThan(g.out.y + GATE_H_M);
        expect(wall!.z1 - wall!.z0).toBeGreaterThanOrEqual(PORTAL.depth);
      }
    });

    it("tras cada compuerta, un túnel andable y con su luz, del paso de la compuerta hasta su borde sobre el lago, sin muelle (Berón 2026-12-07; D14)", () => {
      for (const g of plan.gates) {
        const wallZ = gateWallZ(g.in.x);
        // Its mouth meets the sphere: its far side on it, its near side at most ~2,5 m past it (D36).
        expect(Math.hypot(Math.abs(g.in.x - HOLLOW.x) + GATE_HALF_M, wallZ - HOLLOW.z)).toBeCloseTo(NAVE.r, 6);
        expect(Math.hypot(Math.abs(g.in.x - HOLLOW.x) - GATE_HALF_M, wallZ - HOLLOW.z)).toBeGreaterThan(NAVE.r - 3);
        const tunnel = L.areas.find((a) => a.id === `entrenamiento:compuerta-${g.id}:tunel`);
        expect(tunnel, g.id).toBeDefined();
        expect(wallZ - g.in.z).toBeGreaterThan(GATE_TUNNEL.value.length - 4);
        expect(Math.max(Math.abs(g.in.x - HOLLOW.x), Math.abs(g.in.z - HOLLOW.z))).toBeLessThan(NAVE.sceneHalf);
        // Walking north from the leaf she comes to its edge over the lake (the hall's wall is open there): no dock, the water.
        let b = placeAt(L.world, g.in.x, g.in.y, g.in.z)!;
        expect(b.area).toBe(tunnel!.id);
        for (let i = 0; i < 200 && b.z < wallZ + 6; i++) b = step(L.world, b, { dx: 0, dz: 0.5 });
        expect(b.z, g.id).toBeGreaterThanOrEqual(wallZ + 6);
        expect(b.motion, g.id).toBe("agua");
        expect(L.world.floors.some((f) => f.area.endsWith(":muelle") && f.area.startsWith("entrenamiento:compuerta-")), g.id).toBe(false);
        expect(L.world.floors.filter((f) => f.area === tunnel!.id).every((f) => f.z1 <= wallZ + LIP_M + 1e-6), g.id).toBe(true);
        // Its roof over the passage (E14: the largest animal + 2 m) and its lamps along it.
        const mid = { x: g.in.x, z: (g.in.z + wallZ) / 2 };
        const roof = L.world.solids.find((q) => q.x0 <= mid.x && q.x1 >= mid.x && q.z0 <= mid.z && q.z1 >= mid.z && q.y0 >= GATE_PASSAGE.h && q.y0 < GATE_H_M + 2);
        expect(roof, g.id).toBeDefined();
        for (const dx of [-GATE_HALF_M - 0.5, GATE_HALF_M + 0.5]) expect(L.world.solids.some((q) => q.x0 <= g.in.x + dx && q.x1 >= g.in.x + dx && q.z0 <= mid.z && q.z1 >= mid.z && q.y0 <= 1 && q.y1 >= GATE_H_M), `${g.id} pared ${dx}`).toBe(true);
        const lamps = L.blocks.filter((q) => q.look === "luz-tunel" && q.x0 >= g.in.x - GATE_HALF_M && q.x1 <= g.in.x + GATE_HALF_M && q.z0 >= g.in.z - 4 && q.z1 <= wallZ);
        expect(lamps.length, g.id).toBeGreaterThanOrEqual(Math.floor(GATE_TUNNEL.value.length / GATE_TUNNEL.value.lampEvery));
        // «Ir» from the gate goes down the tunnel to the carpet station at its edge.
        const way = shortestWay(L.graph, g.out.point, `entrenamiento:compuerta-${g.id}:tunel:estacion`)!;
        expect(way.map((p) => p.id)).toContain(g.in.point);
        const pad = way.at(-1)!;
        expect(wallZ - pad.z).toBeGreaterThan(0);
        expect(wallZ - pad.z).toBeLessThan(STATION_PAD.z + 2);
      }
    });

    it("los edificios del santuario 1 están tal cual (los mismos pisos), y sus árboles a la mitad del radio de la base (D19)", () => {
      const s1 = buildTowers(TOWERS, k);
      for (const t of TOWERS) {
        const here = plan.s1.towers.find((q) => q.id === t.id)!;
        const there = s1.towers.find((q) => q.id === t.id)!;
        expect(Math.hypot(here.x - HOLLOW.x, here.z - HOLLOW.z), t.id).toBeCloseTo(NAVE.r / 2, 6);
        expect(here.floors.length).toBe(there.floors.length);
        expect(here.rootHeight).toBeCloseTo(there.rootHeight, 6);
        expect(!!here.cima).toBe(!!there.cima);
      }
      expect(plan.s1.instances.length).toBeGreaterThan(1000);
    });

    it("todo cabe bajo el techo: cada edificio con aire encima, y el camino de las alfombras bajo el techo", () => {
      for (const t of plan.trees) if (!plan.s1.towers.find((q) => q.id === t.def.id)?.column) expect(t.top + GIANT.headroom, t.def.id).toBeLessThan(ceilingAt(t.x, t.z));
      // Each station's lane (its column of air up to the sky way) under the roof (D36: near the round wall the roof comes low).
      for (const s of plan.stations) expect(plan.sky + 4, s.id).toBeLessThanOrEqual(ceilingAt(s.lane.x, s.lane.z));
    });

    it("el piso especial del entrenamiento: todas sus salas en una plataforma propia nacida del muro norte, llena (sin margen de madera)", () => {
      const floor = L.areas.find((a) => a.id === SPECIAL_FLOOR.id)!;
      expect(floor.tower?.id).toBe(SPECIAL_FLOOR.tower);
      const slabs = L.world.floors.filter((f) => f.area === SPECIAL_FLOOR.id);
      expect(slabs.length).toBeGreaterThan(0);
      // Born from the north wall, centred on it (D36): its back as near the sphere as each column's outer corner lets it.
      expect(Math.min(...slabs.map((f) => f.x0)) + Math.max(...slabs.map((f) => f.x1))).toBeCloseTo(2 * HOLLOW.x, 6);
      for (const f of slabs.filter((q) => !q.id.includes(":repisa-"))) for (const x of [f.x0, f.x1]) expect(Math.hypot(x - HOLLOW.x, f.z1 - HOLLOW.z), f.id).toBeLessThanOrEqual(sphereAt(SPECIAL_FLOOR.y) + 0.6);
      expect(Math.max(...slabs.filter((q) => !q.id.includes(":repisa-")).flatMap((f) => [Math.hypot(f.x0 - HOLLOW.x, f.z1 - HOLLOW.z), Math.hypot(f.x1 - HOLLOW.x, f.z1 - HOLLOW.z)]))).toBeGreaterThan(sphereAt(SPECIAL_FLOOR.y) - 0.01);
      // No wooden floor of a tree under it: its platform is its own.
      expect(plan.s1.towers.some((t) => t.id === SPECIAL_FLOOR.tower && t.floors.length > 0)).toBe(false);
      for (const r of SPECIAL_FLOOR.cols.flat(2)) {
        const a = L.areas.find((q) => q.id === `entrenamiento:${r}`)!;
        expect(a.tower?.id, r).toBe(SPECIAL_FLOOR.tower);
        expect(a.floorY, r).toBeCloseTo(SPECIAL_FLOOR.y, 6);
      }
      // Full: its rooms take most of its platform (two thirds at k = 1, more when the rooms are drawn wider); the rest
      // is walkways (3 m: a body's, not scaled) and the front (6 m, its station's).
      const sp = specialFloorPlan(SPECIAL_FLOOR, (id) => sizeOf(id, k));
      const all = sp.pieces.reduce((a, q) => a + (q.x1 - q.x0) * (q.z1 - q.z0), 0);
      expect(sp.roomArea / all).toBeGreaterThan(k > 1 ? 0.7 : 0.66);
      expect(plan.stations.some((s) => s.id === `${SPECIAL_FLOOR.id}:alfombras` && s.tower === SPECIAL_FLOOR.tower && s.kind === "piso")).toBe(true);
    });

    it("los pisos del santuario 1 nacen de la pared de la esfera: tocándola, con su repisa hasta ella, sin puerta de tronco, sin cruzarse", () => {
      // Its back's corner farther from the wall's middle on the sphere, every corner inside it (D36).
      const face = (r: { x0: number; x1: number; z0: number; z1: number }, y: number) => {
        const cs = [[r.x0, r.z0], [r.x1, r.z0], [r.x0, r.z1], [r.x1, r.z1]].map(([x, z]) => Math.hypot(x! - HOLLOW.x, z! - HOLLOW.z));
        return sphereAt(y) - Math.max(...cs);
      };
      const all: { id: string; rect: { x0: number; x1: number; z0: number; z1: number }; y: number }[] = [];
      for (const t of plan.s1.towers) {
        for (const f of t.floors) {
          expect(Math.abs(face(f.rect, f.y)), `${t.id} ${f.name}`).toBeLessThan(1e-6);
          all.push({ id: `${t.id} ${f.name}`, rect: f.rect, y: f.y });
          // Its ledge of stone fills the gap to the wall along its back (wallLedges), walkable.
          const ledges = L.world.floors.filter((q) => q.id.includes(":repisa-") && Math.abs(q.y - f.y) < 1e-6 && q.x0 < f.rect.x1 + 1e-6 && q.x1 > f.rect.x0 - 1e-6 && q.z0 < f.rect.z1 + 1e-6 && q.z1 > f.rect.z0 - 1e-6);
          expect(ledges.length, `${t.id} ${f.name}`).toBeGreaterThan(0);
        }
        if (t.cima) expect(Math.abs(face(t.cima.rect, t.cima.y)), `${t.id} cima`).toBeLessThan(1e-6);
      }
      expect(all.length).toBe(TOWERS.reduce((a, t) => a + t.floors.length, 0));
      expect(L.areas.some((a) => a.id.endsWith("-umbral"))).toBe(false);
      expect(plan.s1.instances.filter((i) => i.model === "marco-puerta-tronco" && i.y > 1).length).toBe(0);
      // E3/E11: none over the next one (22 m), none crossing another.
      const over = (a: (typeof all)[number]["rect"], b: (typeof all)[number]["rect"]) => a.x0 < b.x1 - 0.01 && a.x1 > b.x0 + 0.01 && a.z0 < b.z1 - 0.01 && a.z1 > b.z0 + 0.01;
      for (const a of all) for (const b of all) if (a !== b && over(a.rect, b.rect)) expect(Math.abs(a.y - b.y), `${a.id} / ${b.id}`).toBeGreaterThan(2 * 22 - 0.1);
    });

    it("los servicios del campus se hacen en los pisos del santuario 1 que los hacen: su máquina junto a su mueble", () => {
      for (const [room, cfg] of Object.entries(CAMPUS_IN_S1)) {
        const a = L.areas.find((q) => q.id === `entrenamiento:${room}`)!;
        expect(a, room).toBeDefined();
        expect(a.tower?.id, room).toBe(cfg.area.split(":")[0]);
        const ms = L.machines.filter((m) => m.area === a.id);
        expect(ms.length, room).toBeGreaterThan(0);
        for (const m of ms) if (m.kind === "cama" || m.kind === "comedor") expect(m.seat, m.id).toBeDefined();
      }
    });

    it("el centro de la nave queda libre para la pupa: ningún piso, tronco ni estación en su radio salvo la propia pupa", () => {
      // No deck since D34 (T43): only the comb floats there.
      const pupa = (area: string) => area === "entrenamiento:pupa";
      const near = (r: { x0: number; x1: number; z0: number; z1: number }) => Math.hypot(Math.max(r.x0 - HOLLOW.x, 0, HOLLOW.x - r.x1), Math.max(r.z0 - HOLLOW.z, 0, HOLLOW.z - r.z1)) < CENTRE_FREE_M;
      const inside = (y0: number, y1: number) => y1 > HOLLOW.lakeTop - 1 && y0 < HOLLOW_INSIDE.apexY;
      const huge = (r: { x0: number; x1: number }) => r.x1 - r.x0 > 2 * NAVE.half;
      expect(L.world.floors.filter((f) => inside(f.y, f.y) && near(f) && !pupa(f.area) && !huge(f)).map((f) => f.area)).toEqual([]);
      const cell = pupaSolid(plan.pupa);
      const isCell = (q: { x0: number; x1: number; z0: number; z1: number }) => q.x0 >= cell.x0 - 1e-6 && q.x1 <= cell.x1 + 1e-6 && q.z0 >= cell.z0 - 1e-6 && q.z1 <= cell.z1 + 1e-6;
      expect(L.world.solids.filter((q) => inside(q.y0, q.y1) && near(q) && !isCell(q) && !huge(q)).map((q) => JSON.stringify(q))).toEqual([]);
      for (const st of plan.stations) expect(Math.hypot(st.x - HOLLOW.x, st.z - HOLLOW.z), st.id).toBeGreaterThan(CENTRE_FREE_M);
    });

    it("las alfombras entre edificios (compuertas, pies y copas) llegan a cualquier estación en un solo vuelo; las de un piso, a las de su edificio", () => {
      const links = new Set(L.graph.links.map(([a, b]) => `${a}|${b}`));
      const linked = (a: string, b: string) => links.has(`${a}|${b}`) || links.has(`${b}|${a}`);
      for (const s of plan.stations)
        for (const t of plan.stations) {
          if (s === t) continue;
          const should = s.tower === t.tower || s.reach === "santuario" || t.reach === "santuario";
          expect(linked(s.point, t.point), `${s.id} → ${t.id}`).toBe(should);
        }
    });

    it("cada vuelo de alfombra va de una estación a otra sin tocar nada ni el techo", () => {
      const W = flightWorld(L);
      const g = new Grid(obstaclesOf(W));
      const byPoint = new Map(plan.stations.map((s) => [s.point, s]));
      const bad: string[] = [];
      let flights = 0;
      for (const [a, b] of L.graph.links) {
        const s = byPoint.get(a);
        const t = byPoint.get(b);
        if (!s || !t) continue;
        flights++;
        const hit = flightTouches(g, carpetRoute(W, s, t, plan.sky), s, t);
        if (hit) bad.push(`${s.id} → ${t.id} en ${hit}`);
      }
      expect(flights).toBeGreaterThan(100);
      expect(bad).toEqual([]);
    }, 120_000);

    it("sin Starship: la nodriza inundada ya no está en la nave (Berón 2026-11-28: «retira la nodriza»)", () => {
      expect(L.areas.filter((a) => /starship/i.test(a.id) || /starship/i.test(a.label)).map((a) => a.id)).toEqual([]);
      expect(L.world.waters.filter((w) => w.id.startsWith("starship")).length).toBe(0);
      expect(plan.stations.filter((s) => s.tower === "starship").length).toBe(0);
    });

    it("el techo es la mitad de arriba de la esfera (D36), y su pared la sostienen sólidos junto al lago, abiertos en los túneles", () => {
      expect(ceilingAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.apexY);
      for (const d of [0, 300, 600, 900, 1000]) expect(ceilingAt(HOLLOW.x + d, HOLLOW.z)).toBeCloseTo(Math.sqrt(NAVE.r ** 2 - d * d), 6);
      expect(ceilingAt(HOLLOW.x, HOLLOW.z - NAVE.r - 30)).toBeCloseTo(RING_TOP_M, 6);
      // The ring: none goes into the hall, and round it, near the lake, she cannot pass (but through a tunnel).
      const ring = sphereRing();
      for (const q of ring) for (const [x, z] of [[q.x0, q.z0], [q.x1, q.z0], [q.x0, q.z1], [q.x1, q.z1], [Math.max(q.x0, Math.min(HOLLOW.x, q.x1)), Math.max(q.z0, Math.min(HOLLOW.z, q.z1))]]) expect(Math.hypot(x! - HOLLOW.x, z! - HOLLOW.z)).toBeGreaterThanOrEqual(sphereAt(Math.max(0, q.y0)) - 1e-6);
      expect(Math.max(...sphereRingHigh().map((q) => q.y1))).toBeGreaterThan(NAVE.skyY + 4);
      for (const q of sphereRingHigh()) expect(Math.hypot(Math.max(q.x0 - HOLLOW.x, 0, HOLLOW.x - q.x1), Math.max(q.z0 - HOLLOW.z, 0, HOLLOW.z - q.z1))).toBeGreaterThanOrEqual(sphereAt(q.y0) - 1e-6);
      const mouths = plan.gates.map((g) => g.in.x);
      for (let a = 0; a < 360; a += 0.25) {
        const x = HOLLOW.x + (NAVE.r + 9) * Math.cos((a * Math.PI) / 180);
        const z = HOLLOW.z + (NAVE.r + 9) * Math.sin((a * Math.PI) / 180);
        const tunnel = z < HOLLOW.z && mouths.some((ix) => Math.abs(x - ix) < GATE_HALF_M + 2.5);
        for (const y of [0, 20, RING_TOP_M - 1]) if (!tunnel || y > 20) expect(blocked({ floors: [], waters: [], solids: ring }, x, y, z), `${a}° ${y} m`).toBe(true);
      }
    });

    it("desde cada compuerta se ve el centro a 90 m (el panal) sin un tronco ni una rama delante (T35 avisó: el de Ciencias lo tapaba; D44: los de la pared)", () => {
      const eye = { x: HOLLOW.x, y: 90, z: HOLLOW.z };
      const wood = colossalTrees().flatMap((t) => t.wood.map((b) => ({ t: t.id, b })));
      for (const g of plan.gates) {
        const from = { x: g.in.x, y: g.in.y + 1.7, z: g.in.z };
        const n = Math.ceil(Math.hypot(eye.x - from.x, eye.z - from.z));
        const hits: string[] = [];
        for (let i = 0; i <= n; i += 2) {
          const u = i / n;
          const p = { x: from.x + (eye.x - from.x) * u, y: from.y + (eye.y - from.y) * u, z: from.z + (eye.z - from.z) * u };
          for (const { t, b } of wood) if (inBlock(b, p)) hits.push(`${t} ${b.chain}`);
        }
        expect(hits, `${g.id} → centro`).toEqual([]);
      }
    });

    it("los árboles colosales nacen de la pared como un marco (D44): repartidos por toda ella a igual distancia, fuera del centro, de la banda de las esferas-piso (T51), del agujero negro (T50) y de la vista de las compuertas", () => {
      const trees = colossalTrees();
      const P = CEDRO_PARED.value;
      expect(trees.length).toBeGreaterThanOrEqual(P.count - 6);
      // Over the lake and under it, and all round.
      expect(trees.filter((t) => t.foot.y > 400).length).toBeGreaterThanOrEqual(5);
      expect(trees.filter((t) => t.foot.y < 0).length).toBeGreaterThanOrEqual(5);
      const quads = new Set(trees.map((t) => Math.floor(((Math.atan2(t.foot.z - HOLLOW.z, t.foot.x - HOLLOW.x) + Math.PI) / (Math.PI / 2)) % 4)));
      expect(quads.size).toBe(4);
      const sp = wallSpacing(fibonacciDirs(P.count, P.turnDeg), NAVE.r);
      expect(sp.max / sp.min).toBeLessThan(1.1);
      for (const t of trees) {
        for (const b of t.wood) {
          const c = blockFrame(b).c;
          const h = Math.hypot(c.x - HOLLOW.x, c.z - HOLLOW.z);
          expect(Math.hypot(h, c.y - NAVE.waistY), `${t.id} ${b.chain}`).toBeGreaterThan(MARCO.core);
          if (b.chain === "tronco" || b.kind === "raiz") continue;
          if (c.y > MARCO.pisos.y0 && c.y < MARCO.pisos.y1) expect(h, `${t.id} ${b.chain}`).toBeGreaterThan(MARCO.pisos.rMin);
          if (c.y < MARCO.negro.y1) expect(h, `${t.id} ${b.chain}`).toBeGreaterThan(MARCO.negro.rMax);
        }
      }
      // One brings its long root down the wall into the lake, in the south (no floors' spheres there): the bee's.
      const roots = trees.filter((t) => t.reposo);
      expect(roots.length).toBe(1);
      const r = roots[0]!.reposo!.at(60);
      const az = (Math.atan2(r.z - HOLLOW.z, r.x - HOLLOW.x) * 180) / Math.PI;
      expect(az).toBeGreaterThan(-130);
      expect(az).toBeLessThan(-50);
      expect(Math.abs(az + 90)).toBeGreaterThan(18);
    });

    it("ningún edificio es un árbol-edificio: cada uno, su raíz a flote con su estación (T52, hasta T51), una columna para las alfombras (su cima, en un muro)", () => {
      const s1 = buildTowers(TOWERS, k);
      const rafts = towerRafts();
      for (const t of plan.s1.towers) {
        if (t.cima) expect(t.cima.y + GIANT.headroom, t.id).toBeLessThan(ceilingAt((t.cima.rect.x0 + t.cima.rect.x1) / 2, (t.cima.rect.z0 + t.cima.rect.z1) / 2));
        expect(t.column, t.id).toBeCloseTo(rafts.get(t.id)!.top, 6);
        expect(t.column!, t.id).toBeGreaterThan(NAVE.apexY);
        if (!t.cima) expect(plan.stations.some((s) => s.id === `${t.id}:techo:alfombras`), t.id).toBe(false);
        // No trunk of water, acrylic, doors, masks, photobioreactors nor base (Berón 2026-12-07: «residuos de los árboles-edificio»).
        expect(L.world.waters.some((w) => w.id === `${t.id}-tronco`), t.id).toBe(false);
        expect(t.frame.length, t.id).toBe(0);
        expect(plan.s1.walls.length).toBe(0);
        for (const m of ["marco-puerta-tronco", "estacion-mascaras", "fotobio-modulo", "fotobio-columna", "fotobio-cuadro"])
          expect(plan.s1.instances.some((i) => i.model === m), m).toBe(false);
        expect(plan.s1.instances.some((i) => i.area === `${t.id}:tronco` && i.model !== "estacion-alfombras"), t.id).toBe(false);
      }
      // In sanctuary 1 nothing changes: no columns there.
      expect(s1.towers.every((t) => t.column === undefined)).toBe(true);
    });
  });
}
