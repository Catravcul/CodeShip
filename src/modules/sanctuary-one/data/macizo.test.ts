import { describe, expect, it } from "vitest";
import { ALCANCE_MACIZO, MACIZO, alturaMacizo, andableMacizo, esGlaciar, solidosMacizo } from "./macizo";
import { LOBES, TOWERS, lobeRadius } from "./site";
import { GLOBE, GLOBE_FOOT_Y, ESFERA } from "./globo";
import { BANQUISA } from "./banquisa";

describe("el macizo del centro (Berón 2026-12-17 11:25: las montañas de las fotos, en el centro)", () => {
  it("cabe en el mar del medio: no pisa ningún casquete, ni la polinia, ni un edificio-árbol", () => {
    for (let a = 0; a < 2 * Math.PI; a += 0.02)
      for (let r = 0; r <= ALCANCE_MACIZO + 2; r += 2) {
        const x = MACIZO.x + Math.cos(a) * r;
        const z = MACIZO.z + Math.sin(a) * r;
        if (alturaMacizo(x, z) === undefined) continue;
        LOBES.forEach((l, i) => {
          if (l.r > 0) expect(Math.hypot(x - l.x, z - l.z), l.name).toBeGreaterThan(lobeRadius(l, i, x, z));
        });
        expect(Math.hypot(x - GLOBE.x, z - GLOBE.z)).toBeGreaterThan(BANQUISA.polinia);
        for (const t of TOWERS) expect(Math.hypot(x - t.x, z - t.z), t.id).toBeGreaterThan(60);
      }
  });

  it("queda bajo la esfera que flota: su cima no la toca", () => {
    for (let a = 0; a < 2 * Math.PI; a += 0.05)
      for (let r = 0; r <= ALCANCE_MACIZO; r += 3) {
        const x = MACIZO.x + Math.cos(a) * r;
        const z = MACIZO.z + Math.sin(a) * r;
        const h = alturaMacizo(x, z);
        if (h === undefined) continue;
        const d = Math.hypot(x - GLOBE.x, z - GLOBE.z);
        if (d >= ESFERA.r) continue;
        const fondo = GLOBE_FOOT_Y + ESFERA.r - Math.sqrt(ESFERA.r * ESFERA.r - d * d);
        expect(h).toBeLessThan(fondo - 20);
      }
  });

  it("como un monte de Svalbard: cima plana, repisas que se pisan entre acantilados, y el glaciar que baja al mar", () => {
    const top = alturaMacizo(MACIZO.x, MACIZO.z)!;
    expect(top).toBeGreaterThan(90);
    expect(andableMacizo(MACIZO.x + 5, MACIZO.z - 5)).toBe(true);
    // Each ledge walkable somewhere off the glacier, each cliff not.
    const fuera = MACIZO.glaciar.rumbo + Math.PI;
    const en = (r: number) => [MACIZO.x + Math.cos(fuera) * r, MACIZO.z + Math.sin(fuera) * r] as const;
    // Going down its side: ledges and cliffs by turns (three cliffs or more), whatever its wobble there.
    let acantilados = 0;
    let antes = true;
    let repisas = 0;
    for (let r = 0; r < MACIZO.pie * 1.25; r += 0.5) {
      const [x, z] = en(r);
      const h = alturaMacizo(x, z);
      if (h === undefined || h < 1) break;
      const a = andableMacizo(x, z);
      if (antes && !a) acantilados++;
      if (a && h > 10 && r > 40) repisas++;
      antes = a;
    }
    expect(acantilados).toBeGreaterThanOrEqual(3);
    expect(repisas).toBeGreaterThan(10);
    // The glacier: ice from the plateau to a front over the sea.
    const G = MACIZO.glaciar;
    const fx = MACIZO.x + Math.cos(G.rumbo) * (G.frente - 2);
    const fz = MACIZO.z + Math.sin(G.rumbo) * (G.frente - 2);
    expect(esGlaciar(fx, fz)).toBe(true);
    expect(alturaMacizo(fx, fz)!).toBeGreaterThan(G.alto - 3);
    expect(alturaMacizo(MACIZO.x + Math.cos(G.rumbo) * (G.frente + 6), MACIZO.z + Math.sin(G.rumbo) * (G.frente + 6))).toBeUndefined();
  });

  it("sus sólidos: bajo cada repisa y tras cada acantilado, nunca por encima del suelo", () => {
    const S = solidosMacizo();
    expect(S.length).toBeGreaterThan(50);
    expect(S.length).toBeLessThan(1500);
    for (const s of S) {
      const h = alturaMacizo((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2);
      expect(h, JSON.stringify(s)).toBeDefined();
      expect(s.y1).toBeLessThanOrEqual(h! + 1e-9);
    }
  });
});
