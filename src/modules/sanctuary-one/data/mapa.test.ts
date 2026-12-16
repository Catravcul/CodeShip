import type { Body } from "@modules/aerial-sanctuary/domain/walk";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import { WalkIndex } from "./walk-index";
import { describe, expect, it } from "vitest";
import { AQUARIUM_AREA, TRUNK_ROOT_Y, buildS1Layout, embryoBox } from "./layout";
import { model } from "./catalog";
import { ANILLO_ANACONDA, BASE, CAPS_OUT, LOBES, NESTS, RECORRIDO_ANACONDA, SEA, TOWERS, WATER_Y, capOf, lobeRadius } from "./site";
import { DERIVA, VARADO, bergSolids } from "./iceberg";
import { DRIFT } from "./paisaje";
import { ESFERA, GLOBE, GLOBE_CELL, NECK_R, buildGlobe, cuerpoEsfera, globeDepth, globeTopAt, layerBoxes } from "./globo";
import { EGG, ML_ADULTO, RECIEN_NACIDO_M, span } from "../domain/pulpo";
import { LOMO, anchoA, cabeHolgada, escalaAnaconda, tamanoAnaconda } from "../domain/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { TREE } from "@modules/aerial-sanctuary/data/facts";

/** The map in rings (Berón 2026-11-21): the whales' sea in the middle, the caps round it, the trees on bases at the edge. */
describe("el mapa en anillos", () => {
  const L = buildS1Layout(1);
  const live = LOBES.filter((l) => l.r > 0);

  it("en el centro hay un mar circular grande y abierto, sin hielo", () => {
    expect(SEA.r).toBeGreaterThanOrEqual(100);
    for (const l of live) expect(Math.hypot(l.x - SEA.x, l.z - SEA.z) - l.r * 1.1, l.name).toBeGreaterThan(SEA.r);
    const ground = L.world.floors.filter((f) => f.y === 0 && f.area.startsWith("hielo:"));
    for (const f of ground) expect(Math.hypot((f.x0 + f.x1) / 2 - SEA.x, (f.z0 + f.z1) / 2 - SEA.z), f.id).toBeGreaterThan(SEA.r);
  });

  it("los casquetes no se tocan entre sí (el hielo fijo del Sur va pegado a la lengua del glaciar, K6, y a su costa, K8)", () => {
    const group = (c: string) => (c === "Sur" || c === "Glaciar" || c === "Costa" ? "Glaciar" : c);
    for (const a of live)
      for (const b of live) {
        if (group(capOf(a)) === group(capOf(b))) continue;
        expect(Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r, `${a.name} / ${b.name}`).toBeGreaterThan(10);
      }
  });

  it("los árboles están en el borde, más allá de todos los casquetes, y lejos unos de otros", () => {
    // Beyond every cap on its side of the sea (within 45° of its direction).
    for (const t of TOWERS) {
      const a = Math.atan2(t.z - SEA.z, t.x - SEA.x);
      const side = live.filter((l) => Math.abs(Math.atan2(Math.sin(Math.atan2(l.z - SEA.z, l.x - SEA.x) - a), Math.cos(Math.atan2(l.z - SEA.z, l.x - SEA.x) - a))) < Math.PI / 4);
      for (const l of side) expect(Math.hypot(t.x - SEA.x, t.z - SEA.z), `${t.id} / ${l.name}`).toBeGreaterThan(Math.hypot(l.x - SEA.x, l.z - SEA.z) + l.r);
    }
    for (const a of TOWERS) for (const b of TOWERS) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.id} / ${b.id}`).toBeGreaterThan(300);
    // No tree's floors, rings or tips over a cap: they stand clear of the animals' space.
    for (const t of L.towers)
      for (const f of [...t.floors.map((q) => q.rect), ...t.tips.map((q) => q.rect)])
        for (const l of live) {
          const nx = Math.max(f.x0, Math.min(l.x, f.x1));
          const nz = Math.max(f.z0, Math.min(l.z, f.z1));
          expect(Math.hypot(nx - l.x, nz - l.z), `${t.id} / ${l.name}`).toBeGreaterThan(l.r * 1.1);
        }
  });

  it("cada árbol nace de su base cuadrada en el mar: 10 m de cubierta alrededor del tronco, abierta donde baja el tronco, con su estación de alfombras", () => {
    for (const t of L.towers) {
      const OH = t.trunkHalf + TREE.wall.value;
      expect(t.base.x1 - t.base.x0, t.id).toBeCloseTo(2 * (OH + BASE.walk));
      const deck = L.world.floors.filter((f) => f.area === `base:${t.id}`);
      expect(deck.length, t.id).toBe(4);
      for (const f of deck) expect(f.x1 <= t.x - OH + 0.01 || f.x0 >= t.x + OH - 0.01 || f.z1 <= t.z - OH + 0.01 || f.z0 >= t.z + OH - 0.01, f.id).toBe(true);
      const foot = L.carpets.find((s) => s.tower === t.id && s.kind === "pie")!;
      expect(foot, t.id).toBeDefined();
      const onDeck = deck.some((f) => foot.x >= f.x0 && foot.x <= f.x1 && foot.z >= f.z0 && foot.z <= f.z1);
      const j = foot.landing;
      const onJetty = !!j && ([t.base.x0, t.base.x1].some((e) => Math.abs(j.x0 - e) < 0.01 || Math.abs(j.x1 - e) < 0.01) || [t.base.z0, t.base.z1].some((e) => Math.abs(j.z0 - e) < 0.01 || Math.abs(j.z1 - e) < 0.01));
      expect(onDeck || onJetty, t.id).toBe(true);
    }
  });

  it("el globo nace del mar entre los casquetes: su base es 6/10 de ese mar y sigue su forma, pixelada (Berón 2026-11-22)", () => {
    const area = (n: number) => n * GLOBE_CELL * GLOBE_CELL;
    // The sea between the caps: open water, never on a cap.
    expect(GLOBE.seaArea).toBeGreaterThan(Math.PI * 120 * 120);
    for (const c of GLOBE.sea) {
      const [i, j] = c.split(",").map(Number) as [number, number];
      const x = (i + 0.5) * GLOBE_CELL;
      const z = (j + 0.5) * GLOBE_CELL;
      for (const [n, l] of LOBES.entries()) if (l.r > 0) expect(Math.hypot(x - l.x, z - l.z), `${c} / ${l.name}`).toBeGreaterThan(lobeRadius(l, n, x, z));
    }
    // At the water: 6/10 of that sea, inside it; one body with the sea (its foot under the surface).
    const foot = GLOBE.layers.find((l) => l.y0 <= WATER_Y && l.y1 > WATER_Y)!;
    expect(area(foot.cells.size) / GLOBE.seaArea).toBeCloseTo(0.6, 1);
    for (const c of foot.cells) expect(GLOBE.sea.has(c), c).toBe(true);
    expect(GLOBE.layers[0]!.y0).toBeLessThan(WATER_Y);
  });

  it("el globo: una boquilla ancha y encima una esfera del doble de ancho que la de antes de T27 (T40, D29: «vuelve a cuando era una esfera»)", () => {
    const L0 = GLOBE.layers;
    for (let n = 1; n < L0.length; n++) expect(L0[n]!.y0).toBe(L0[n - 1]!.y1);
    const sizes = L0.map((l) => l.cells.size);
    const waist = Math.min(...sizes.slice(0, 10));
    expect(waist).toBeLessThan(sizes[0]! * 0.9);
    // The nozzle: as wide as NECK_R (a round column of its cells).
    expect(Math.sqrt((waist * GLOBE_CELL * GLOBE_CELL) / Math.PI)).toBeGreaterThan(NECK_R - GLOBE_CELL);
    // From the nozzle up it opens and closes as a sphere: 560 m across (twice the 280 m of 2026-11-22) and as high.
    expect(ESFERA.r).toBe(2 * ESFERA.antes);
    const c = cuerpoEsfera();
    const widest = Math.max(...sizes);
    expect(2 * Math.sqrt((widest * GLOBE_CELL * GLOBE_CELL) / Math.PI)).toBeCloseTo(2 * ESFERA.r, -1.5);
    expect(GLOBE.topY - c.cuello).toBeCloseTo(2 * ESFERA.r, -1.5);
    for (const l of L0.filter((q) => q.y0 > c.centro - ESFERA.r * 0.8)) {
      const ym = (l.y0 + l.y1) / 2;
      const want = Math.PI * (ESFERA.r ** 2 - (ym - c.centro) ** 2);
      expect(l.cells.size * GLOBE_CELL * GLOBE_CELL, String(l.y0)).toBeCloseTo(want, -Math.log10(want * 0.12));
    }
    expect(GLOBE.topY).toBeGreaterThan(Math.max(...L.towers.map((t) => t.rootHeight)) + 100);
  });

  it("el globo no llega a ningún edificio-árbol (T40, D29): ni su tronco, ni sus pisos, anillos, puntas, armazón, tornapuntas o cima, con más de 40 m de aire entre ellos", () => {
    for (const k of [1, 1.5]) {
      const Lk = buildS1Layout(k);
      for (const t of Lk.towers) {
        type B = { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number };
        const parts: B[] = [
          ...t.floors.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })),
          ...t.tips.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })),
          ...t.rings.flatMap((r) => r.rects.map((q) => ({ ...q, y0: r.y - 1, y1: r.y + 8 }))),
          ...t.frame,
          ...t.braces.map((b) => ({ x0: Math.min(b.foot.x, b.head.x), x1: Math.max(b.foot.x, b.head.x), z0: Math.min(b.foot.z, b.head.z), z1: Math.max(b.foot.z, b.head.z), y0: Math.min(b.foot.y, b.head.y), y1: Math.max(b.foot.y, b.head.y) })),
          { ...t.base, y0: -3, y1: t.rootHeight },
          ...(t.cima ? [{ ...t.cima.rect, y0: t.cima.y - 1, y1: t.cima.y + 40 }] : []),
        ].filter((p) => Number.isFinite(p.x0) && Number.isFinite(p.y0));
        for (const l of GLOBE.layers)
          for (const b of layerBoxes(l))
            for (const p of parts) {
              if (p.y1 < l.y0 || p.y0 > l.y1) continue;
              const dx = Math.max(p.x0 - b.x1, b.x0 - p.x1, 0);
              const dz = Math.max(p.z0 - b.z1, b.z0 - p.z1, 0);
              // The foot at sea level is the sea's own shape (inside the caps); above it, 40 m of air at least.
              if (l.y0 >= 16) expect(Math.hypot(dx, dz), `${k} ${t.id} ${l.y0}`).toBeGreaterThan(40);
            }
      }
    }
  });

  it("de una pieza desde el mar, sin tocar los árboles, con sitio para el huevo y las ballenas", () => {
    const G = buildGlobe();
    // One piece: every cell reached from the foot through its sides or the layer under or over it.
    const all = new Set<string>();
    G.layers.forEach((l, n) => l.cells.forEach((c) => all.add(`${n},${c}`)));
    const seen = new Set<string>();
    const todo = [...G.layers[0]!.cells].map((c) => `0,${c}`);
    while (todo.length) {
      const k = todo.pop()!;
      if (seen.has(k) || !all.has(k)) continue;
      seen.add(k);
      const [n, i, j] = k.split(",").map(Number) as [number, number, number];
      todo.push(`${n + 1},${i},${j}`, `${n - 1},${i},${j}`, `${n},${i + 1},${j}`, `${n},${i - 1},${j}`, `${n},${i},${j + 1}`, `${n},${i},${j - 1}`);
    }
    expect(seen.size).toBe(all.size);
    // Never in a tree's floors, tips or base.
    for (const t of L.towers) {
      const parts = [...t.floors.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })), ...t.tips.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })), { ...t.base, y0: -3, y1: t.rootHeight }];
      for (const l of G.layers) for (const b of layerBoxes(l)) for (const p of parts) expect(p.x1 > b.x0 && p.x0 < b.x1 && p.z1 > b.z0 && p.z0 < b.z1 && p.y1 > l.y0 && p.y0 < l.y1, t.id).toBe(false);
    }
    // The egg hangs in water (globo.test.ts checks it whole).
    const wet = (x: number, y: number, z: number) => G.layers.some((l) => l.y0 <= y && l.y1 > y && l.cells.has(`${Math.floor(x / GLOBE_CELL)},${Math.floor(z / GLOBE_CELL)}`));
    expect(wet(G.huevo.x, G.huevo.y, G.huevo.z)).toBe(true);
  });

  it("el agua del globo son sus celdas, capa a capa (se nada en ella desde el mar hasta arriba)", () => {
    const water = L.world.waters.filter((w) => w.area === AQUARIUM_AREA);
    for (const l of GLOBE.layers) {
      const boxes = water.filter((w) => w.yBottom === l.y0);
      const sum = boxes.reduce((s, q) => s + (q.x1 - q.x0) * (q.z1 - q.z0), 0);
      expect(sum, String(l.y0)).toBeCloseTo(l.cells.size * GLOBE_CELL * GLOBE_CELL);
      expect(layerBoxes(l).length, String(l.y0)).toBe(boxes.length);
    }
    // Straight up its middle there is water all the way to the top.
    for (let y = 0; y < GLOBE.topY - GLOBE_CELL; y += 4) expect(water.some((w) => w.yBottom <= y && w.yTop > y && GLOBE.x > w.x0 && GLOBE.x < w.x1 && GLOBE.z > w.z0 && GLOBE.z < w.z1), String(y)).toBe(true);
    expect(globeTopAt(GLOBE.x, GLOBE.z)).toBeCloseTo(GLOBE.topY, -1);
  });

  it("el globo no toca ningún árbol", () => {
    const water = L.world.waters.filter((w) => w.area === AQUARIUM_AREA);
    for (const t of L.towers) {
      const parts = [...t.floors.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })), ...t.tips.map((f) => ({ ...f.rect, y0: f.y - 1, y1: f.y + 8 })), { ...t.base, y0: -3, y1: t.rootHeight }];
      for (const p of parts) for (const w of water) expect(p.x1 > w.x0 && p.x0 < w.x1 && p.z1 > w.z0 && p.z0 < w.z1 && p.y1 > w.yBottom && p.y0 < w.yTop, `${t.id} / ${w.id}`).toBe(false);
    }
  });

  it("el embrión, en su huevo junto a donde duerme el pulpo; no es un sólido fijo (sanctuary-one.ts lo añade solo mientras el huevo está entero, T12); las alfombras vuelan por encima del globo", () => {
    const e = embryoBox();
    expect((e.y0 + e.y1) / 2).toBeCloseTo(GLOBE.huevo.y);
    expect((e.x0 + e.x1) / 2).toBeCloseTo(GLOBE.huevo.x);
    expect(L.world.solids.some((q) => q.x0 === e.x0 && q.y0 === e.y0 && q.z1 === e.z1)).toBe(false);
    expect(GLOBE.embryo).toBeCloseTo(RECIEN_NACIDO_M);
    for (const s of L.carpets) expect(s.lane.hi, s.id).toBeGreaterThan(GLOBE.topY);
  });

  it("el pulpo recién nacido, con los brazos cortos, cabe holgado en el globo; de adulto lo llena de brazos (T12; T39)", () => {
    const layer = GLOBE.layers.find((l) => l.y0 <= GLOBE.huevo.y && l.y1 > GLOBE.huevo.y)!;
    const wide = 2 * Math.sqrt((layer.cells.size * GLOBE_CELL * GLOBE_CELL) / Math.PI);
    expect(span(0)).toBeLessThan(wide / 2);
    expect(span(300)).toBeGreaterThan(wide);
  });

  it("ningún animal vive en el globo: es solo del pulpo dormido, de su huevo y de la cabeza de la anaconda, de uno en uno (T41, D29)", () => {
    const water = L.world.waters.filter((w) => w.area === AQUARIUM_AREA);
    const wet = (x: number, y: number, z: number) => water.some((w) => w.yBottom <= y && w.yTop > y && x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1);
    const animales = L.instances.filter((i) => model(i.model).category === "animal");
    expect(animales.length).toBeGreaterThan(50);
    for (const i of animales) {
      expect(i.area, i.name).not.toBe(AQUARIUM_AREA);
      expect(wet(i.x, i.y, i.z), i.name).toBe(false);
    }
  });
  it("la luz del globo entra por su piel: bajo el mar, por la superficie; dentro del globo, por su lado más cercano (Berón 2026-11-22)", () => {
    // In the sea, the deeper the darker, whatever is above (the column of the nozzle does not darken the sea).
    expect(globeDepth(GLOBE.x, -3, GLOBE.z)).toBeCloseTo(2.75, 5);
    expect(globeDepth(GLOBE.x, -12, GLOBE.z)).toBeGreaterThan(globeDepth(GLOBE.x, -3, GLOBE.z));
    // In the belly, never deeper than its half-width: the sky lights it from the side.
    const half = Math.sqrt((GLOBE.layers.reduce((n, l) => Math.max(n, l.cells.size), 0) * GLOBE_CELL * GLOBE_CELL) / Math.PI);
    const d = globeDepth(GLOBE.x, GLOBE.centroY, GLOBE.z);
    expect(d).toBeGreaterThan(20);
    expect(d).toBeLessThanOrEqual(half + GLOBE_CELL);
    // Near its top, shallow.
    expect(globeDepth(GLOBE.x, GLOBE.topY - 4, GLOBE.z)).toBeLessThanOrEqual(8);
  });
  it("se nada desde el mar hasta dentro del globo, mirando arriba (Berón 2026-11-22: «en el globo de agua no puedo nadar»)", () => {
    const L = buildS1Layout(1);
    const ix = new WalkIndex(L.world);
    let y = -3;
    const w = new FreeWalk((x, z) => ix.near(x, z, y), { walk: 1.6, swim: 1.2 }, 0);
    let b: Body = { x: GLOBE.x + 4, y: -3, z: GLOBE.z + 4, motion: "agua", area: AQUARIUM_AREA };
    for (let t = 0; t < 60; t += 0.1) {
      const c = w.carry(0.1, b);
      b = c.body;
      y = b.y;
      if (!c.busy) b = w.move(0.1, b, { forward: 1, right: 0, yaw: 0, pitch: 1.4, run: true });
    }
    expect(b.motion).toBe("agua");
    expect(b.y).toBeGreaterThan(100);
  });
  it("los casquetes y la isla, más grandes y cerca de los árboles (T27, D4 y D6): su orilla de fuera a CAPS_OUT, el hielo 1,69 veces su área de Cold Sanctuary", () => {
    const caps = new Map<string, number>();
    // K8: the coast is laid on the ring with the glacier, as one cap.
    const cap = (l: (typeof live)[number]) => (capOf(l) === "Costa" ? "Glaciar" : capOf(l));
    for (const l of live) caps.set(cap(l), Math.max(caps.get(cap(l)) ?? 0, Math.hypot(l.x - SEA.x, l.z - SEA.z) + l.r));
    for (const [c, out] of caps) {
      expect(out, c).toBeLessThanOrEqual(CAPS_OUT + 0.01);
      expect(out, c).toBeGreaterThan(CAPS_OUT - 6);
    }
    const hub = LOBES.find((l) => l.name === "Centro:Hub")!;
    expect(hub.r).toBeCloseTo(42 * 1.3);
  });

  it("el camino de la anaconda (D5 y D6): un círculo de agua libre alrededor del glaciar y los casquetes, dentro de las bases de los árboles, que roza la orilla de fuera de cada casquete (el puente)", () => {
    const A = ANILLO_ANACONDA;
    const inner = A.r - A.ancho / 2;
    const outer = A.r + A.ancho / 2;
    for (const [n, l] of LOBES.entries()) {
      if (l.r <= 0) continue;
      for (let k = 0; k < 72; k++) {
        const a = (k / 72) * Math.PI * 2;
        const x = l.x + Math.cos(a) * lobeRadius(l, n, l.x + Math.cos(a), l.z + Math.sin(a));
        const z = l.z + Math.sin(a) * lobeRadius(l, n, l.x + Math.cos(a), l.z + Math.sin(a));
        expect(Math.hypot(x - A.x, z - A.z), l.name).toBeLessThan(inner);
      }
    }
    const reach = new Map<string, number>();
    for (const l of live) reach.set(capOf(l), Math.max(reach.get(capOf(l)) ?? 0, Math.hypot(l.x - A.x, l.z - A.z) + l.r));
    for (const [c, r] of reach) expect(inner - r, c).toBeLessThan(A.ancho / 2);
    for (const t of L.towers) {
      const b = t.base;
      const nx = Math.max(b.x0, Math.min(A.x, b.x1));
      const nz = Math.max(b.z0, Math.min(A.z, b.z1));
      expect(Math.hypot(nx - A.x, nz - A.z), t.id).toBeGreaterThan(outer + 1);
    }
  });

  it("su recorrido (T47, D37): un círculo por fuera de los edificios-árbol y los icebergs donde su cuerpo sumergido no toca nada y su largo cabe holgado (no se muerde la cola)", () => {
    const R = RECORRIDO_ANACONDA;
    const t = tamanoAnaconda(escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO));
    expect(cabeHolgada(t.largo, R.r)).toBe(true);
    // Her old ring was too short for her: 1,8 laps.
    expect(cabeHolgada(t.largo, ANILLO_ANACONDA.r)).toBe(false);
    // Her half-width at a depth under the top of her back (LOMO over the water).
    const medio = (hondo: number) => anchoA(t.grosor / 2, hondo + WATER_Y + LOMO) / 2;
    for (const esc of [1, 1.5]) {
      const M = esc === 1 ? L : buildS1Layout(esc);
      const pts: { x: number; z: number; hondo: number; que: string }[] = [];
      const rect = (r: { x0: number; x1: number; z0: number; z1: number }, hondo: number, que: string) => {
        for (let x = r.x0; x <= r.x1 + 1e-6; x += Math.max(1, (r.x1 - r.x0) / 20)) for (let z = r.z0; z <= r.z1 + 1e-6; z += Math.max(1, (r.z1 - r.z0) / 20)) pts.push({ x, z, hondo, que });
      };
      // Whatever stands in the sea: the trees' bases (their hulls, 3 m), their trunks (down to TRUNK_ROOT_Y), the icebergs (their keels, the drifting one all along its way).
      for (const f of M.world.floors) if (Math.abs(f.y) < 1 && !f.area.startsWith("hielo:")) rect(f, f.area.startsWith("iceberg") ? VARADO.keel : BASE.hull, f.id);
      for (const tw of M.towers) rect({ x0: tw.x - tw.trunkHalf - 2, x1: tw.x + tw.trunkHalf + 2, z0: tw.z - tw.trunkHalf - 2, z1: tw.z + tw.trunkHalf + 2 }, -TRUNK_ROOT_Y, `tronco ${tw.id}`);
      const v = M.instances.find((q) => q.model === VARADO.id)!;
      for (const b of bergSolids(VARADO, { x: v.x, z: v.z, rot: v.rot }, 0)) rect(b, VARADO.keel, VARADO.id);
      for (let k = 0; k <= 10; k++) for (const b of bergSolids(DERIVA, { x: DRIFT.a.x + ((DRIFT.b.x - DRIFT.a.x) * k) / 10, z: DRIFT.a.z + ((DRIFT.b.z - DRIFT.a.z) * k) / 10, rot: DRIFT.rot }, 0)) rect(b, DERIVA.keel, DERIVA.id);
      expect(pts.length).toBeGreaterThan(1000);
      for (const p of pts) expect(Math.abs(Math.hypot(p.x - R.x, p.z - R.z) - R.r) - medio(p.hondo), `${esc} ${p.que}`).toBeGreaterThan(30);
    }
  });
});
