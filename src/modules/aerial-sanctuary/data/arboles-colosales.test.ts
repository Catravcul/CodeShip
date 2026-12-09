import { describe, expect, it } from "vitest";
import { CEDRO, blockCorners, blockFrame, colossalTree, type ColossalTree } from "./arboles-colosales";

/** A rhombus like the hall's (52°): its roof up to the apex over (0, 0), its floor the mirror down to the nadir. */
const roof = (x: number, z: number) => 200 + 825 * Math.max(0, 1 - Math.max(Math.abs(x), Math.abs(z)) / 640);
const floor = (x: number, z: number) => -roof(x, z);
const SKY = 170;
const tree = (x: number, z: number, room = 150): ColossalTree =>
  colossalTree({ id: `t${x}`, x, z }, { roof, floor, room: () => room, toward: Math.atan2(-z, -x), sky: SKY });
const slopeDeg = (b: ColossalTree["wood"][number]) => (Math.asin(Math.min(1, Math.abs(blockFrame(b).ay.y))) * 180) / Math.PI;

describe("árboles colosales: cedros del Líbano de bloques girados (T37, D19, D24)", () => {
  // At half the base's radius (320 m from the middle), on the axis east.
  const t = tree(320, 0);
  const crown = t.wood.filter((b) => b.kind !== "raiz");
  const roots = t.wood.filter((b) => b.kind === "raiz");

  it("lo más alto llega a 8 m del techo (las guías de su copa); nada pasa del techo ni de las caras de abajo", () => {
    const gaps = t.wood.flatMap((b) => blockCorners(b).map((p) => roof(p.x, p.z) - p.y));
    expect(Math.min(...gaps)).toBeGreaterThan(CEDRO.roofGap.value - 0.5);
    expect(Math.min(...gaps)).toBeLessThan(CEDRO.roofGap.value + 1.5);
    for (const b of roots) for (const p of blockCorners(b)) expect(p.y - floor(p.x, p.z), b.chain).toBeGreaterThan(CEDRO.roofGap.value - 0.5);
  });

  it("un tronco columnar y macizo (2,5 m por 40 m del real) que se abre en guías erguidas, como los viejos a cielo abierto", () => {
    const H = t.top;
    expect(t.trunkWidth(t.split - 1) / H).toBeGreaterThan(0.8 * CEDRO.width.value);
    expect(t.trunkWidth(1) / t.trunkWidth(t.split - 1), "acampanado a ras del agua").toBeGreaterThanOrEqual(CEDRO.flare.value - 0.01);
    const leaders = new Set(t.wood.filter((b) => b.kind === "tallo" && b.chain.startsWith("guia")).map((b) => b.chain));
    expect(leaders.size).toBe(CEDRO.leaders.value);
    for (const b of t.wood.filter((q) => q.kind === "tallo")) expect(slopeDeg(b), b.chain).toBeGreaterThan(60);
  });

  it("ramas en pisos horizontales: cada piso a su altura, sus brazos planos y largos, sus ramas en el mismo plano", () => {
    const limbs = new Map<string, typeof crown>();
    for (const b of crown.filter((q) => q.kind === "brazo")) limbs.set(b.chain, [...(limbs.get(b.chain) ?? []), b]);
    const tiers = new Set([...limbs.keys()].map((k) => k.split("-")[1]));
    expect(tiers.size).toBe(CEDRO.tiers.value);
    expect(limbs.size).toBeGreaterThanOrEqual(CEDRO.tiers.value * (CEDRO.limbs.value - 1));
    let longest = 0;
    for (const [id, bs] of limbs) {
      const a = bs[0]!.a;
      const reach = Math.max(...bs.map((b) => Math.hypot(b.b.x - t.x, b.b.z - t.z)));
      longest = Math.max(longest, reach);
      // Level after its first stretch: no block steeper than the rule, and the whole limb within a few metres of height.
      for (const b of bs.slice(1)) expect(slopeDeg(b), id).toBeLessThanOrEqual(CEDRO.levelDeg.value);
      expect(Math.max(...bs.map((b) => Math.abs(b.b.y - a.y))), id).toBeLessThan(0.12 * reach + 4);
    }
    expect(longest, "brazos enormes").toBeGreaterThan(0.85 * 150);
    for (const b of crown.filter((q) => q.kind === "rama")) expect(slopeDeg(b), b.chain).toBeLessThanOrEqual(CEDRO.levelDeg.value);
  });

  it("copa tabular de adulto: el piso de arriba casi tan ancho como el más ancho (hacia el centro, donde hay techo)", () => {
    const reachOf = (tier: number) => Math.max(0, ...crown.filter((b) => b.kind === "brazo" && b.chain.startsWith(`brazo-${tier}-`)).map((b) => Math.hypot(b.b.x - t.x, b.b.z - t.z)));
    const all = Array.from({ length: CEDRO.tiers.value }, (_, i) => reachOf(i));
    expect(all.at(-1)!).toBeGreaterThan(0.6 * Math.max(...all));
  });

  it("la copa no baja al paso de las alfombras: bajo él, solo el tronco", () => {
    for (const b of crown) {
      if (b.kind === "tallo") continue;
      for (const p of blockCorners(b)) expect(p.y, b.chain).toBeGreaterThan(SKY + 20);
    }
  });

  it("raíces largas bajo el agua: un árbol invertido, espejo aproximado de la copa", () => {
    for (const b of roots) for (const p of blockCorners(b)) expect(p.y, b.chain).toBeLessThan(0);
    const deepest = Math.min(...roots.flatMap((b) => blockCorners(b).map((p) => p.y)));
    expect(-deepest).toBeGreaterThan(CEDRO.roots.value.depth * 0.85 * t.top);
    const rootLimbs = new Set(roots.filter((b) => b.chain.startsWith("raiz-brazo")).map((b) => b.chain.split("-")[2]));
    expect(rootLimbs.size, "pisos de raíces").toBe(CEDRO.roots.value.tiers);
    const spread = (bs: typeof roots) => Math.max(...bs.map((b) => Math.hypot(b.b.x - t.x, b.b.z - t.z)));
    expect(spread(roots)).toBeGreaterThan(0.6 * spread(crown));
    for (const b of roots.filter((q) => q.chain.startsWith("raiz-brazo"))) expect(slopeDeg(b), b.chain).toBeLessThanOrEqual(CEDRO.levelDeg.value + 10);
  });

  it("sin hojas ni flores: solo placas planas del follaje sobre las ramas, pocas (una por rama)", () => {
    expect(t.leaves.length).toBeGreaterThan(50);
    expect(t.leaves.length).toBeLessThanOrEqual(crown.filter((b) => b.kind === "rama").length + 60);
    for (const l of t.leaves) {
      expect(l.size.h).toBeLessThan(0.15 * Math.min(l.size.w, l.size.d));
      expect(Math.abs(l.tilt)).toBeLessThan(0.05);
      expect(l.c.y).toBeGreaterThan(SKY + 20);
    }
  });

  it("barato: menos de 1 400 bloques de madera por árbol", () => {
    expect(t.wood.length).toBeLessThan(1400);
  });

  it("no pasa de su sitio: ningún bloque más lejos del eje que lo que le deja la nave", () => {
    const small = tree(-250, -200, 90);
    for (const b of [...small.wood, ...small.leaves.map((l) => ({ a: l.c, b: l.c }))])
      for (const p of [b.a, b.b]) expect(Math.hypot(p.x + 250, p.z + 200)).toBeLessThan(90 + 12);
  });

  it("perchas sobre los brazos para los maestros (ni tapada ni rozada por una placa: en lo desnudo del brazo) y nidos colgados bajo ellos", () => {
    expect(t.perches.length).toBeGreaterThan(100);
    for (const p of t.perches) {
      expect(p.width).toBeGreaterThanOrEqual(CEDRO.perch.value.minWidth);
      expect(p.slopeDeg).toBeLessThanOrEqual(CEDRO.perch.value.maxSlopeDeg);
      expect(p.y).toBeGreaterThan(SKY + 20);
      for (const l of t.leaves) {
        const over = l.c.y + l.size.h / 2 >= p.y - 1 && l.c.y - p.y <= CEDRO.perch.value.headroomM;
        const dx = p.x - l.c.x;
        const dz = p.z - l.c.z;
        const u = Math.abs(dx * Math.cos(l.yaw) - dz * Math.sin(l.yaw));
        const v = Math.abs(dx * Math.sin(l.yaw) + dz * Math.cos(l.yaw));
        expect(over && u < l.size.w / 2 + 1 && v < l.size.d / 2 + 1, `percha (${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${p.z.toFixed(0)})`).toBe(false);
      }
    }
    expect(t.nests.length).toBeGreaterThanOrEqual(CEDRO.tiers.value * 2);
    for (const n of t.nests) expect(n.y).toBeGreaterThan(SKY + 10);
  });

  it("su pie: un rellano sobre una raíz, a ras del agua y libre de su tronco, con el cielo despejado hasta las alfombras", () => {
    const L = t.foot.landing;
    expect(L.x1 - L.x0).toBeGreaterThan(9.6);
    for (const s of t.solids) {
      const hit = s.x0 < L.x1 && s.x1 > L.x0 && s.z0 < L.z1 && s.z1 > L.z0 && s.y0 < SKY && s.y1 > 0;
      expect(hit).toBe(false);
    }
    expect(t.solids.some((s) => s.y0 < -50), "el tronco de las raíces, también sólido bajo el agua").toBe(true);
  });

  it("es el mismo árbol cada vez", () => {
    expect(JSON.stringify(tree(320, 0).wood.slice(0, 40))).toBe(JSON.stringify(t.wood.slice(0, 40)));
  });
});
