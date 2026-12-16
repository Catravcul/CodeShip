import { describe, expect, it } from "vitest";
import { BORDE_FONDO, FENOMENOS_BORDE, LIMITES_FONDO, OLA_TECHO, huecoGuardian } from "./limites-fondo";
import { TALLA_ICHTHYOTITAN, bajoElVientre, distanciaAlGuardian, rondaIchthyotitan } from "./ichthyotitan";
import { alcanceBorde, intensidadBorde } from "../domain/limites-fondo";
import { estadoDragon, puntosDragon } from "../domain/dragon";
import { NADO_FONDO_MS } from "../application/nado-fondo";
import { alturaFosa } from "../domain/terreno-fosa";

/**
 * Berón 2026-12-16 13:31: «me ha dado la impresión de que el guardián estaba fuera del área permitida y por eso no me
 * puedo acercar a tocarlo». Antes, el sitio era un rectángulo de 1 240 × 680 m con el techo a 300 m, y el guardián
 * rondaba a 1 714 m del centro y a 678 m de alto: siempre fuera. Ahora el sitio se calcula de su ronda.
 */
describe("el guardián, dentro del sitio que se nada (los límites naturales del fondo)", () => {
  const R = rondaIchthyotitan();
  const lento = alcanceBorde(LIMITES_FONDO, NADO_FONDO_MS);

  it("todo él (cabeza, cola, aletas, a cualquier hora) en el agua tranquila, sin tocar la corriente del borde", () => {
    for (let t = 0; t < R.rondaS + R.descansoS; t += 7) {
      const e = estadoDragon(R, t);
      puntosDragon(R, e).forEach((q, i) => {
        const media = i < 13 ? TALLA_ICHTHYOTITAN.ancho / 2 : 0;
        expect(Math.hypot(q.x, q.z) + media, `t ${t} punto ${i}`).toBeLessThan(LIMITES_FONDO.radioCalma);
        expect(q.y + (i < 13 ? TALLA_ICHTHYOTITAN.alto / 2 : 0), `t ${t} punto ${i}`).toBeLessThan(LIMITES_FONDO.techoCalma);
      });
    }
    const h = huecoGuardian();
    expect(LIMITES_FONDO.radioCalma).toBeGreaterThanOrEqual(h.radio + BORDE_FONDO.margen);
    expect(LIMITES_FONDO.techoCalma).toBeGreaterThanOrEqual(h.techo + BORDE_FONDO.margen);
  });

  it("se le toca: bajo su vientre (a donde lleva el Mapa) se llega nadando a paso tranquilo, sin corriente, y está a un palmo de su piel", () => {
    for (let t = 0; t < R.rondaS + R.descansoS; t += 7) {
      const p = bajoElVientre(t);
      expect(Math.hypot(p.x, p.z), `t ${t}`).toBeLessThan(lento.radio);
      expect(p.y, `t ${t}`).toBeLessThan(lento.techo);
      expect(intensidadBorde(LIMITES_FONDO, p.x, p.y, p.z), `t ${t}`).toBe(0);
      expect(p.y, `t ${t}`).toBeGreaterThan(alturaFosa(p.x, p.z) + 20);
      const d = distanciaAlGuardian(t, p);
      expect(d, `t ${t}`).toBeGreaterThan(0);
      expect(d, `t ${t}`).toBeLessThan(20);
    }
  });

  it("los fenómenos del borde: reales con fuente; su fuerza y su forma, ficción; la gran ola, sobre el agua tranquila", () => {
    expect(FENOMENOS_BORDE.torbellinos.reality).toBe("real");
    expect(FENOMENOS_BORDE.torbellinos.source).toMatch(/Hollister y McCave 1984/);
    expect(FENOMENOS_BORDE.olaGigante.reality).toBe("real");
    expect(FENOMENOS_BORDE.olaGigante.source).toMatch(/Alford et al\. 2015/);
    expect(FENOMENOS_BORDE.exagerado.reality).toBe("ficcion");
    expect(OLA_TECHO.alturaM - OLA_TECHO.amplitudM).toBeGreaterThan(LIMITES_FONDO.techoCalma);
    expect(OLA_TECHO.alturaM + OLA_TECHO.amplitudM).toBeLessThan(LIMITES_FONDO.techoCalma + LIMITES_FONDO.bandaTecho);
  });
});
