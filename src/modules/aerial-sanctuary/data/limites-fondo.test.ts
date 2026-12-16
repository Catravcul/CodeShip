import { describe, expect, it } from "vitest";
import { BORDE_FONDO, FENOMENOS_BORDE, LIMITES_FONDO, OLA_TECHO, huecoGuardian } from "./limites-fondo";
import { PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { TALLA_ICHTHYOTITAN, bajoElVientre, distanciaAlGuardian, rondaIchthyotitan } from "./ichthyotitan";
import { alcanceBorde, intensidadBorde, mecerBorde, techoTope } from "../domain/limites-fondo";
import { FaunaHadal } from "../application/fauna-hadal";
import { colocarFijosHadal, colocarXenofioforos } from "../application/fondo-rico";
import { faunaHadalPlan } from "./fondo-hadal";
import { sueloFondo } from "../domain/terreno-fosa";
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
    expect(OLA_TECHO.alturaM + OLA_TECHO.amplitudM).toBeLessThan(techoTope(LIMITES_FONDO));
  });
});

/**
 * O7 (Berón 2026-12-16 17:37): «van en escalada de modo que alguien que se acerque va sintiendo el movimiento y evita
 * acercarse más de ese modo ningún animal es afectado, estás corrientes son artificiales y sirven como protección del
 * sanctuary, cada sanctuary debe tener su protección natural/artificial».
 */
describe("O7: la protección del santuario 2 (la corriente artificial del borde)", () => {
  it("es artificial y es la protección del 2; cada santuario tiene la suya (hecha o propuesta)", () => {
    expect(FENOMENOS_BORDE.artificial.value).toMatch(/artificial/);
    expect(FENOMENOS_BORDE.artificial.source).toMatch(/Berón 2026-12-16 17:37/);
    const p2 = PROTECCIONES_SANTUARIOS.find((p) => p.id === "fondo")!;
    expect(p2.estado).toBe("hecha");
    for (const n of [1, 3, 4, 5, 6, 8]) expect(PROTECCIONES_SANTUARIOS.some((p) => p.santuario === n), `santuario ${n}`).toBe(true);
  });

  it("en escalada: se nota (la mece) antes de que la pare; quien nada despacio la cruza hasta los torbellinos", () => {
    expect(BORDE_FONDO.empujeAvisoMs).toBeLessThan(NADO_FONDO_MS);
    const L = LIMITES_FONDO;
    expect(mecerBorde(L, L.centro.x + L.radioCalma + 30, 10, L.centro.z)).toBeGreaterThan(0);
    expect(alcanceBorde(L, NADO_FONDO_MS).radio).toBeGreaterThan(L.radioCalma + L.bandaAviso);
  });

  it("ningún animal entra en ella: la fauna que se mueve (una hora de vida), el bosque fijo y los xenofióforos, en el agua tranquila", () => {
    const L = LIMITES_FONDO;
    const dentro = (x: number, y: number, z: number): boolean => Math.hypot(x - L.centro.x, z - L.centro.z) < L.radioCalma && y < L.techoCalma;
    for (const q of [...colocarFijosHadal(), ...colocarXenofioforos()]) expect(dentro(q.x, q.y, q.z)).toBe(true);
    const f = new FaunaHadal(faunaHadalPlan(), 2);
    for (let s = 0; s < 3600; s += 1) {
      f.paso(1, 1 / 2400, s);
      if (s % 60 !== 0) continue;
      for (const q of f.nadadores()) expect(dentro(q.x, q.y + sueloFondo(q.x, q.z), q.z), q.id).toBe(true);
    }
  }, 60_000);
});
