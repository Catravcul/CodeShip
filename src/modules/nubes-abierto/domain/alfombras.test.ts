import { describe, expect, it } from "vitest";
import { NODOS, PARADA_ISLA, PUERTA_ISLA, giroDe } from "../data/nubes-abierto";
import { flightSpeed, route } from "../../sanctuary-one/domain/motion";
import { VUELO_ALFOMBRA, paradas, rutaAlfombra } from "./alfombras";
import { corners } from "./modelo.test-util";
import { plantado } from "./plantado";
import { Solidos } from "./solidos";
import { agua, altura, dentro } from "./terreno";

const PARADAS = paradas(altura);
/** Every way, a point each few metres (without its ends, on the pads). */
const VIAS = PARADAS.flatMap((a) => PARADAS.filter((b) => b !== a).map((b) => {
  const w = rutaAlfombra(a, b).slice(1);
  return { de: a, a: b, pts: w.slice(1).flatMap((q, i) => [0, 0.2, 0.4, 0.6, 0.8].map((f) => ({ x: w[i]!.x + (q.x - w[i]!.x) * f, y: w[i]!.y + (q.y - w[i]!.y) * f, z: w[i]!.z + (q.z - w[i]!.z) * f }))).filter((q) => Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z) > 2) };
}));

describe("las alfombras entre las islas", () => {
  it("una parada en cada isla y otra en la pradera, y de cada una se va a todas", () => {
    expect(PARADAS.map((p) => p.id)).toEqual(["llegada", ...NODOS.map((n) => n.id)]);
    expect(VIAS).toHaveLength(110);
    for (const { de, a, pts } of VIAS) {
      const r = route(rutaAlfombra(de, a));
      let t = 0;
      for (let s = 0; s < r.length; t += 0.1) s += flightSpeed(r, s, VUELO_ALFOMBRA) * 0.1;
      expect(t, `${de.id} → ${a.id}`).toBeLessThan(75);
      expect(pts.length).toBeGreaterThan(100);
    }
  });

  it("cada parada, en suelo llano y libre, y ningún vuelo toca un edificio ni su isla", () => {
    const mal: string[] = [];
    for (const n of NODOS) {
      const s = new Solidos(corners(`nubes-${n.id}`, [`nubes-${n.id}`, `nubes-${n.id}-vidrio`]), undefined, 92);
      const p = PARADA_ISLA[n.id]!;
      for (const [x, z] of [[0, 0], [3.8, 0], [-3.8, 0], [0, 3.8], [0, -3.8]] as const) {
        const g = s.suelo(p.x + x, p.z + z, p.y + 0.1, 0.4);
        if (typeof g !== "number" || Math.abs(g - p.y) > 0.35) mal.push(`${n.id}: la parada en ${x},${z}: ${g}`);
      }
      // And from it one walks to the building's door.
      const d = PUERTA_ISLA[n.id]!;
      const vistos = new Set<string>(["0,0"]);
      const cola: [number, number, number][] = [[0, 0, p.y]];
      for (let k = 0; k < cola.length; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const [a, b] = [cola[k]![0] + i, cola[k]![1] + j];
        const h = vistos.has(`${a},${b}`) ? "pared" : s.suelo(p.x + a * 0.5, p.z + b * 0.5, cola[k]![2], 0.45);
        if (typeof h !== "number" || h < -2) continue;
        vistos.add(`${a},${b}`);
        cola.push([a, b, h]);
      }
      if (!cola.some(([a, b]) => Math.hypot(p.x + a * 0.5 - d.x, p.z + b * 0.5 - d.z) < 1.5)) mal.push(`${n.id}: no se llega andando a la puerta`);
      const g = giroDe(n);
      const [c, q] = [Math.cos(g), Math.sin(g)];
      for (const v of VIAS) for (const w of v.pts) {
        const [a, b] = [w.x - n.x, w.z - n.z];
        if (Math.hypot(a, b) > 95) continue;
        const t = s.tramos(a * c - b * q, a * q + b * c);
        for (let k = 0; k < t.length; k += 2) if (t[k]! < w.y - n.y + 2 && t[k + 1]! > w.y - n.y - 0.5) mal.push(`${v.de.id} → ${v.a.id}: en ${n.id}, a ${(w.y - n.y).toFixed(0)} m`);
      }
    }
    expect([...new Set(mal)]).toEqual([]);
  });

  it("ni el territorio, ni sus árboles", () => {
    const p = PARADAS[0]!;
    expect(agua(p.x, p.z)).toBeUndefined();
    const altas = plantado().filter((q) => q.t > 4);
    const mal = new Set<string>();
    for (const v of VIAS) for (const w of v.pts) {
      if (!dentro(w.x, w.z) || w.y > 260) continue;
      if (w.y < altura(w.x, w.z) + 1.5) mal.add(`${v.de.id} → ${v.a.id}: suelo`);
      for (const q of altas) if (Math.hypot(w.x - q.x, w.z - q.z) < q.t * 0.35 && w.y < q.y + q.t + 1) mal.add(`${v.de.id} → ${v.a.id}: ${q.porte}`);
    }
    expect([...mal]).toEqual([]);
  });
});
