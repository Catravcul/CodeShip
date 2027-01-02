import { describe, expect, it } from "vitest";
import { apartar, enCorro, enEsfera } from "./fauna-window";

describe("mapa de fauna en esfera", () => {
  it("envuelve el escenario sobre el globo: el centro arriba, el borde a 135°, todo a su radio", () => {
    const c = enEsfera(0, 0, 650, 100);
    expect(c.y).toBeCloseTo(100);
    const b = enEsfera(650, 0, 650, 100);
    expect(Math.hypot(b.x, b.y, b.z)).toBeCloseTo(100);
    expect(Math.acos(b.y / 100)).toBeCloseTo(0.75 * Math.PI);
  });

  it("aparta los puntos que caen juntos (la osa y sus oseznos en la guarida)", () => {
    const pts = [
      { x: 50, y: 50, hogar: true },
      { x: 50, y: 50, hogar: false },
      { x: 50, y: 50, hogar: false },
      { x: 50, y: 50, hogar: false },
    ];
    apartar(pts);
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) expect(Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y)).toBeGreaterThan(8);
  });
});

describe("corro de una familia en su hogar", () => {
  it("pone a la madre y sus crías en corro alrededor de la guarida, que queda en medio", () => {
    const pts = [
      { x: 100, y: 100, hogar: true },
      { x: 100, y: 100, hogar: false },
      { x: 100, y: 100, hogar: false },
      { x: 100, y: 100, hogar: false },
    ];
    enCorro(pts);
    expect(pts[0]).toMatchObject({ x: 100, y: 100 });
    for (const q of pts.slice(1)) expect(Math.hypot(q.x - 100, q.y - 100)).toBeCloseTo(16);
  });
});
