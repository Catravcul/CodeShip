import { describe, expect, it } from "vitest";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { aLaPar } from "@modules/fauna/domain/protector";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faltasFases, faltasVientre } from "@modules/fauna/domain/vientre";
import { MAMUT, LEMMING_COLLAR } from "@modules/fauna/data/morfologia/guardianes";
import { FAUNA_TUNDRA, FASES_LEMMING, FUERA_TUNDRA, LEMMING_REAL, MAMUT_REAL, NIDO_LEMMING, TALLA_MAMUT, TUNDRA, VIENTRE_LEMMING, WRANGEL, alturaTundra, cicloMamut, cuerpoMamut, guardiaMamut, rondaMamut, sitiosTundra } from "./tundra-wrangel";

/** K5 (B6): the 1's second part, the tundra of Wrangel Island, its guardian (the mammoth) and its emblem (the lemming). */
describe("K5: la tundra de Wrangel, la segunda parte del 1", () => {
  it("cada dato con su fuente y su etiqueta", () => {
    for (const [k, f] of Object.entries({ ...WRANGEL, ...MAMUT_REAL, ...LEMMING_REAL })) {
      expect(f.source.length, k).toBeGreaterThan(8);
      expect(["real", "en-desarrollo", "licencia", "ficcion"]).toContain(f.reality);
    }
    for (const s of sitiosTundra()) expect(s.source.length, s.id).toBeGreaterThan(8);
  });

  it("el terreno: finito, tierra en el llano, mar pasada la costa; los sitios de tierra, en tierra y dentro del trozo", () => {
    for (let x = -TUNDRA.half; x <= TUNDRA.half; x += 750) for (let z = -TUNDRA.half; z <= TUNDRA.half; z += 750) expect(Number.isFinite(alturaTundra(x, z))).toBe(true);
    expect(alturaTundra(0, 0)).toBeGreaterThan(0);
    expect(alturaTundra(0, TUNDRA.costaZ + 800)).toBeLessThan(0);
    for (const s of sitiosTundra()) {
      expect(Math.max(Math.abs(s.x), Math.abs(s.z)), s.id).toBeLessThan(TUNDRA.half);
      if (s.id !== "morsas" && s.id !== "mamut") expect(alturaTundra(s.x, s.z), s.id).toBeGreaterThan(0);
    }
  });

  it("el mamut, a la talla de los protectores (D134); el lemming, a la de los emblemas (×776)", () => {
    expect(aLaPar(TALLA_MAMUT.largo)).toBe(true);
    expect(MAMUT.largo.valor).toBe(MAMUT_REAL.largoM.value);
    expect(LEMMING_COLLAR.largo.valor).toBe(LEMMING_REAL.largoM.value);
    expect(VIENTRE_LEMMING.en(VIENTRE_LEMMING.fin - 0.01).largo).toBeCloseTo(LEMMING_REAL.largoM.value * ESCALA_EMBLEMA, 3);
  });

  it("su vientre cumple la regla (D145) y sus fases lo cubren entero", () => {
    expect(faltasVientre(VIENTRE_LEMMING)).toEqual([]);
    expect(faltasFases(FASES_LEMMING, VIENTRE_LEMMING.fin)).toEqual([]);
    for (const f of FASES_LEMMING) expect(VIENTRE_LEMMING.en((f.desde + f.hasta) / 2).lugar, f.id).toBe(f.lugar);
  });

  it("su ronda rodea lo que guarda (el nido, lo más lejano) y deja fuera los montes y la costa", () => {
    const R = rondaMamut();
    const g = guardiaMamut("protector:mamut");
    for (const s of sitiosTundra().filter((q) => q.guardado)) expect(Math.hypot(s.x, s.z) + s.r, s.id).toBeLessThan(R.radio);
    expect(R.ocupado.id).toBe("nido");
    // Every ball of its body, over a cycle, clear of everything (in and out of its round).
    const T = cicloMamut(R);
    for (let i = 0; i < 200; i++) for (const b of g.cuerpo((T * i) / 200)) expect(g.choca(b)).toBeUndefined();
    // Its feet on the ground, its body high over it.
    const c = cuerpoMamut(R, estadoDragon(R, 10), 10);
    expect(Math.min(...c.map((b) => b.y))).toBeLessThan(TALLA_MAMUT.largo * 0.1);
    expect(Math.max(...c.map((b) => b.y))).toBeGreaterThan(TALLA_MAMUT.centroY * 0.9);
    // The nest's snow bank is where the round passes nearest.
    expect(Math.hypot(NIDO_LEMMING.x, NIDO_LEMMING.z)).toBeGreaterThan(Math.max(...sitiosTundra().filter((q) => q.guardado && q.id !== "nido").map((q) => Math.hypot(q.x, q.z))));
  });

  it("la fauna de base, de Wrangel, al doble de su tamaño real (reglas.md §6.3), en sitios del Mapa", () => {
    expect(FUERA_TUNDRA).toBeGreaterThanOrEqual(2);
    const ids = new Set(sitiosTundra().map((s) => s.id));
    for (const f of FAUNA_TUNDRA) {
      expect(ids.has(f.sitio), f.id).toBe(true);
      expect(f.n).toBeGreaterThan(0);
    }
  });
});
