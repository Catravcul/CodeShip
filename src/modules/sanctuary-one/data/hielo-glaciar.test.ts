import { describe, expect, it } from "vitest";
import { ICEBERGS_GLACIARES, ICE_FACTS, MAR_ABIERTO, MONTES, RUMBO_GLACIAR, calado, pedazosDe, solidoBerg } from "./hielo-glaciar";
import { LOBES, TOWERS, onLand } from "./site";
import { VARADO, bergAt, bergHalf } from "./iceberg";

describe("el hielo como se ve (Berón 2026-12-17: las fotos del Ártico)", () => {
  it("los icebergs de glaciar: todos colocados, de formas variadas y dentro de las clases reales (pequeño o mediano)", () => {
    expect(ICEBERGS_GLACIARES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(ICEBERGS_GLACIARES.map((b) => b.shape)).size).toBeGreaterThanOrEqual(5);
    const { small, medium } = ICE_FACTS.sizes;
    for (const b of ICEBERGS_GLACIARES) {
      const enClase = (c: { h: readonly number[]; l: readonly number[] }) => b.height >= c.h[0]! && b.height <= c.h[1]! && b.length >= c.l[0]! && b.length <= c.l[1]!;
      expect(enClase(small) || enClase(medium), b.id).toBe(true);
      expect(calado(b)).toBeGreaterThan(0);
      expect(calado(b)).toBeLessThanOrEqual(40);
    }
  });

  it("en el mar abierto: lejos de los troncos, los casquetes, la isla de hielo varada y entre sí", () => {
    const v = bergAt(VARADO, 225);
    for (const b of ICEBERGS_GLACIARES) {
      const half = Math.hypot(b.length, b.width) / 2;
      const r = Math.hypot(b.x, b.z);
      expect(r).toBeGreaterThanOrEqual(MAR_ABIERTO.r0);
      expect(r).toBeLessThanOrEqual(MAR_ABIERTO.r1);
      expect(onLand(b.x, b.z)).toBe(false);
      for (const t of TOWERS) expect(Math.hypot(b.x - t.x, b.z - t.z), b.id).toBeGreaterThan(half + 59);
      for (const l of LOBES) if (l.r > 0) expect(Math.hypot(b.x - l.x, b.z - l.z), `${b.id} ${l.name}`).toBeGreaterThan(l.r + half);
      expect(Math.hypot(b.x - v.x, b.z - v.z)).toBeGreaterThan(bergHalf(VARADO) + half);
      for (const q of ICEBERGS_GLACIARES) if (q !== b) expect(Math.hypot(b.x - q.x, b.z - q.z)).toBeGreaterThan(half);
      // Her solid sits inside its plan.
      const s = solidoBerg(b);
      expect(s.x1 - s.x0).toBeLessThan(b.length + b.width);
    }
  });

  it("cada uno suelta brash, growlers y algún bergy bit a su alrededor, con sus tamaños reales", () => {
    for (const b of ICEBERGS_GLACIARES) {
      const p = pedazosDe(b);
      expect(p.length).toBeGreaterThan(15);
      for (const q of p) expect(q.h).toBeLessThanOrEqual(ICE_FACTS.sizes.bergyBit.h[1]);
      expect(p.some((q) => q.h >= 1)).toBe(true);
    }
  });

  it("los montes, más allá de donde el piteraq la devuelve, y el campo de hielo hacia el glaciar", () => {
    expect(MONTES.r0).toBeGreaterThan(2200);
    expect(MONTES.pico[1]).toBeGreaterThan(MONTES.meseta[1]);
    expect(Number.isFinite(RUMBO_GLACIAR)).toBe(true);
  });
});
