import { describe, expect, it } from "vitest";
import { BARRERA_FONDO, BORDE_FONDO, FENOMENOS_BARRERA, FENOMENOS_BORDE, esferaFondo, huecoGuardian } from "./limites-fondo";
import { PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { TALLA_ICHTHYOTITAN, bajoElVientre, distanciaAlGuardian, rondaIchthyotitan } from "./ichthyotitan";
import { alcanceBarrera, mecerBarrera, nivelBarrera, radialEsfera, radioEmpuje, radioLanza } from "@modules/protecciones/domain/barrera-esferica";
import { ACCELERATE_X } from "@modules/sanctuary-one/domain/effort";
import { GEARS } from "../domain/gears";
import { FaunaHadal } from "../application/fauna-hadal";
import { colocarFijosHadal, colocarXenofioforos } from "../application/fondo-rico";
import { FOSA, faunaHadalPlan, sitiosFondo } from "./fondo-hadal";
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
  const B = BARRERA_FONDO;
  const dist = (p: { x: number; y: number; z: number }): number => radialEsfera(B, p).d;
  const lento = alcanceBarrera(B, NADO_FONDO_MS);

  it("todo él (cabeza, cola, aletas, a cualquier hora) en el agua tranquila, sin tocar la corriente del borde", () => {
    for (let t = 0; t < R.rondaS + R.descansoS; t += 7) {
      const e = estadoDragon(R, t);
      puntosDragon(R, e).forEach((q, i) => {
        const media = i < 13 ? Math.max(TALLA_ICHTHYOTITAN.ancho, TALLA_ICHTHYOTITAN.alto) / 2 : 0;
        expect(dist(q) + media, `t ${t} punto ${i}`).toBeLessThan(B.radioCalma);
      });
    }
    expect(B.radioCalma).toBeGreaterThanOrEqual(esferaFondo().radio + BORDE_FONDO.margen);
    // The sphere is the smallest that holds it: its centre not far from the middle of what the guardian fills.
    expect(B.radioCalma).toBeLessThan(Math.hypot(huecoGuardian().radio, huecoGuardian().techo) + 2 * BORDE_FONDO.margen);
  });

  it("se le toca: bajo su vientre (a donde lleva el Mapa) se llega nadando a paso tranquilo, sin corriente, y está a un palmo de su piel", () => {
    for (let t = 0; t < R.rondaS + R.descansoS; t += 7) {
      const p = bajoElVientre(t);
      expect(dist(p), `t ${t}`).toBeLessThan(lento);
      expect(nivelBarrera(B, p), `t ${t}`).toBe(0);
      expect(p.y, `t ${t}`).toBeGreaterThan(alturaFosa(p.x, p.z) + 20);
      const d = distanciaAlGuardian(t, p);
      expect(d, `t ${t}`).toBeGreaterThan(0);
      expect(d, `t ${t}`).toBeLessThan(20);
    }
  });

  it("O13: lo que imita la barrera, real con fuente (corrientes, remolinos, maelstrom, turbidez); la esfera y su fuerza, ficción", () => {
    for (const f of [FENOMENOS_BARRERA.corrientes, FENOMENOS_BARRERA.remolinos, FENOMENOS_BARRERA.maelstrom, FENOMENOS_BARRERA.turbidez, FENOMENOS_BARRERA.turbia]) {
      expect(f.reality).toBe("real");
      expect(f.source.length).toBeGreaterThan(20);
    }
    expect(FENOMENOS_BARRERA.turbidez.source).toMatch(/Heezen y Ewing 1952/);
    expect(FENOMENOS_BARRERA.esfera.reality).toBe("ficcion");
    // The fling as fast as the Grand Banks turbidity current (~19 m/s); the strong push like a maelstrom's (~10 m/s) and more.
    expect(B.lanzaMs).toBeGreaterThanOrEqual(19);
    expect(B.empujeFuerteMs).toBeGreaterThanOrEqual(10);
  });

  it("O13: todo el sitio en la calma (la compuerta, las chimeneas, el volcán entero, cada sitio del Mapa) y la pared, a la vista por todos lados", () => {
    const suelo = (x: number, z: number) => alturaFosa(x, z);
    for (const q of sitiosFondo()) expect(dist({ x: q.x, y: suelo(q.x, q.z) + 300, z: q.z }) + q.r, q.id).toBeLessThan(B.radioCalma);
    const V = FOSA.volcan;
    expect(dist({ x: V.x, y: V.alto + 600, z: V.z }) + V.r).toBeLessThan(B.radioCalma);
    // The sphere's wall rises out of the floor all round (no corner, no lid): where it meets the plateau, beyond the guardian.
    for (let a = 0; a < 2 * Math.PI; a += 0.2) {
      const y = 300;
      const rPlano = Math.sqrt(B.radioCalma ** 2 - (y - B.centro.y) ** 2);
      expect(rPlano, `a ${a.toFixed(1)}`).toBeGreaterThan(huecoGuardian().radio);
    }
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
    const B = BARRERA_FONDO;
    expect(B.empujeAvisoMs).toBeLessThan(NADO_FONDO_MS);
    expect(mecerBarrera(B, { x: B.centro.x + B.radioCalma + 30, y: B.centro.y, z: B.centro.z })).toBeGreaterThan(0);
    expect(alcanceBarrera(B, NADO_FONDO_MS)).toBeGreaterThan(radioEmpuje(B));
  });

  it("O13: se lucha y no se vence: a ×6 se para en la expulsión; solo a ×9 llega a la capa que la lanza", () => {
    const B = BARRERA_FONDO;
    const crol = (g: number) => NADO_FONDO_MS * ACCELERATE_X * g;
    expect(alcanceBarrera(B, crol(GEARS[2]))).toBeLessThan(radioLanza(B));
    expect(crol(GEARS[3])).toBeGreaterThan(B.empujeFuerteMs);
    expect(alcanceBarrera(B, crol(GEARS[3]))).toBe(radioLanza(B));
  });

  it("ningún animal entra en ella: la fauna que se mueve (una hora de vida), el bosque fijo y los xenofióforos, en el agua tranquila", () => {
    const dentro = (x: number, y: number, z: number): boolean => nivelBarrera(BARRERA_FONDO, { x, y, z }) === 0;
    for (const q of [...colocarFijosHadal(), ...colocarXenofioforos()]) expect(dentro(q.x, q.y, q.z)).toBe(true);
    const f = new FaunaHadal(faunaHadalPlan(), 2);
    for (let s = 0; s < 3600; s += 1) {
      f.paso(1, 1 / 2400, s);
      if (s % 60 !== 0) continue;
      for (const q of f.nadadores()) expect(dentro(q.x, q.y + sueloFondo(q.x, q.z), q.z), q.id).toBe(true);
    }
  }, 60_000);
});
