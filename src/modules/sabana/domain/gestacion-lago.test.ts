import { describe, expect, it } from "vitest";
import { COLOSAL, VIENTRE_MAYOR, VIENTRES_MENORES } from "./comandante-colosal";
import { CUANTAS, NACE_S, SUBE_S, TURNO_S, esferaDe, formaFeto, gestaEn, gestaJunto, realDe, medida, salidaDe, tallaVista, textoGesta } from "./gestacion-lago";

describe("los turnos de las protecciones del lago", () => {
  it("siempre hay seis insignias distintas, una en la mayor y cinco en las menores, cada una en la suya", () => {
    for (let t = 0; t < TURNO_S * 13; t += 3.7) {
      const g = gestaEn(t);
      expect(new Set(g.map((q) => q.orden % CUANTAS)).size).toBe(CUANTAS);
      expect(g[0]!.donde).not.toBe("menor");
      expect(new Set(g.slice(1).map((q) => q.hueco)).size).toBe(VIENTRES_MENORES.length);
      // The one coming up leaves its place to the newest.
      expect(g.at(-1)!.hueco).toBe(g[0]!.hueco);
    }
  });
  it("cada una se gesta seguida, sin saltos ni vuelta atrás, y sin cambiar de protección hasta que sube", () => {
    const de = (t: number, orden: number) => gestaEn(t).find((q) => q.orden === orden)!;
    let antes = de(0.01, 5);
    expect(antes.s).toBeLessThan(0.01);
    for (let t = 1; t < TURNO_S * 6 - 0.1; t++) {
      const g = de(t, 5);
      expect(g.s).toBeGreaterThanOrEqual(antes.s);
      expect(g.s - antes.s).toBeLessThan(0.02);
      expect(g.hueco).toBe(antes.hueco);
      antes = g;
    }
    expect(antes).toMatchObject({ donde: "nace", s: 1 });
  });
  it("sube de la menor a la mayor, y nace saliendo del agua", () => {
    const [a, b] = [gestaEn(0)[0]!, gestaEn(SUBE_S - 1e-6)[0]!];
    expect(esferaDe(a)).toMatchObject({ r: VIENTRES_MENORES[a.hueco]!.r });
    expect(esferaDe(b).y).toBeCloseTo(VIENTRE_MAYOR.y, 2);
    expect(gestaEn(TURNO_S - NACE_S / 2)[0]).toMatchObject({ donde: "nace" });
    expect(salidaDe(0).y).toBeCloseTo(VIENTRE_MAYOR.y, 1);
    expect(salidaDe(1).y).toBeGreaterThan(200);
  });
  it("cada etapa dura lo mismo en pantalla", () => {
    const desde = [0, 0.01, 0.03, 0.2, 0.6];
    expect(realDe(desde, 0)).toBe(0);
    expect(realDe(desde, 0.4)).toBeCloseTo(0.03, 9);
    expect(realDe(desde, 0.7)).toBeCloseTo(0.4, 9);
    expect(realDe(desde, 1)).toBe(1);
  });
  it("de embrión a cría: cabeza cada vez menos grande, patas de brotes a enteras; y crece lo dibujado", () => {
    const e = formaFeto({ curvatura: 1, cabeza: 0.5, miembros: 0.1, parecido: 0 });
    const c = formaFeto({ curvatura: 0.2, cabeza: 0.28, miembros: 1, parecido: 1 });
    expect(e.cabeza).toBeGreaterThan(c.cabeza);
    expect(e.patas).toBeLessThan(c.patas * 0.3);
    expect(e.flexion).toBeGreaterThan(c.flexion);
    expect(tallaVista(0.0001)).toBeCloseTo(0.2, 6);
    expect(tallaVista(1)).toBeCloseTo(0.86, 6);
  });
  it("cuenta la etapa con su día y su talla reales", () => {
    expect([medida(0.0001), medida(0.018), medida(1.3)]).toEqual(["0,1 mm", "1,8 cm", "1,3 m"]);
    expect(textoGesta({ insignia: { nombre: "El león" }, dias: 109, ahora: { dia: 0.4, largoM: 0.0001, etapa: { nombre: "Una sola célula", que: "El óvulo." } } })).toBe("El león. Una sola célula, día 1 de 109: en la realidad mide 0,1 mm. El óvulo.");
  });
  it("dice junto a cuál está ella", () => {
    const g = gestaEn(40);
    const m = VIENTRE_MAYOR;
    expect(gestaJunto(g, COLOSAL.x, COLOSAL.y + m.y, COLOSAL.z + m.r + 5)?.donde).toBe("mayor");
    expect(gestaJunto(g, COLOSAL.x, COLOSAL.y, COLOSAL.z + 90)).toBeUndefined();
  });
});
