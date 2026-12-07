import { describe, expect, it } from "vitest";
import { GLICINIA, blockCorners, colossalTree, type ColossalTree } from "./arboles-colosales";

/** A sloped roof like the hall's pyramid (52°), its walls at 640 m and its apex over (0, 0). */
const roof = (x: number, z: number) => 200 + 825 * Math.max(0, 1 - Math.max(Math.abs(x), Math.abs(z)) / 640);
const tree = (x: number, z: number, room = 150): ColossalTree =>
  colossalTree({ id: `t${x}`, x, z }, { roof, room: () => room, toward: Math.atan2(-z, -x), sky: 170 });

describe("árboles colosales: glicinias hechas de bloques girados (T7, docs/research/glicinia.md)", () => {
  const t = tree(-64, 365);
  const all = [...t.wood.flatMap((b) => blockCorners(b)), ...t.leaves.map((l) => ({ x: l.c.x, y: l.c.y + l.size.h / 2 + l.size.w / 2, z: l.c.z }))];

  it("lo más alto llega a 8 m del techo, y lo alcanzan las ramas, no el tronco", () => {
    const gaps = all.map((p) => roof(p.x, p.z) - p.y);
    expect(Math.min(...gaps)).toBeGreaterThan(7.5);
    expect(Math.min(...gaps)).toBeLessThan(9);
    const wood = t.wood.flatMap((b) => blockCorners(b).map((p) => ({ ...p, kind: b.kind })));
    const highest = wood.reduce((a, p) => (roof(p.x, p.z) - p.y < roof(a.x, a.z) - a.y ? p : a));
    expect(["brazo", "rama", "ramilla"]).toContain(highest.kind);
    expect(t.trunkTop).toBeLessThan(0.45 * t.top);
  });

  it("el tronco cambia de ancho: en el fondo del lago, al menos 1,8 veces el de la horquilla", () => {
    expect(t.trunkWidth(-38) / t.trunkWidth(t.split - 1)).toBeGreaterThanOrEqual(GLICINIA.flare.value);
  });

  it("tres tallos enroscados en sentido horario y seis brazos gruesos (regla de Leonardo) que suben más que el tronco y caen", () => {
    expect(new Set(t.wood.filter((b) => b.kind === "tallo").map((b) => b.chain)).size).toBe(GLICINIA.stems.value + 1);
    const arms = new Map<string, typeof t.wood>();
    for (const b of t.wood.filter((q) => q.kind === "brazo")) arms.set(b.chain, [...(arms.get(b.chain) ?? []), b]);
    expect(arms.size).toBe(GLICINIA.arms.value);
    for (const [, bs] of arms) {
      expect(bs[0]!.w, "grueso al nacer").toBeGreaterThan(0.35 * t.trunkWidth(t.split - 1));
      const peak = Math.max(...bs.map((b) => b.b.y));
      expect(peak, "sube más que el tronco").toBeGreaterThan(t.trunkTop + 0.3 * (t.top - t.trunkTop));
      expect(bs.at(-1)!.b.y, "y cae al final").toBeLessThan(peak - 30);
    }
  });

  it("cada bloque está girado y no hay dos tamaños iguales en una cadena: como el CubeTree de Cold Sanctuary", () => {
    const lengths = new Set(t.wood.map((b) => Math.round(Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y, b.b.z - b.a.z))));
    expect(lengths.size).toBeGreaterThan(15);
    expect(t.wood.every((b) => Math.abs(b.turn) > 0.01 || Math.abs(b.b.y - b.a.y) < 0.99 * Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y, b.b.z - b.a.z))).toBe(true);
  });

  it("mucho follaje y racimos rosas que cuelgan por encima del paso de las alfombras", () => {
    expect(t.leaves.length).toBeGreaterThan(1200);
    expect(t.racemes.length).toBeGreaterThan(1200);
    for (const r of t.racemes) expect(GLICINIA.pinks.value).toContain(r.tone);
    for (const r of t.racemes) expect(r.len).toBeGreaterThanOrEqual(GLICINIA.raceme.value.min);
    expect(Math.min(...t.racemes.map((r) => r.p.y - r.len))).toBeGreaterThan(170 + 10);
    expect(Math.min(...t.leaves.map((l) => l.c.y - l.size.h))).toBeGreaterThan(170 + 10);
  });

  it("sin restos de árbol-edificio: nada del árbol sobre el agua por debajo de las alfombras salvo su tronco", () => {
    for (const b of t.wood) {
      if (b.kind === "tallo" || b.kind === "raiz") continue;
      expect(Math.min(b.a.y, b.b.y), `${b.kind} ${b.chain}`).toBeGreaterThan(t.split - 6);
    }
    for (const b of t.wood.filter((q) => q.kind === "raiz")) for (const p of blockCorners(b)) expect(p.y, "las raíces, bajo el agua").toBeLessThan(0);
  });

  it("la copa no baja al paso de las alfombras: solo el tronco y el arranque de los brazos están por debajo", () => {
    for (const b of t.wood) {
      if (b.kind === "tallo" || b.kind === "raiz") continue;
      for (const p of blockCorners(b)) if (p.y < 170 + 10) expect(Math.hypot(p.x - t.x, p.z - t.z), `${b.chain}`).toBeLessThan(60);
    }
  });

  it("no pasa de su sitio: ningún bloque más lejos del eje que lo que le deja la nave", () => {
    const small = tree(-420, -105, 90);
    for (const b of [...small.wood, ...small.leaves.map((l) => ({ a: l.c, b: l.c }))])
      for (const p of [b.a, b.b]) expect(Math.hypot(p.x + 420, p.z + 105)).toBeLessThan(90 + 12);
  });

  it("perchas en las ramas para los insectos gigantes y sitios para sus nidos colgados", () => {
    expect(t.perches.length).toBeGreaterThan(80);
    for (const p of t.perches) {
      expect(p.width).toBeGreaterThanOrEqual(GLICINIA.perch.value.minWidth);
      expect(p.y).toBeGreaterThan(t.split);
    }
    expect(t.nests.length).toBeGreaterThanOrEqual(GLICINIA.arms.value * 3);
  });

  it("su pie: un rellano sobre una raíz, a ras del agua y libre de su tronco, con el cielo despejado hasta las alfombras", () => {
    const L = t.foot.landing;
    expect(L.x1 - L.x0).toBeGreaterThan(9.6);
    for (const s of t.solids) {
      const hit = s.x0 < L.x1 && s.x1 > L.x0 && s.z0 < L.z1 && s.z1 > L.z0 && s.y0 < 170 && s.y1 > 0;
      expect(hit).toBe(false);
    }
  });

  it("es el mismo árbol cada vez", () => {
    expect(JSON.stringify(tree(-64, 365).wood.slice(0, 20))).toBe(JSON.stringify(t.wood.slice(0, 20)));
  });
});
