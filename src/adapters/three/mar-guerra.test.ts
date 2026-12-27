import { describe, expect, it } from "vitest";
import { terrenoDe } from "@modules/macrocosmos/domain/partida";
import { TALLA_UNIDAD, insignia } from "./guerra-modelos";
import { orilla, suaviza, tallaBurbuja } from "./mar-guerra";

describe("el agua de una guerra, dibujada", () => {
  it("la cortina pasa por todo sitio donde se cruza del agua al aire, y en ningún otro", () => {
    const t = terrenoDe(["fondo", "sabana", "reino"]);
    const tramos = orilla(t, suaviza(t));
    const cerca = (x: number, z: number) => Math.min(...tramos.map(([a, b]) => Math.hypot(a - x, b - z)));
    let cruces = 0;
    for (let k = 0; k < t.mar.length - 1; k++) {
      const [x, z] = [t.medio(k % t.lado), t.medio(Math.floor(k / t.lado))];
      if (t.mar[k] === t.mar[k + 1] || (k + 1) % t.lado === 0 || !t.libre(x, z)) continue;
      cruces++;
      expect(cerca(x, z), `${x}, ${z}`).toBeLessThan(10);
    }
    expect(cruces).toBeGreaterThan(3);
    for (const b of t.bases) expect(cerca(b.x, b.z)).toBeGreaterThan(60);
    const solo = terrenoDe(["fondo", "fondo"]);
    expect(orilla(solo, suaviza(solo))).toEqual([]);
  });
  it("la burbuja guarda el edificio entero: su base y su tejado", () => {
    for (const [ancho, alto] of [[9.5, 20], [14, 26], [9, 12]] as const) {
      const b = tallaBurbuja(ancho, alto);
      expect(b.r * Math.sqrt(1 - (b.y / b.ry) ** 2), "su base").toBeGreaterThan(ancho);
      expect(b.y + b.ry, "su tejado").toBeGreaterThan(alto * 1.1);
    }
  });
});

describe("las insignias del fondo", () => {
  it("los corales, más altos que anchos, no pasan de la talla de una insignia", () => {
    for (const especie of ["bathypathes", "keratoisis", "tiburon-duende"]) {
      const g = insignia(especie);
      g.computeBoundingBox();
      const { min, max } = g.boundingBox!;
      expect(max.y - min.y, especie).toBeLessThanOrEqual(TALLA_UNIDAD.insigniaAlto + 0.01);
      expect(Math.max(max.x - min.x, max.z - min.z), especie).toBeLessThanOrEqual(TALLA_UNIDAD.insigniaAncho + 0.01);
    }
  });
});
