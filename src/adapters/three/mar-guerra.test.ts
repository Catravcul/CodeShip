import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { terrenoDe } from "@modules/macrocosmos/domain/partida";
import * as THREE from "three";
import { TALLA_UNIDAD, genteAgua, insignia, maestroAgua } from "./guerra-modelos";
import { MarGuerra, inclina, orilla, suaviza, tallaBurbuja } from "./mar-guerra";

// (the picture of the curtain is painted on a canvas, which here there is none of)
const lienzo = { width: 0, height: 0, getContext: () => ({ fillRect() {} }) };
beforeAll(() => vi.stubGlobal("document", { createElement: () => ({ ...lienzo }) }));
afterAll(() => vi.unstubAllGlobals());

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
  it("entre el aire libre y el subterráneo hay una cortina de roca; junto al mar, solo la de agua", () => {
    const nombres = (...s: string[]) => {
      const m = new MarGuerra(terrenoDe(s));
      return { cortinas: m.cortinas.map((c) => c.name), colmillos: !!m.colmillos, agua: m.agua };
    };
    expect(nombres("oasis", "sabana")).toEqual({ cortinas: ["barrera-roca"], colmillos: true, agua: false });
    expect(nombres("oasis", "fondo").cortinas).toContain("barrera-agua");
    expect(nombres("sabana", "fondo")).toEqual({ cortinas: ["barrera-agua"], colmillos: false, agua: true });
    expect(nombres("oasis", "oasis").cortinas).toEqual([]);
  });
  it("la burbuja guarda el edificio entero: su base y su tejado", () => {
    for (const [ancho, alto] of [[9.5, 20], [14, 26], [9, 12]] as const) {
      const b = tallaBurbuja(ancho, alto);
      expect(b.r * Math.sqrt(1 - (b.y / b.ry) ** 2), "su base").toBeGreaterThan(ancho);
      expect(b.y + b.ry, "su tejado").toBeGreaterThan(alto * 1.1);
    }
  });
});

describe("nadar bajo el agua", () => {
  const caja = (g: THREE.BufferGeometry) => (g.computeBoundingBox(), g.boundingBox!.getSize(new THREE.Vector3()));
  it("quien avanza va tumbado a lo largo de su camino; quien espera, de pie", () => {
    for (const de of [(p: "nado1" | "nado2" | "flota") => genteAgua(p).cuerpo, (p: "nado1" | "nado2" | "flota") => maestroAgua("oso-polar", p, "guerrero")]) {
      for (const p of ["nado1", "nado2"] as const) {
        const t = caja(de(p));
        expect(t.z, p).toBeGreaterThan(t.y * 1.5);
      }
      const t = caja(de("flota"));
      expect(t.y).toBeGreaterThan(t.z * 1.5);
    }
  });
  it("una bestia que se inclina gira en torno a su mitad, hacia delante", () => {
    const [v, q] = [new THREE.Vector3(), new THREE.Quaternion()];
    inclina(v, q, 3, 1, 5, Math.PI / 2, 1.1, 10);
    const en = (y: number) => new THREE.Vector3(0, y, 0).applyQuaternion(q).add(v);
    expect(en(5).distanceTo(new THREE.Vector3(3, 6, 5))).toBeLessThan(1e-9);
    expect(en(10).x).toBeGreaterThan(6);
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
