import { describe, expect, it } from "vitest";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { ESFERAS_PISO, bordeCristal, burbujaPiso, centroEsfera, cubierta, ladoHaciaCentro, radioCubierta, radioPara, rellano, sueloEsfera } from "./pisos-esfera";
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
    // The rim: none in front of the door, all round the rest.
    const rim = bordeCristal(b, y);
    const R = radioCubierta(b, y);
    const atDoor = { x: c.x + b.puerta.out.x * R, z: c.z + b.puerta.out.z * R };
    expect(rim.some((q) => atDoor.x > q.x0 - 1 && atDoor.x < q.x1 + 1 && atDoor.z > q.z0 - 1 && atDoor.z < q.z1 + 1)).toBe(false);
    const atBack = { x: c.x - b.puerta.out.x * R, z: c.z - b.puerta.out.z * R };
    expect(rim.some((q) => atBack.x > q.x0 - 1 && atBack.x < q.x1 + 1 && atBack.z > q.z0 - 1 && atBack.z < q.z1 + 1)).toBe(true);
  });
});
