import { describe, expect, it } from "vitest";
import { CEDRO, CEDRO_PARED, blockCorners, blockFrame, fibonacciDirs, inBlock, raizFlotante, wallSpacing, wallTree, type V3, type WallRoom } from "./arboles-colosales";

/** A sphere like the hall's (R 1025 m round the origin), its middle kept clear within 790 m, a sector kept clear too. */
const R = 1025;
const C = { x: 0, y: 0, z: 0 };
const dist = (p: V3) => Math.hypot(p.x, p.y, p.z);
const sector = (p: V3) => p.y < 200 && Math.abs(Math.atan2(p.z, p.x) + Math.PI / 2) < 0.3;
const feet = fibonacciDirs(24, 40);
const room: WallRoom = { centre: C, r: R, feet, free: (p, m) => dist(p) >= 790 + m && !sector(p), waterY: 0, sky: 170 };
const grow = (k: number, lake?: { az: number; joinY: number }) => wallTree(`t${k}`, k, room, lake);
const slopeDeg = (b: { a: V3; b: V3 }) => (Math.asin(Math.min(1, Math.abs(blockFrame(b as never).ay.y))) * 180) / Math.PI;

describe("árboles colosales de la pared: cedros del Líbano de bloques girados que nacen de la pared (T52, D44)", () => {
  const trees = feet.map((_, k) => grow(k)).filter((t) => t !== undefined);
  // The highest: born near the upper pole, hanging into the hall.
  const t = grow(0)!;
  const crown = t.wood.filter((b) => b.kind !== "raiz");

  it("repartidos a igual distancia: una red de Fibonacci, cada pie con la misma parte de la pared (sus vecinos a 657–712 m)", () => {
    const sp = wallSpacing(feet, R);
    expect(sp.min).toBeGreaterThan(650);
    expect(sp.max).toBeLessThan(720);
    expect(sp.max / sp.min).toBeLessThan(1.1);
    for (const u of feet) expect(Math.hypot(u.x, u.y, u.z)).toBeCloseTo(1, 9);
    // As many over the equator as under it.
    expect(feet.filter((u) => u.y > 0).length).toBe(12);
    expect(CEDRO_PARED.value.count).toBeGreaterThanOrEqual(20);
  });

  it("nace de la pared y crece hacia dentro, como un marco: nada entra en el centro ni en lo que la nave guarda libre, ni sale de la pared", () => {
    for (const g of trees) {
      expect(dist(g.foot)).toBeCloseTo(R, 6);
      expect(-(g.axis.x * g.foot.x + g.axis.y * g.foot.y + g.axis.z * g.foot.z) / R, g.id).toBeGreaterThan(Math.cos((CEDRO_PARED.value.tiltDeg * Math.PI) / 180) - 1e-9);
      expect(g.depth).toBeLessThanOrEqual(CEDRO_PARED.value.reachIn);
      for (const b of g.wood) {
        const f = blockFrame(b);
        if (b.kind === "raiz" || b.chain === "tronco") continue;
        expect(dist(f.c), `${g.id} ${b.chain}`).toBeGreaterThan(790);
        expect(dist(f.c), `${g.id} ${b.chain}`).toBeLessThan(R - CEDRO.roofGap.value + 1e-6);
        expect(sector(f.c), `${g.id} ${b.chain}`).toBe(false);
      }
    }
  });

  it("cada uno en su parte de la pared: ninguna rama pasa a la de otro", () => {
    for (const g of trees) {
      const own = feet[Number(g.id.slice(1))]!;
      for (const b of g.wood) {
        if (b.kind === "tallo") continue;
        const p = blockFrame(b).c;
        const l = dist(p);
        const dir = { x: p.x / l, y: p.y / l, z: p.z / l };
        const a = Math.acos(dir.x * own.x + dir.y * own.y + dir.z * own.z);
        for (const v of feet) if (v !== own) expect(Math.acos(dir.x * v.x + dir.y * v.y + dir.z * v.z), `${g.id} ${b.chain}`).toBeGreaterThan(a - 1e-9);
      }
    }
  });

  it("un tronco columnar y macizo, acampanado donde nace, que se abre en guías erguidas (D24)", () => {
    const trunk = t.wood.filter((b) => b.chain === "tronco");
    expect(trunk.length).toBeGreaterThan(0);
    expect(trunk[0]!.w).toBeGreaterThan(trunk.at(-1)!.w * 1.2);
    const leaders = new Set(t.wood.filter((b) => b.kind === "tallo" && b.chain.startsWith("guia")).map((b) => b.chain));
    expect(leaders.size).toBe(CEDRO.leaders.value);
    // Erect: along its axis.
    for (const b of t.wood.filter((q) => q.kind === "tallo")) {
      const f = blockFrame(b);
      expect(Math.abs(f.ay.x * t.axis.x + f.ay.y * t.axis.y + f.ay.z * t.axis.z), b.chain).toBeGreaterThan(Math.cos((30 * Math.PI) / 180));
    }
  });

  it("ramas en pisos paralelos a la pared (la del techo, horizontales): cada brazo casi a la misma distancia del centro, sus ramas en el mismo plano", () => {
    const limbs = new Map<string, typeof crown>();
    for (const b of crown.filter((q) => q.kind === "brazo")) limbs.set(b.chain, [...(limbs.get(b.chain) ?? []), b]);
    expect(new Set([...limbs.keys()].map((k) => k.split("-")[1])).size).toBe(CEDRO.tiers.value);
    expect(limbs.size).toBeGreaterThanOrEqual(CEDRO.tiers.value * (CEDRO.limbs.value - 1));
    let longest = 0;
    for (const [id, bs] of limbs) {
      const r0 = dist(bs[0]!.a);
      const reach = Math.max(...bs.map((b) => dist({ x: b.b.x - bs[0]!.a.x, y: b.b.y - bs[0]!.a.y, z: b.b.z - bs[0]!.a.z })));
      longest = Math.max(longest, reach);
      for (const b of bs) expect(Math.abs(dist(b.b) - r0), id).toBeLessThan(0.08 * reach + 6);
    }
    expect(longest, "brazos enormes").toBeGreaterThan(200);
    // Near the upper pole the tiers are level: its limbs and branches flat (a cedar's).
    for (const b of crown.filter((q) => q.kind === "brazo" || q.kind === "rama")) expect(slopeDeg(b), b.chain).toBeLessThan(40);
  });

  it("sin hojas ni flores (D32): una ramilla fina por rama, y deja ver a través", () => {
    expect("leaves" in t).toBe(false);
    const ramas = crown.filter((b) => b.kind === "rama");
    const ramillas = crown.filter((b) => b.kind === "ramilla");
    expect(ramas.length).toBeGreaterThan(20);
    expect(ramillas.length).toBeGreaterThanOrEqual(0.8 * ramas.length);
    for (const b of ramillas) expect(Math.max(b.w, b.d)).toBeLessThanOrEqual(1);
    // From below (the hall's middle), its crown hides less than a fifth of the wall behind it within 300 m of its foot.
    let hit = 0;
    let n = 0;
    const blocks = crown.filter((b) => b.kind === "brazo" || b.kind === "rama" || b.kind === "ramilla");
    for (let x = -300; x <= 300; x += 10)
      for (let z = -300; z <= 300; z += 10) {
        if (Math.hypot(x, z) > 300 || Math.hypot(x, z) < 40) continue;
        n++;
        const top = { x: t.foot.x + x, y: 0, z: t.foot.z + z };
        const d = Math.hypot(top.x, top.z);
        if (d >= R) continue;
        const wall = { ...top, y: Math.sqrt(R * R - d * d) };
        let seen = false;
        for (let k = 0; k <= 60 && !seen; k++) {
          const p = { x: (wall.x * k) / 60, y: (wall.y * k) / 60, z: (wall.z * k) / 60 };
          if (dist(p) < 790) continue;
          if (blocks.some((b) => inBlock(b, p))) seen = true;
        }
        if (seen) hit++;
      }
    expect(hit / n).toBeLessThan(0.2);
  });

  it("raíces sobre la pared alrededor de su pie, medio hundidas en la roca", () => {
    const roots = t.wood.filter((b) => b.chain.startsWith("raiz-pared"));
    expect(new Set(roots.map((b) => b.chain)).size).toBeGreaterThanOrEqual(3);
    for (const b of roots) expect(Math.abs(dist(blockFrame(b).c) - R), b.chain).toBeLessThan(b.w);
  });

  it("perchas sobre los brazos que miran arriba, sobre el lago y el paso de las alfombras, sin madera encima; nidos colgados bajo ellos", () => {
    expect(t.perches.length).toBeGreaterThan(100);
    const others = t.wood.filter((b) => b.kind !== "raiz");
    for (const p of t.perches) {
      expect(p.width).toBeGreaterThanOrEqual(CEDRO.perch.value.minWidth);
      expect(p.slopeDeg).toBeLessThanOrEqual(CEDRO.perch.value.maxSlopeDeg);
      expect(p.y).toBeGreaterThan(room.sky + 20);
      // Her headroom: no wood just over her feet.
      for (const h of [2, 6, 10]) expect(others.some((b) => inBlock(b, { x: p.x, y: p.y + h, z: p.z })), `percha (${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${p.z.toFixed(0)})`).toBe(false);
    }
    expect(t.nests.length).toBeGreaterThanOrEqual(CEDRO.tiers.value * 2);
    // Under the water, none.
    for (const g of trees) if (g.foot.y < -200) expect(g.perches.length, g.id).toBe(0);
  });

  it("donde la pared deja poco sitio (o lo guarda la nave) no crece: ningún árbol de menos de su hondura mínima", () => {
    for (const g of trees) expect(g.depth).toBeGreaterThanOrEqual(CEDRO_PARED.value.minDepth);
    const thin: WallRoom = { ...room, free: (p, m) => dist(p) >= 1010 + m };
    expect(wallTree("x", 0, thin)).toBeUndefined();
  });

  it("uno lleva su raíz larga por la pared hasta el lago: la corteza donde se agarra la abeja, vertical y mirando a la nave", () => {
    const k = feet.findIndex((u) => u.y * R > 400 && u.y * R < 600);
    const g = grow(k, { az: Math.atan2(feet[k]!.z, feet[k]!.x) + 0.2, joinY: 250 })!;
    const root = g.wood.filter((b) => b.chain === "raiz-lago");
    expect(Math.min(...root.flatMap((b) => blockCorners(b).map((q) => q.y)))).toBeLessThan(room.waterY - 5);
    const c = g.reposo!;
    expect(c.y0).toBeGreaterThan(room.waterY);
    expect(c.y1).toBeGreaterThan(c.y0 + 100);
    for (const y of [c.y0, (c.y0 + c.y1) / 2, c.y1]) {
      const p = c.at(y);
      const q = { x: p.x, y, z: p.z };
      // On the bark: out of the wood by less than a metre and a half, facing the middle.
      expect(root.some((b) => inBlock(b, q)), `${y}`).toBe(false);
      expect(root.some((b) => inBlock(b, { x: q.x - c.nx * 1.5, y, z: q.z - c.nz * 1.5 })), `${y}`).toBe(true);
      expect(c.nx * p.x + c.nz * p.z).toBeLessThan(0);
    }
    expect(grow(k)!.reposo).toBeUndefined();
  });

  it("barato: menos de 260 bloques por árbol", () => {
    for (const g of trees) expect(g.wood.length, g.id).toBeLessThan(260);
  });

  it("es el mismo árbol cada vez", () => {
    expect(JSON.stringify(grow(0)!.wood.slice(0, 40))).toBe(JSON.stringify(t.wood.slice(0, 40)));
  });

  it("la raíz a flote de un edificio (hasta T51): su rellano a ras del agua y la raíz bajo él", () => {
    const r = raizFlotante({ id: "x", x: 100, z: 50 }, 0, 2000);
    expect(r.foot.landing.x1 - r.foot.landing.x0).toBeGreaterThan(9.6);
    expect(r.solids).toEqual([]);
    expect(Math.max(...blockCorners(r.wood).map((q) => q.y))).toBeLessThan(0);
  });
});
