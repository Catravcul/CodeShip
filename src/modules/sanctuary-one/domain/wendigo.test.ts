import { ALTO_HEROE_WENDIGO, ESCALA_HEROE_WENDIGO, dondeHeroeWendigo } from "./wendigo";
import { GUARDIAN_DE_EMBLEMA_S1 } from "../data/guardian-emblema";
import { onLand } from "../data/site";
import { describe, expect, it } from "vitest";
import { ALTO_WENDIGO, CICLO_WENDIGO, RING_WENDIGO, ZANCADA_WENDIGO, dondeWendigo, huellaWendigo, pasoWendigo, type EstadoWendigo } from "./wendigo";
import { LIMITE_HIELO } from "@modules/protecciones/data/protecciones";

describe("R9: el Wendigo en su guardia", () => {
  it("mide lo que la anaconda guardiana (~3,6 km) y su ronda cabe en la calma del piteraq", () => {
    expect(ALTO_WENDIGO).toBeGreaterThan(3400);
    expect(ALTO_WENDIGO).toBeLessThan(3800);
    for (let t = 0; t < CICLO_WENDIGO; t += CICLO_WENDIGO / 50)
      for (const b of huellaWendigo(t)) expect(Math.hypot(b.x - LIMITE_HIELO.centro.x, b.z - LIMITE_HIELO.centro.z) + b.r).toBeLessThan(LIMITE_HIELO.radioCalma);
  });

  it("su huella: del pie de delante al talón de atrás, una zancada, en su anillo", () => {
    const B = huellaWendigo(10);
    const a = B[0]!;
    const z = B[B.length - 1]!;
    // Chord of one stride on the ring.
    expect(Math.hypot(a.x - z.x, a.z - z.z)).toBeCloseTo(2 * RING_WENDIGO.r * Math.sin(ZANCADA_WENDIGO / 2 / RING_WENDIGO.r), 3);
    for (const b of B) expect(Math.hypot(b.x - RING_WENDIGO.x, b.z - RING_WENDIGO.z)).toBeCloseTo(RING_WENDIGO.r, 6);
    // Its middle, where dondeWendigo says.
    const m = dondeWendigo(10);
    const c = B[Math.floor(B.length / 2)]!;
    expect(Math.hypot(m.x - c.x, m.z - c.z)).toBeLessThan(90);
  });

  it("a recibir: sigue andando hasta su sitio junto al globo, espera quieto hasta que el lechón está en el mar y vuelve a su ronda", () => {
    const tR = 100;
    let e: EstadoWendigo = { t: 20, modo: "ronda" };
    e = pasoWendigo(e, 1, false, tR);
    expect(e).toEqual({ t: 21, modo: "ronda" });
    e = pasoWendigo(e, 1, true, tR);
    expect(e.modo).toBe("va");
    for (let i = 0; i < 200 && e.modo !== "espera"; i++) e = pasoWendigo(e, 1, true, tR);
    expect(e.modo).toBe("espera");
    expect(e.t).toBeCloseTo(tR, 6);
    const quieto = pasoWendigo(e, 5, true, tR);
    expect(quieto).toEqual(e);
    const sigue = pasoWendigo(quieto, 1, false, tR);
    expect(sigue.modo).toBe("ronda");
    expect(sigue.t).toBeCloseTo(tR, 6);
    // From past its place, it walks on round (never back): at most one lap.
    let f: EstadoWendigo = { t: tR + 1, modo: "ronda" };
    let n = 0;
    while (f.modo !== "espera" && n++ < 10_000) f = pasoWendigo(f, 1, true, tR + CICLO_WENDIGO);
    expect(n).toBeLessThanOrEqual(Math.ceil(CICLO_WENDIGO));
  });
});

describe("el Wendigo, héroe (Berón 2026-12-17 21:03; su lámina liberada, 2026-12-26)", () => {
  it("liberado mide 3,5 m con las astas (antes 3 m) y ya no recibe al cerdo: lo recibe la anaconda", () => {
    expect(ALTO_HEROE_WENDIGO).toBe(3.5);
    expect(ESCALA_HEROE_WENDIGO).toBeCloseTo(3.5 / 4.6, 5);
    expect(GUARDIAN_DE_EMBLEMA_S1).toBe("anaconda");
  });
  it("anda su ronda entera sobre el hielo del casquete de los osos", () => {
    for (let t = 0; t < 200; t += 3) {
      const d = dondeHeroeWendigo(t);
      expect(onLand(d.x, d.z), `t=${t}`).toBe(true);
    }
  });
});
