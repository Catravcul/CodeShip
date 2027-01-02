import { describe, expect, it } from "vitest";
import { CAUCES, HABITATS_TIERRA, LLEGADA_TIERRA, NODOS_TIERRA } from "../data/earth-medium";
import { MallaTierra, agua, altura, alturaIsla, curso, habitatEn, hacia } from "./terreno";

const rejilla = (paso: number): { x: number; z: number }[] => {
  const out = [];
  for (let x = -1100; x <= 1100; x += paso) for (let z = -850; z <= 850; z += paso) if (hacia(x, z) < 0.97) out.push({ x, z });
  return out;
};

describe("el terreno de earth medio (la plantilla y la lámina de la carpeta)", () => {
  it("once edificios, en el perímetro y separados; el Maestro y la Terminal, vecinos", () => {
    expect(NODOS_TIERRA.map((n) => n.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    for (const n of NODOS_TIERRA) {
      expect(hacia(n.x, n.z), n.id).toBeGreaterThan(0.7);
      // (Its island whole inside the edge.)
      for (let a = 0; a < 6.28; a += 0.4) expect(hacia(n.x + 84 * Math.cos(a), n.z + 84 * Math.sin(a)), n.id).toBeLessThan(0.99);
    }
    const d = (a: string, b: string): number => {
      const [p, q] = [a, b].map((id) => NODOS_TIERRA.find((n) => n.id === id)!) as [(typeof NODOS_TIERRA)[number], (typeof NODOS_TIERRA)[number]];
      return Math.hypot(p.x - q.x, p.z - q.z);
    };
    const pares = NODOS_TIERRA.flatMap((a, i) => NODOS_TIERRA.slice(i + 1).map((b) => ({ par: `${a.id}-${b.id}`, d: d(a.id, b.id) }))).sort((a, b) => a.d - b.d);
    expect(pares[0]!.par).toBe("maestro-terminal");
    expect(pares[0]!.d).toBeGreaterThan(200);
    expect(pares[1]!.d).toBeGreaterThan(300);
  });

  it("bajo cada isla el suelo es llano, seco y deja 45 m: la fauna pasa por debajo", () => {
    for (const n of NODOS_TIERRA)
      for (let a = 0; a < 6.28; a += 0.5)
        for (const r of [0, 40, 80]) {
          const [x, z] = [n.x + r * Math.cos(a), n.z + r * Math.sin(a)];
          expect(alturaIsla(n) - altura(x, z), `${n.id} ${r}`).toBeGreaterThan(43);
          expect(agua(x, z), n.id).toBeUndefined();
        }
  });

  it("cada hábitat está donde lo pinta la lámina, y los cuatro ocupan algo; el centro es de la reserva", () => {
    for (const h of HABITATS_TIERRA) expect(habitatEn(h.x, h.z), h.id).toBe(h.id);
    const cuenta = new Map<string, number>();
    const ps = rejilla(30);
    for (const p of ps) cuenta.set(habitatEn(p.x, p.z), (cuenta.get(habitatEn(p.x, p.z)) ?? 0) + 1);
    const parte = (id: string): number => cuenta.get(id)! / ps.length;
    expect(parte("bosque")).toBeGreaterThan(0.3);
    expect(parte("llanura")).toBeGreaterThan(0.2);
    expect(parte("humedal")).toBeGreaterThan(0.1);
    expect(parte("lomas")).toBeGreaterThan(0.02);
  });

  it("el río corre cuesta abajo, con agua en todo su curso, y fuera de su cauce la tierra queda por encima", () => {
    for (const c of CAUCES) for (const [x, z] of curso(c.p)) if (hacia(x, z) < 1.2) expect(agua(x, z), `${c.id} ${x.toFixed()},${z.toFixed()}`).toBeDefined();
    const nivel = curso(CAUCES[0]!.p).filter(([x, z]) => hacia(x, z) < 1).map(([x, z]) => agua(x, z)!);
    expect(nivel[0]!).toBeGreaterThan(nivel[nivel.length - 1]! + 5);
  });

  it("donde llega hay suelo seco y llano, y la malla sigue a la forma", () => {
    const m = new MallaTierra();
    const y = m.suelo(LLEGADA_TIERRA.x, LLEGADA_TIERRA.z)!;
    expect(agua(LLEGADA_TIERRA.x, LLEGADA_TIERRA.z)).toBeUndefined();
    expect(habitatEn(LLEGADA_TIERRA.x, LLEGADA_TIERRA.z)).toBe("llanura");
    for (const [i, j] of [[6, 0], [-6, 0], [0, 6], [0, -6]] as const) expect(Math.abs(m.suelo(LLEGADA_TIERRA.x + i, LLEGADA_TIERRA.z + j)! - y)).toBeLessThan(1.2);
    for (const p of rejilla(97)) expect(Math.abs(m.suelo(p.x, p.z)! - altura(p.x, p.z)), `${p.x},${p.z}`).toBeLessThan(9);
    expect(m.suelo(5000, 0)).toBeUndefined();
  });
});
