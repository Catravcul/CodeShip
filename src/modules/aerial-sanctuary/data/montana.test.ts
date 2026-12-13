import { ARBOLES_COLOSALES } from "@modules/aerial-sanctuary/data/arboles-colosales";
import { describe, expect, it } from "vitest";
import { buildLayout, roomSize as sizeOf } from "./layout";
import { buildTowers } from "@modules/sanctuary-one/data/layout";
import { TOWERS, WATER_Y } from "@modules/sanctuary-one/data/site";
import { CENTRE_FREE_M, GATE_TUNNEL, LIP_M, RECINTO_VUELO, RING_TOP_M, isHallLake, GIANT, HOLLOW, HOLLOW_INSIDE, NAVE, SPECIAL_FLOOR, burbujas, obstaculosVuelo, ceilingAt, colossalTrees, MARCO, gateWallZ, hollowPlan, specialFloorPlan, sphereAt, sphereRing } from "./montana";
import { ESFERAS_CON_PISOS, ESFERAS_PISO, SOL_PARA_PISOS, sueloEsfera } from "./pisos-esfera";
import { AGUJERO_NEGRO, dentroDe } from "./centro-galactico";
import { caminoDeVuelo, choca, dentro } from "../domain/vuelo-esferas";
import { BIOME_ISLAND, CORE_DEF, GATE_H_M, GATE_HALF_M, GATE_PASSAGE, LARGEST_S3_ANIMAL, MOUNTAIN, PORTAL, gates } from "./bioma-island";
import { heightAt } from "../domain/mountain";
import { CAMPUS_IN_S1 } from "./campus";
import { NEEDED as S1_DOOR, PASSAGE } from "@modules/sanctuary-one/data/paso";
import { blocked, dropTo, placeAt, step } from "../domain/walk";
import { shortestWay } from "../domain/route";
import { pupaSolid } from "./pupa-abeja";
import { PLANTA_S2 } from "./fondo-marino";
import { moverAire } from "./agua-nave";
import { CEDRO_PARED, blockFrame, fibonacciDirs, inBlock, wallSpacing } from "./arboles-colosales";

for (const k of [1, 1.5]) {
  describe(`La nave dentro de la montaña a escala ${k} (montana-hueca.md)`, () => {
    const L = buildLayout(k);
    const plan = hollowPlan(L);

    it("es otra escena: una esfera más ancha que la montaña (D36), llena de agua transparente de polo a polo con sus burbujas de aire (D60) y lejos de todas las islas", () => {
      expect(2 * NAVE.r).toBeGreaterThan(2 * CORE_DEF.half);
      expect(NAVE.bottomY).toBe(NAVE.nadirY);
      expect(NAVE.apexY - NAVE.waistY).toBe(NAVE.r);
      expect(NAVE.waistY - NAVE.nadirY).toBe(NAVE.r);
      const lakes = L.world.waters.filter((w) => isHallLake(w.id));
      expect(lakes.length).toBe(1);
      expect(lakes[0]!.yTop).toBe(NAVE.apexY);
      expect(lakes[0]!.yBottom).toBe(NAVE.nadirY);
      // Its bubbles of air: one per floor's sphere out of the Sun (D95, T76: the ones in it breathe its air; the solar
      // system's, the scene's: agua-nave.test.ts).
      expect(lakes[0]!.air).toBe(L.hollow.aire);
      expect(L.hollow.aire.length).toBe(L.hollow.esferas.filter((e) => e.def.terraza === undefined).length);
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

    it("cada compuerta une su lado de fuera (en la cara sur) con su túnel de dentro, de cuyo borde se sale volando (D14, D42: sin estación de alfombras)", () => {
      expect(plan.gates.length).toBe(gates().length);
      for (const g of plan.gates) {
        const out = L.graph.points.find((p) => p.id === g.out.point)!;
        const inn = L.graph.points.find((p) => p.id === g.in.point)!;
        expect(out.gate).toBe(g.id);
        expect(inn.gate).toBe(g.id);
        expect(L.graph.links.some(([a, b]) => (a === out.id && b === inn.id) || (a === inn.id && b === out.id))).toBe(true);
        expect(Math.max(Math.abs(inn.x - HOLLOW.x), Math.abs(inn.z - HOLLOW.z))).toBeLessThan(NAVE.sceneHalf);
        expect(Math.hypot(out.x - HOLLOW.x, out.z - HOLLOW.z)).toBeGreaterThan(5000);
        expect(plan.entradas.some((s) => s.id === `entrenamiento:compuerta-${g.id}:tunel` && s.kind === "tunel")).toBe(true);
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
        // «Ir» from the gate goes down the tunnel to its edge, where one takes off (D42: no carpet station).
        const way = shortestWay(L.graph, g.out.point, `entrenamiento:compuerta-${g.id}:tunel:borde`)!;
        expect(way.map((p) => p.id)).toContain(g.in.point);
        const edge = way.at(-1)!;
        expect(edge.fly).toBe(`entrenamiento:compuerta-${g.id}:tunel`);
        expect(wallZ - edge.z).toBeGreaterThan(0);
        expect(wallZ - edge.z).toBeLessThan(6);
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

    it("todo cabe bajo el techo: cada edificio con aire encima, y cada esfera de piso dentro de la nave", () => {
      for (const t of plan.trees) if (!plan.s1.towers.find((q) => q.id === t.def.id)?.column) expect(t.top + GIANT.headroom, t.def.id).toBeLessThan(ceilingAt(t.x, t.z));
      for (const e of plan.esferas) {
        const b = e.burbuja;
        expect(Math.hypot(b.c.x - HOLLOW.x, b.c.y - NAVE.waistY, b.c.z - HOLLOW.z) + b.r, e.def.id).toBeLessThan(NAVE.r - 40);
      }
    });

    it("el piso especial del entrenamiento: todas sus salas en una plataforma propia, en Saturno (D108), su frente hacia sus estatuas, llena", () => {
      const floor = L.areas.find((a) => a.id === SPECIAL_FLOOR.id)!;
      expect(floor.tower?.id).toBe(SPECIAL_FLOOR.tower);
      const def = ESFERAS_PISO.find((d) => d.especial)!;
      expect(sueloEsfera(def)).toBe(SPECIAL_FLOOR.y);
      const e = plan.esferas.find((q) => q.def === def)!;
      const slabs = L.world.floors.filter((f) => f.area === SPECIAL_FLOOR.id && !f.id.includes(":cubierta-"));
      expect(slabs.length).toBeGreaterThan(0);
      // Centred in its sphere, north of the middle; its front (its rooms' doors) towards the middle, and the door there.
      const box = { x0: Math.min(...slabs.map((f) => f.x0)), x1: Math.max(...slabs.map((f) => f.x1)), z0: Math.min(...slabs.map((f) => f.z0)), z1: Math.max(...slabs.map((f) => f.z1)) };
      expect((box.x0 + box.x1) / 2).toBeCloseTo(e.burbuja.c.x, 6);
      expect(def.esfera).toBe("saturno");
      expect(e.burbuja.puerta.out.z).toBeCloseTo(-1, 6);
      // No wooden floor of a tree under it: its platform is its own.
      expect(plan.s1.towers.some((t) => t.id === SPECIAL_FLOOR.tower && t.floors.length > 0)).toBe(false);
      for (const r of SPECIAL_FLOOR.cols.flat(2)) {
        const a = L.areas.find((q) => q.id === `entrenamiento:${r}`)!;
        expect(a.tower?.id, r).toBe(SPECIAL_FLOOR.tower);
        expect(a.floorY, r).toBeCloseTo(SPECIAL_FLOOR.y, 6);
        // Each room inside its sphere.
        expect(dentro(e.burbuja, { x: a.centre.x, y: a.centre.y, z: a.centre.z }), r).toBe(true);
      }
      // Full: its rooms take most of its platform (two thirds at k = 1, more when the rooms are drawn wider).
      const sp = specialFloorPlan(SPECIAL_FLOOR, (id) => sizeOf(id, k));
      const all = sp.pieces.reduce((a, q) => a + (q.x1 - q.x0) * (q.z1 - q.z0), 0);
      expect(sp.roomArea / all).toBeGreaterThan(k > 1 ? 0.7 : 0.66);
      expect(plan.entradas.some((s) => s.area === SPECIAL_FLOOR.id && s.kind === "especial")).toBe(true);
      expect(L.world.floors.some((f) => f.id.includes("rellano-alfombras"))).toBe(false);
    });

    it("cada piso en una esfera del sistema solar (D43, D60, D95, D108): entero dentro de ella, con su suelo de cristal y su rellano mirando a sus estatuas; ninguno en la pared", () => {
      // Every floor and crown, the special floor and (D65) the plant of self-sufficiency.
      expect(plan.esferas.length).toBe(TOWERS.reduce((a, t) => a + t.floors.length + (t.cima ? 1 : 0), 0) + 2);
      for (const e of plan.esferas) {
        const b = e.burbuja;
        const id = e.def.id;
        // Everything of its floor (its ring, the crown's castles) inside the glass, by a margin.
        const fs = L.world.floors.filter((f) => (f.area === id || f.area.startsWith(`${id}:`)) && !f.id.includes(":cubierta-"));
        for (const f of fs) for (const [x, z] of [[f.x0, f.z0], [f.x1, f.z0], [f.x0, f.z1], [f.x1, f.z1]]) expect(Math.hypot(x! - b.c.x, f.y - b.c.y, z! - b.c.z), `${f.id}`).toBeLessThan(b.r - 1);
        const things = plan.s1.instances.filter((i) => i.area === id || i.area.startsWith(`${id}:`));
        for (const i of things) expect(Math.hypot(i.x - b.c.x, i.y - b.c.y, i.z - b.c.z), `${id} ${i.model}`).toBeLessThan(b.r);
        // Its glass floor: she stands on it all round the floor (no rim since D59: off its edge, into the water).
        const deck = L.world.floors.filter((f) => f.id.startsWith(`${id}:cubierta-`));
        expect(deck.length, id).toBeGreaterThan(5);
        const land = plan.entradas.find((q) => q.id === id)!;
        expect(placeAt(L.world, land.x, land.y + 0.1, land.z)?.area, id).toBe(id);
        // Its door faces the middle (on the plan; D79, T68: in the Sun, the statues, to the south) and is in the glass, over the floor.
        const toMid = e.def.mira === undefined ? { x: HOLLOW.x - b.c.x, z: HOLLOW.z - b.c.z } : { x: Math.cos((e.def.mira * Math.PI) / 180), z: Math.sin((e.def.mira * Math.PI) / 180) };
        const l = Math.hypot(toMid.x, toMid.z);
        expect(b.puerta.out.x * (toMid.x / l) + b.puerta.out.z * (toMid.z / l), id).toBeGreaterThan(0.999);
        expect(Math.hypot(b.puerta.c.x - b.c.x, b.puerta.c.y - b.c.y, b.puerta.c.z - b.c.z), id).toBeCloseTo(b.r, 6);
        expect(b.puerta.c.y, id).toBeGreaterThan(e.suelo);
        // D95 (T76): a floor in the Sun has no bubble of its own (no air of its own: the Sun's).
        const enSol = e.def.terraza !== undefined;
        expect(L.hollow.aire.some((a) => Math.hypot(a.x - b.c.x, a.y - b.c.y, a.z - b.c.z) < 1e-6), id).toBe(!enSol);
        // Walking from the landing towards the middle she leaves the glass floor; walking the other way, to the back, she
        // walks off its edge into the water (D59, D60: the bubble's skin stops nothing), just under the skin; in the Sun
        // (D95), onto its terrace's glass, which goes on.
        let w = placeAt(L.world, land.x, land.y + 0.1, land.z)!;
        for (let i = 0; i < 30; i++) w = step(L.world, w, { dx: b.puerta.out.x * 0.5, dz: b.puerta.out.z * 0.5 });
        expect(Math.hypot(w.x - b.c.x, w.z - b.c.z), id).toBeGreaterThan(Math.hypot(land.x - b.c.x, land.z - b.c.z) + 4);
        const back = { x: b.c.x - b.puerta.out.x * (Math.hypot(land.x - b.c.x, land.z - b.c.z) - 2), z: b.c.z - b.puerta.out.z * (Math.hypot(land.x - b.c.x, land.z - b.c.z) - 2) };
        let v = placeAt(L.world, back.x, e.suelo + 0.1, back.z);
        if (v && enSol) {
          for (let i = 0; i < 60; i++) v = step(L.world, v, { dx: -b.puerta.out.x * 0.5, dz: -b.puerta.out.z * 0.5 });
          expect(v.motion, `${id} terraza`).toBe("gravedad");
          expect(v.y, `${id} terraza`).toBeCloseTo(e.suelo, 6);
        } else if (v) {
          for (let i = 0; i < 60 && v.motion === "gravedad"; i++) v = step(L.world, v, { dx: -b.puerta.out.x * 0.5, dz: -b.puerta.out.z * 0.5 });
          expect(v.motion, `${id} borde`).toBe("agua");
          expect(Math.hypot(v.x - b.c.x, v.y - b.c.y, v.z - b.c.z), `${id} borde`).toBeGreaterThan(b.r - 0.5);
          expect(v.y, `${id} borde`).toBeGreaterThan(e.suelo - 4);
        }
      }
      // D108 (T83): every floor in a sphere of the solar system that stands still (the Sun or a giant), on one of its
      // terraces, behind its statues (its mural stands forward, to the south), its plate and its glass round it inside
      // the sphere, its things too, none on another on the same terrace and ~20 m of air over each up to the next terrace.
      const placa = (id: string) => {
        const fs = L.world.floors.filter((f) => (f.area === id || f.area.startsWith(`${id}:`) || (id === SPECIAL_FLOOR.id && f.area.startsWith("entrenamiento:") && Math.abs(f.y - SPECIAL_FLOOR.y) < 0.05)) && !f.id.includes(":cubierta-"));
        return { x0: Math.min(...fs.map((f) => f.x0)), x1: Math.max(...fs.map((f) => f.x1)), z0: Math.min(...fs.map((f) => f.z0)), z1: Math.max(...fs.map((f) => f.z1)) };
      };
      const esquinas = (r: { x0: number; x1: number; z0: number; z1: number }) => [[r.x0, r.z0], [r.x1, r.z0], [r.x0, r.z1], [r.x1, r.z1]] as const;
      for (const e of plan.esferas) {
        const id = e.def.id;
        const S = ESFERAS_CON_PISOS[e.def.esfera as keyof typeof ESFERAS_CON_PISOS];
        expect(S, id).toBeDefined();
        const k = e.def.terraza!;
        const c = { x: HOLLOW.x + S.c.x, y: S.c.y, z: HOLLOW.z + S.c.z };
        expect(dentroDe(e.def.esfera!, c, 0), id).toBe(true);
        expect(e.suelo, id).toBeCloseTo(c.y + S.terrazas[k]!, 6);
        const p = placa(id);
        const ronda = (y: number) => Math.sqrt(Math.max(0, S.radio ** 2 - (y - c.y) ** 2));
        // Its plate and its things (16,4 m at most: the crown's castles) inside the sphere; its glass round it too.
        for (const [x, z] of esquinas(p)) {
          expect(Math.hypot(x - c.x, z - c.z), `${id} placa`).toBeLessThan(ronda(e.suelo) - 4);
          expect(Math.hypot(x - c.x, z - c.z), `${id} alto`).toBeLessThan(ronda(e.suelo + 18) - 2);
        }
        for (const f of L.world.floors.filter((q) => q.id.startsWith(`${id}:cubierta-`))) for (const [x, z] of esquinas(f)) expect(Math.hypot(x - c.x, z - c.z), `${f.id}`).toBeLessThan(ronda(e.suelo) + 2);
        // Behind the statues' plane (the sphere's face to the south, the hall's −z), by 8 m.
        expect(p.z0, id).toBeGreaterThan(c.z - S.plano + 8 - 1e-6);
        // The air over it: nothing of its own over 18 m, and the next terrace up at least 20 m over it.
        const alto = Math.max(...L.world.solids.filter((q) => q.x1 > p.x0 && q.x0 < p.x1 && q.z1 > p.z0 && q.z0 < p.z1 && q.y0 > e.suelo - 1 && q.y0 < e.suelo + 18).map((q) => q.y1), e.suelo);
        expect(alto - e.suelo, id).toBeLessThan(18);
        if (k > 0) expect(c.y + S.terrazas[k - 1]!, id).toBeGreaterThan(alto + 4);
        // None on another on the same terrace (8 m between their plates).
        for (const o of plan.esferas)
          if (o !== e && o.def.esfera === e.def.esfera && o.def.terraza === k) {
            const q = placa(o.def.id);
            expect(Math.max(q.x0 - p.x1, p.x0 - q.x1, q.z0 - p.z1, p.z0 - q.z1), `${id} / ${o.def.id}`).toBeGreaterThan(8 - 1e-6);
          }
        expect(Math.hypot(c.x - AGUJERO_NEGRO.centro.x, c.y - AGUJERO_NEGRO.centro.y, c.z - AGUJERO_NEGRO.centro.z) - S.radio, id).toBeGreaterThan(AGUJERO_NEGRO.alcance);
      }
      for (const t of colossalTrees())
        for (const w of t.wood) {
          const c = blockFrame(w).c;
          for (const e of plan.esferas) expect(Math.hypot(c.x - e.burbuja.c.x, c.y - e.burbuja.c.y, c.z - e.burbuja.c.z), `${t.id} ${w.chain} / ${e.def.id}`).toBeGreaterThan(e.burbuja.r);
        }
      expect(L.world.floors.some((f) => f.id.includes(":repisa-") && !f.id.startsWith("bioma:"))).toBe(false);
      expect(L.areas.some((a) => a.id.endsWith("-umbral"))).toBe(false);
      expect(plan.s1.instances.filter((i) => i.model === "marco-puerta-tronco" && i.y > 1).length).toBe(0);
      expect(plan.s1.towers.every((t) => t.braces.length === 0)).toBe(true);
      expect(plan.s1.instances.some((i) => i.model === "estacion-alfombras" || i.model === "res-alfombras")).toBe(false);
      expect(plan.s1.carpets.length).toBe(0);
    });

    it("D95 (T76): las terrazas del Sol se pisan de lado a lado (delante de las estatuas y detrás, entre los pisos)", () => {
      const C = SOL_PARA_PISOS;
      // The solar system's bubbles of air, as the scene puts them (data/agua-nave.ts): she is in the Sun's air.
      const fijas = L.hollow.aire.length;
      moverAire(L.hollow.aire, fijas, 0);
      try {
      SOL_PARA_PISOS.terrazas.forEach((y, k) => {
        const R = Math.sqrt(C.radio ** 2 - y ** 2);
        for (let a = 0; a < 2 * Math.PI; a += Math.PI / 8)
          for (const f of [0.2, 0.5, 0.85]) {
            const x = HOLLOW.x + Math.cos(a) * R * f;
            const z = HOLLOW.z + Math.sin(a) * R * f;
            // Dropped 3 m over it (in the Sun's air), she lands on the glass: on the terrace or on a floor standing on it.
            const w = dropTo(L.world, x, y + 3, z);
            expect(w?.motion, `${k} ${a.toFixed(2)} ${f}`).toBe("gravedad");
            expect(w!.y, `${k} ${a.toFixed(2)} ${f}`).toBeGreaterThanOrEqual(y - 1e-6);
            expect(w!.y, `${k} ${a.toFixed(2)} ${f}`).toBeLessThan(y + 3);
          }
        // Walking across it from the statues (south) to the back, she keeps on its glass.
        // Walking across it before the statues (to the south: the hall's −z), from one side of the Sun to the other.
        let v = placeAt(L.world, HOLLOW.x + 0.6 * R, y + 0.1, HOLLOW.z - 0.5 * R)!;
        expect(v.motion, `${k}`).toBe("gravedad");
        for (let i = 0; i < (2.4 * R) / 1; i++) v = step(L.world, v, { dx: -0.5, dz: 0 });
        expect(v.x, `${k} andando`).toBeLessThan(HOLLOW.x - 0.5 * R);
        expect(v.motion, `${k} andando`).toBe("gravedad");
        expect(v.y, `${k} andando`).toBeGreaterThanOrEqual(y - 1e-6);
      });
      } finally {
        L.hollow.aire.length = fijas;
      }
      // Its strips are not drawn as boxes (the statues' glass is: adapters/three/s3-estatuas.ts).
      expect(L.world.floors.filter((f) => f.id.startsWith("sol:terraza-")).every((f) => f.id.includes(":cubierta-"))).toBe(true);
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

    it("el centro de la nave es del Sol (D78, D79): en su radio, solo los pisos que están dentro de él; ningún tronco ni estación", () => {
      // No deck since D34 (T43); no bee since D64 (T65): the floors in the Sun (T68) are the only floors there.
      const enSol = new Set(plan.esferas.filter((e) => e.def.terraza !== undefined).map((e) => e.def.id));
      const pupa = (area: string) => area === "entrenamiento:pupa" || area.startsWith("sol:terraza-") || enSol.has(area) || [...enSol].some((id) => area.startsWith(`${id}:`));
      const near = (r: { x0: number; x1: number; z0: number; z1: number }) => Math.hypot(Math.max(r.x0 - HOLLOW.x, 0, HOLLOW.x - r.x1), Math.max(r.z0 - HOLLOW.z, 0, HOLLOW.z - r.z1)) < CENTRE_FREE_M;
      const inside = (y0: number, y1: number) => y1 > HOLLOW.lakeTop - 1 && y0 < HOLLOW_INSIDE.apexY;
      const huge = (r: { x0: number; x1: number }) => r.x1 - r.x0 > 2 * NAVE.half;
      expect(L.world.floors.filter((f) => inside(f.y, f.y) && near(f) && !pupa(f.area) && !huge(f)).map((f) => f.area)).toEqual([]);
      const cell = pupaSolid(plan.pupa);
      const isCell = (q: { x0: number; x1: number; z0: number; z1: number }) => !!cell && q.x0 >= cell.x0 - 1e-6 && q.x1 <= cell.x1 + 1e-6 && q.z0 >= cell.z0 - 1e-6 && q.z1 <= cell.z1 + 1e-6;
      const bubbles = plan.esferas.filter((e) => enSol.has(e.def.id)).map((e) => e.burbuja);
      const inBubble = (q: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }) => bubbles.some((b) => Math.hypot((q.x0 + q.x1) / 2 - b.c.x, (q.y0 + q.y1) / 2 - b.c.y, (q.z0 + q.z1) / 2 - b.c.z) < b.r);
      expect(L.world.solids.filter((q) => inside(q.y0, q.y1) && near(q) && !isCell(q) && !huge(q) && !inBubble(q)).map((q) => JSON.stringify(q))).toEqual([]);
      // D124 (T96): the upper gate's lock is at the sphere's top, on the axis but ~1 km over the Sun: it does not count.
      for (const st of plan.entradas) if (!enSol.has(st.area) && st.area !== "autosustento:esclusa") expect(Math.hypot(st.x - HOLLOW.x, st.z - HOLLOW.z), st.id).toBeGreaterThan(CENTRE_FREE_M);
    });

    it("sin alfombras (D42): de cada sitio de vuelo (rellanos de las esferas y de sus anillos, bordes de los túneles) se vuela a cualquier otro", () => {
      const links = new Set(L.graph.links.map(([a, b]) => `${a}|${b}`));
      const linked = (a: string, b: string) => links.has(`${a}|${b}`) || links.has(`${b}|${a}`);
      for (const s of plan.entradas) {
        expect(L.graph.points.find((p) => p.id === s.point)?.fly, s.id).toBe(s.area);
        for (const t of plan.entradas) if (s !== t) expect(linked(s.point, t.point), `${s.id} → ${t.id}`).toBe(true);
      }
      expect(L.graph.points.some((p) => p.carpet)).toBe(false);
      // From the south gate, «Ir» to the classroom flies there and walks in.
      const way = shortestWay(L.graph, plan.gates[0]!.out.point, "ciencias:cima:rellano")!;
      expect(way.at(-1)!.id).toBe("ciencias:cima:rellano");
    });

    it("cada vuelo entre dos sitios va derecho por el agua, atravesando las burbujas (D59), rodea solo el panal y queda en la nave", () => {
      const bs = burbujas(L);
      const obs = obstaculosVuelo(L);
      expect(obs.length).toBe(bs.length + 1);
      let flights = 0;
      const bad: string[] = [];
      for (const s of plan.entradas)
        for (const t of plan.entradas) {
          if (s === t) continue;
          flights++;
          const w = caminoDeVuelo(s, t, obs, RECINTO_VUELO);
          const balls = obs.filter((b) => b.puerta.r <= 0);
          for (let i = 1; i < w.length; i++) if (choca(w[i - 1]!, w[i]!, balls)) bad.push(`${s.id} → ${t.id}: atraviesa ${choca(w[i - 1]!, w[i]!, balls)!.id}`);
          if (!choca(s, t, balls, 6)) expect(w).toEqual([s, t]);
          for (const p of w) if (p.y < NAVE.nadirY || p.y > ceilingAt(p.x, p.z) - 2) bad.push(`${s.id} → ${t.id}: fuera (${p.y.toFixed(0)})`);
        }
      expect(flights).toBeGreaterThan(500);
      expect(bad.slice(0, 10)).toEqual([]);
    });

    it("sin Starship: la nodriza inundada ya no está en la nave (Berón 2026-11-28: «retira la nodriza»)", () => {
      expect(L.areas.filter((a) => /starship/i.test(a.id) || /starship/i.test(a.label)).map((a) => a.id)).toEqual([]);
      expect(L.world.waters.filter((w) => w.id.startsWith("starship")).length).toBe(0);
      expect(plan.entradas.filter((s) => s.tower === "starship").length).toBe(0);
    });

    it("el techo es la mitad de arriba de la esfera (D36), y su pared la sostienen sólidos junto al lago, abiertos en los túneles", () => {
      expect(ceilingAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.apexY);
      for (const d of [0, 300, 600, 900, 1000]) expect(ceilingAt(HOLLOW.x + d, HOLLOW.z)).toBeCloseTo(Math.sqrt(NAVE.r ** 2 - d * d), 6);
      expect(ceilingAt(HOLLOW.x, HOLLOW.z - NAVE.r - 30)).toBeCloseTo(RING_TOP_M, 6);
      // The ring: none goes into the hall, and round it, near the lake, she cannot pass (but through a tunnel).
      const ring = sphereRing();
      for (const q of ring) for (const [x, z] of [[q.x0, q.z0], [q.x1, q.z0], [q.x0, q.z1], [q.x1, q.z1], [Math.max(q.x0, Math.min(HOLLOW.x, q.x1)), Math.max(q.z0, Math.min(HOLLOW.z, q.z1))]]) expect(Math.hypot(x! - HOLLOW.x, z! - HOLLOW.z)).toBeGreaterThanOrEqual(sphereAt(Math.max(0, q.y0)) - 1e-6);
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
        // D43 (T51): nor a floor's sphere (its glass, by rays), nor a floor or a thing of the hall.
        expect(choca(from, eye, burbujas(L))?.id, `${g.id} → centro`).toBeUndefined();
        for (let i = 1; i < n; i += 2) {
          const u = i / n;
          const p = { x: from.x + (eye.x - from.x) * u, y: from.y + (eye.y - from.y) * u, z: from.z + (eye.z - from.z) * u };
          // (The comb's own box, round the axis, is what is seen.)
          expect(L.world.solids.some((q) => !(q.x0 < HOLLOW.x && q.x1 > HOLLOW.x && q.z0 < HOLLOW.z && q.z1 > HOLLOW.z) && p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1 && p.z > q.z0 && p.z < q.z1), `${g.id} ${i}`).toBe(false);
        }
      }
    });

    it.runIf(ARBOLES_COLOSALES.activos)("(sin árboles desde D56) los árboles colosales nacen de la pared como un marco (D44): repartidos por toda ella a igual distancia, fuera del centro, de la banda de las esferas-piso (T51), del agujero negro (T50) y de la vista de las compuertas", () => {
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

    it("ningún edificio es un árbol-edificio ni deja nada en el lago: sin raíz a flote ni estación (T52; D42, T51); su cima, en su esfera", () => {
      const s1 = buildTowers(TOWERS, k);
      for (const t of plan.s1.towers) {
        if (t.cima) expect(t.cima.y + GIANT.headroom, t.id).toBeLessThan(ceilingAt((t.cima.rect.x0 + t.cima.rect.x1) / 2, (t.cima.rect.z0 + t.cima.rect.z1) / 2));
        expect(t.column!, t.id).toBeGreaterThan(NAVE.apexY);
        // No trunk of water, acrylic, doors, masks, photobioreactors nor base (Berón 2026-12-07: «residuos de los árboles-edificio»).
        expect(L.world.waters.some((w) => w.id === `${t.id}-tronco`), t.id).toBe(false);
        expect(t.frame.length, t.id).toBe(0);
        expect(plan.s1.walls.length).toBe(0);
        for (const m of ["marco-puerta-tronco", "estacion-mascaras", "fotobio-modulo", "fotobio-columna", "fotobio-cuadro"])
          expect(plan.s1.instances.some((i) => i.model === m && i.area !== PLANTA_S2.def.id), m).toBe(false);
        expect(plan.s1.instances.some((i) => i.area === `${t.id}:tronco`), t.id).toBe(false);
        // Its root afloat with its carpet station (T52) went with D42: nothing where its tree stood.
        expect(L.areas.some((a) => a.id === `entrenamiento:${t.id}:pie` || a.id === `raiz:${t.id}`), t.id).toBe(false);
        expect(L.world.floors.some((f) => Math.hypot((f.x0 + f.x1) / 2 - t.x, (f.z0 + f.z1) / 2 - t.z) < 8 && Math.abs(f.y) < 1), t.id).toBe(false);
      }
      // In sanctuary 1 nothing changes: no columns there.
      expect(s1.towers.every((t) => t.column === undefined)).toBe(true);
    });
  });
}
