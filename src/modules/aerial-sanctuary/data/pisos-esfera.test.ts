import { describe, expect, it } from "vitest";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { ESFERAS_PISO, burbujaPiso, centroEsfera, cubierta, ladoHaciaCentro, radioCubierta, radioPara, rellano, sueloEsfera } from "./pisos-esfera";
import { dentro } from "../domain/vuelo-esferas";

describe("los pisos en esferas de cristal alrededor del centro (D43, D48)", () => {
  it("una esfera por piso del santuario 1, por la cima de Ciencias y por el piso especial; ninguna repetida", () => {
    for (const t of TOWERS) {
      t.floors.forEach((_, i) => expect(ESFERAS_PISO.filter((d) => d.tower === t.id && d.piso === i).length, `${t.id} ${i}`).toBe(1));
      if (t.cima) expect(ESFERAS_PISO.filter((d) => d.tower === t.id && d.cima).length, t.id).toBe(1);
    }
    expect(ESFERAS_PISO.filter((d) => d.especial).length).toBe(1);
    expect(new Set(ESFERAS_PISO.map((d) => d.id)).size).toBe(ESFERAS_PISO.length);
  });

  it("cada piso mira al centro con el lado que mejor le da (su frente, +z, del santuario 1)", () => {
    expect(ladoHaciaCentro(-90)).toBe(0); // south of the middle: its front north (+z)
    expect(ladoHaciaCentro(180)).toBe(1); // west: +x
    expect(ladoHaciaCentro(90)).toBe(2); // north: −z
    expect(ladoHaciaCentro(0)).toBe(3); // east: −x
  });

  it("su puerta en el cristal, hacia el centro, sobre el suelo; el rellano dentro, sobre el suelo de cristal; el borde abierto solo en la puerta", () => {
    const d = ESFERAS_PISO[0]!;
    const r = radioPara(40, d.hondo);
    const b = burbujaPiso(d, r, 0, 0);
    const c = centroEsfera(d, 0, 0);
    expect(b.c).toEqual(c);
    expect(Math.hypot(b.puerta.c.x - c.x, b.puerta.c.y - c.y, b.puerta.c.z - c.z)).toBeCloseTo(r, 6);
    expect(b.puerta.c.y).toBeGreaterThan(sueloEsfera(d));
    expect(b.puerta.out.x * -c.x + b.puerta.out.z * -c.z).toBeCloseTo(Math.hypot(c.x, c.z), 6);
    const y = sueloEsfera(d);
    const l = rellano(b, y);
    expect(dentro(b, l)).toBe(true);
    // The glass floor: within the sphere's round at its height (each strip's middle), the floor it holds left out.
    const hole = { x0: c.x - 10, x1: c.x + 10, z0: c.z - 10, z1: c.z + 10 };
    const strips = cubierta(b, y, [hole]);
    for (const q of strips) expect(Math.hypot((q.x0 + q.x1) / 2 - c.x, (q.z0 + q.z1) / 2 - c.z)).toBeLessThan(radioCubierta(b, y));
    expect(strips.some((q) => q.x0 < c.x && q.x1 > c.x && q.z0 < c.z && q.z1 > c.z)).toBe(false);
    expect(strips.some((q) => l.x >= q.x0 && l.x <= q.x1 && l.z >= q.z0 && l.z <= q.z1)).toBe(true);
    // D59, D60: no rim of glass; the glass floor covers the whole round at its height, to a hand past the skin (no gap
    // of air at its edge: off it, into the water).
    const R = radioCubierta(b, y);
    for (let a = 0; a < 2 * Math.PI; a += 0.05)
      for (const k of [0.3, 0.6, 0.9, 0.999]) {
        const p = { x: c.x + Math.cos(a) * R * k, z: c.z + Math.sin(a) * R * k };
        if (p.x > hole.x0 && p.x < hole.x1 && p.z > hole.z0 && p.z < hole.z1) continue;
        expect(strips.some((q) => p.x >= q.x0 && p.x <= q.x1 && p.z >= q.z0 && p.z <= q.z1), `${a.toFixed(2)} ${k}`).toBe(true);
      }
    for (const q of strips) for (const [x, z] of [[q.x0, q.z0], [q.x1, q.z1], [q.x0, q.z1], [q.x1, q.z0]] as const) expect(Math.hypot(x - c.x, z - c.z)).toBeLessThan(R + 6);
  });
});
