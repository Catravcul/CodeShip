import { describe, expect, it } from "vitest";
import { AGUJERO_NEGRO, AGUJERO_NEGRO_VELO, CON_PISOS, CUERPOS, ECLIPTICA, ESCALA, ESFERAS_SISTEMA_SOLAR, MOVIMIENTO, NACIMIENTO_EMBLEMA_S2, SOL, SOL_EJES, alcanceSistema, cuerpoEn, dentroDe, dentroDelSol, distanciaAlSol, discoNormal, giroEn, grosorSistema, libreDelSistemaSolar, miradorDe, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn } from "./centro-galactico";
import { ESFERA, fromCentre } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { ENTRADA_S2 } from "./fondo-marino";
import { angleDeg, eclipticaAEcuatorial, poloDe } from "../domain/orbitas";
import { ESFERAS_PISO, PLANTA_EN_EL_SOL } from "./pisos-esfera";

const RAD = Math.PI / 180;
const dist = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** A sweep of the game's time: Neptune's year and some, every half second. */
const TIMES = Array.from({ length: 2400 }, (_, i) => i * 0.5);

describe("D78 (T68), D126 (T98): el agujero negro al polo de abajo, transparente; el sistema solar en el centro, cada planeta en su órbita", () => {
  it("Sagitario A* al polo opuesto a la Vía Láctea (abajo), dentro de la nave, con su sombra, su disco y su fuente real", () => {
    expect(AGUJERO_NEGRO.centro.x).toBe(ESFERA.centre.x);
    expect(AGUJERO_NEGRO.centro.z).toBe(ESFERA.centre.z);
    expect(AGUJERO_NEGRO.centro.y).toBeLessThan(ESFERA.centre.y - 0.75 * ESFERA.r);
    expect(fromCentre(AGUJERO_NEGRO.centro) + AGUJERO_NEGRO.alcance).toBeLessThan(ESFERA.r - 20);
    expect(AGUJERO_NEGRO.discoDentro / AGUJERO_NEGRO.sombra).toBeCloseTo(6 / Math.sqrt(27), 9);
    expect(AGUJERO_NEGRO.discoFuera).toBeGreaterThan(AGUJERO_NEGRO.discoDentro + 30);
    expect(AGUJERO_NEGRO.alcance).toBeGreaterThan(AGUJERO_NEGRO.discoFuera);
    expect(AGUJERO_NEGRO.source).toMatch(/Event Horizon Telescope/);
    expect(angleDeg(discoNormal(), { x: 0, y: 1, z: 0 })).toBeLessThan(15);
  });

  it("D126: el agujero negro, transparente (un velo oscuro con poca oscuridad) y, dentro, el sitio limpio donde nacerá el emblema del 2 (D130)", () => {
    expect(AGUJERO_NEGRO_VELO.opacidad).toBeGreaterThan(0);
    expect(AGUJERO_NEGRO_VELO.opacidad).toBeLessThanOrEqual(0.3);
    // The birthplace: inside the shadow, short of the disc, and no sphere nor floor in it (nor anywhere near).
    expect(NACIMIENTO_EMBLEMA_S2.radio).toBeLessThan(AGUJERO_NEGRO.sombra);
    expect(NACIMIENTO_EMBLEMA_S2.radio).toBeLessThan(AGUJERO_NEGRO.discoDentro);
    expect(libreDelSistemaSolar(AGUJERO_NEGRO.centro, NACIMIENTO_EMBLEMA_S2.radio)).toBe(true);
    expect(libreDelSistemaSolar(AGUJERO_NEGRO.centro, NACIMIENTO_EMBLEMA_S2.radio, 6)).toBe(true);
    for (const d of [PLANTA_EN_EL_SOL, ...ESFERAS_PISO]) expect(Math.abs(d.y - AGUJERO_NEGRO.centro.y), d.id).toBeGreaterThan(AGUJERO_NEGRO.alcance + 100);
  });

  it("el Sol en el centro de la nave, a toda hora, y su cara al sur (las compuertas y el pozo)", () => {
    for (const t of [0, 13, 600]) {
      const s = sistemaSolarEn(t)[0]!;
      expect(s.centro).toEqual(ESFERA.centre);
      // D8 (T131): turning, its pole stays up; its face is to the south at the turn's start (still: always).
      expect(s.ejes.y).toEqual(SOL_EJES.y);
      expect(sistemaSolarEn(t, 0)[0]!.ejes).toEqual(SOL_EJES);
    }
    expect(sistemaSolarEn(0)[0]!.ejes).toEqual(SOL_EJES);
    expect(solEn(99)).toEqual(ESFERA.centre);
    expect(SOL_EJES.z).toEqual({ x: 0, y: 0, z: -1 });
  });

  it("D146 (T110): una sola ley para todos los cuerpos, el Sol también; el Sol, 3,1 Júpiter (la raíz de 9,7, la real), y las órbitas anidadas sin tocarse", () => {
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!.radio;
    // The real ratios (NASA): the Sun 109,2 Earths across, Jupiter 11,21: 9,7.
    expect(109.2 / 11.21).toBeCloseTo(9.74, 2);
    // By the law (the square root, T36's): the Sun √9,74 = 3,12 Jupiters, ten times the 62 m it had (T98) and the biggest by far.
    expect(r("sol") / r("jupiter")).toBeCloseTo(Math.sqrt(109.2 / 11.21), 6);
    expect(r("sol") / 62.05).toBeGreaterThan(9.5);
    for (const c of CUERPOS.slice(1)) expect(r("sol"), c.id).toBeGreaterThan(2 * c.radio);
    // Each the law's, none under the floors' 58 m; Saturn with its rings.
    for (const c of CUERPOS) expect(c.radio, c.id).toBeGreaterThanOrEqual(ESCALA.ley.minimo);
    expect(r("tierra")).toBe(ESCALA.ley.anclaR);
    expect(r("jupiter")).toBeCloseTo(60 * Math.sqrt(11.21), 6);
    expect(CUERPOS.find((c) => c.id === "saturno")!.sx).toBe(1.45);
    expect(ESFERAS_SISTEMA_SOLAR).toEqual(CUERPOS.map((c) => ({ id: c.id, radio: c.radio })));
    // In their real order, each orbit farther than the one before, and each planet's round clear of the next's: the
    // threads never cross another's bubble.
    const d = CUERPOS.map((c) => distanciaAlSol(c));
    expect([...d].sort((p, q) => p - q)).toEqual(d);
    for (let i = 1; i < CUERPOS.length; i++) {
      const A = CUERPOS[i - 1]!;
      const B = CUERPOS[i]!;
      expect(distanciaAlSol(B) - B.alcance - (distanciaAlSol(A) + A.alcance), `${A.id}–${B.id}`).toBeGreaterThanOrEqual(ESCALA.margen - 1e-9);
    }
    // D147: every body holds floors.
    expect(CON_PISOS.map((c) => c.id)).toEqual(CUERPOS.map((c) => c.id));
  });

  it("D146 (T110): la nave, un solo parámetro (×3: 3 075 m); el mínimo para este sistema solar, ×2,75: si se baja de ahí, esta prueba lo dice", () => {
    expect(ESCALA.nave.factor * ESCALA.nave.base).toBe(ESFERA.r);
    expect(ESCALA.nave.factor).toBe(3);
    expect(ESCALA.factorMinimoNave()).toBeCloseTo(2.75, 2);
    expect(ESCALA.cabe, `la nave (×${ESCALA.nave.factor}) no cabe el sistema solar: el mínimo es ×${ESCALA.factorMinimoNave().toFixed(2)}`).toBe(true);
    expect(ESCALA.nave.factor).toBeGreaterThanOrEqual(ESCALA.factorMinimoNave());
    // The gaps between the rounds share the room the ship leaves.
    expect(ESCALA.hueco).toBeGreaterThan(40);
  });

  it("D126: cada planeta en su órbita (en la eclíptica, el nivel de la nave), y el sistema entero dentro de la nave con margen", () => {
    expect(angleDeg(ECLIPTICA.z, { x: 0, y: 1, z: 0 })).toBeLessThan(1e-9);
    const s = sistemaSolarEn(0);
    for (const c of CUERPOS.slice(1)) {
      const b = s.find((q) => q.id === c.id)!.centro;
      // On its thread: the level circle of its orbit's radius round the Sun.
      expect(b.y - ESFERA.centre.y, c.id).toBeCloseTo(0, 9);
      expect(Math.hypot(b.x - ESFERA.centre.x, b.z - ESFERA.centre.z), c.id).toBeCloseTo(c.orbita!.a, 9);
      // Its orbit and its sphere inside the hall, `margenPared` m short of the wall: all of its orbit, so wherever on it.
      expect(c.orbita!.a + c.radio, c.id).toBeLessThan(ESFERA.r - ESCALA.margenPared);
      for (const q of orbitaAlrededorDelSol(c, 32)) expect(Math.hypot(q.x, q.y, q.z) + c.radio, c.id).toBeLessThan(ESFERA.r - ESCALA.margenPared);
    }
    expect(alcanceSistema()).toBeLessThan(ESFERA.r - ESCALA.margenPared);
    expect(grosorSistema()).toBeLessThan(ESFERA.r / 3);
  });

  it("D126: todo se mueve igual: un solo giro para todos (también el Sol y el disco del agujero negro); D8: una vuelta en 6 h", () => {
    // D8 (T131): turning, the walking goes with them (domain/marco-giro.ts); with 0 they would be still.
    expect(MOVIMIENTO.vueltaHoras).toBe(6);
    expect(giroEn(500, 0)).toBe(0);
    for (const t of [0, 77, 3600]) expect(sistemaSolarEn(t, 0)).toEqual(sistemaSolarEn(0, 0));
    expect(giroEn(5400)).toBeCloseTo(Math.PI / 2, 9);
    // Turning (say a turn in 6 h): all by the same angle, so the system keeps its shape; the Sun turns on its axis too.
    const h = 6;
    expect(giroEn(h * 3600, h)).toBeCloseTo(2 * Math.PI, 9);
    const a = sistemaSolarEn(0, h);
    const b = sistemaSolarEn(h * 900, h);
    for (let i = 0; i < a.length; i++) {
      const p = a[i]!.centro;
      const q = b[i]!.centro;
      const ang = (v: { x: number; z: number }) => Math.atan2(v.z - ESFERA.centre.z, v.x - ESFERA.centre.x);
      if (i > 0) expect((((ang(p) - ang(q)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), CUERPOS[i]!.id).toBeCloseTo(Math.PI / 2, 6);
      expect(angleDeg(a[i]!.ejes.x, b[i]!.ejes.x), CUERPOS[i]!.id).toBeCloseTo(90, 6);
      for (let j = i + 1; j < a.length; j++) expect(dist(q, b[j]!.centro), `${i} ${j}`).toBeCloseTo(dist(p, a[j]!.centro), 6);
    }
  });

  it("sus datos reales se conservan: polos (IAU), días y años, oblicuidades (Venus y Urano, al revés)", () => {
    for (const c of CUERPOS.filter((q) => q.real)) {
      const o = c.real!;
      const n = eclipticaAEcuatorial({ x: Math.sin(o.incDeg * RAD) * Math.sin(o.nodeDeg * RAD), y: -Math.sin(o.incDeg * RAD) * Math.cos(o.nodeDeg * RAD), z: Math.cos(o.incDeg * RAD) });
      const p = poloDe(c.polo.ra, c.polo.dec);
      const spin = c.diaDias < 0 ? { x: -p.x, y: -p.y, z: -p.z } : p;
      expect(Math.abs(angleDeg(spin, n) - c.oblicuidad), c.id).toBeLessThan(1);
    }
    expect(CUERPOS.filter((c) => c.diaDias < 0).map((c) => c.id)).toEqual(["venus", "urano"]);
    expect(periodo(365.25)).toBeCloseTo(60, 6);
  });

  it("ninguna esfera toca a otra, ni al agujero negro, ni al pozo de la esclusa, ni sale de la nave (quietas y girando)", () => {
    // The shaft's mouth (data/fondo-marino.ts ENTRADA_S2: 24° from the top pole, to the south) and its bare rock round it.
    const pa = ENTRADA_S2.polarDeg * RAD;
    const az = ENTRADA_S2.azDeg * RAD;
    const boca = { x: ESFERA.centre.x + ESFERA.r * Math.sin(pa) * Math.cos(az), y: ESFERA.centre.y + ESFERA.r * Math.cos(pa), z: ESFERA.centre.z + ESFERA.r * Math.sin(pa) * Math.sin(az) };
    for (const [t, h] of [[0, 0], ...TIMES.filter((_, k) => k % 40 === 0).map((t) => [t * 60, 1])] as [number, number][]) {
      const s = sistemaSolarEn(t, h);
      for (let i = 0; i < s.length; i++) {
        const A = CUERPOS[i]!;
        const p = s[i]!.centro;
        expect(dist(p, AGUJERO_NEGRO.centro), `${A.id} ${t}`).toBeGreaterThan(AGUJERO_NEGRO.alcance + A.alcance + 50);
        expect(fromCentre(p) + A.alcance, `${A.id} ${t}`).toBeLessThan(ESFERA.r - ESCALA.margenPared);
        expect(dist(p, boca) - A.alcance, `${A.id} ${t}`).toBeGreaterThan(ENTRADA_S2.rocaR + 100);
        for (let j = i + 1; j < s.length; j++) expect(dist(p, s[j]!.centro), `${A.id}–${CUERPOS[j]!.id} ${t}`).toBeGreaterThan(A.alcance + CUERPOS[j]!.alcance + ESCALA.margen - 1e-6);
      }
    }
  });

  it("el sitio del sistema solar: ninguna esfera está libre de él; dentro del Sol o de un gigante, lo que cabe en él", () => {
    sistemaSolarEn(0).forEach((b, i) => expect(libreDelSistemaSolar(b.centro, CUERPOS[i]!.alcance), b.id).toBe(false));
    const C = ESFERA.centre;
    expect(libreDelSistemaSolar({ x: C.x, y: C.y + SOL.radio + 100, z: C.z }, 50)).toBe(true);
    expect(libreDelSistemaSolar(AGUJERO_NEGRO.centro, AGUJERO_NEGRO.alcance)).toBe(true);
    // Turning, anywhere on a planet's round is taken; still, only where it stands.
    const t = CUERPOS.find((c) => c.id === "tierra")!;
    const tz = sistemaSolarEn(0).find((b) => b.id === "tierra")!.centro;
    const opuesto = { x: 2 * C.x - tz.x, y: tz.y, z: 2 * C.z - tz.z };
    expect(libreDelSistemaSolar(opuesto, 1, 6)).toBe(false);
    expect(dist(opuesto, tz)).toBeCloseTo(2 * t.orbita!.a, 6);
    expect(dentroDelSol({ x: C.x + SOL.radio - 50, y: C.y, z: C.z }, 40)).toBe(true);
    expect(dentroDelSol({ x: C.x + SOL.radio - 30, y: C.y, z: C.z }, 40)).toBe(false);
    const J = CUERPOS.find((c) => c.id === "jupiter")!.radio;
    const j = sistemaSolarEn(0).find((b) => b.id === "jupiter")!.centro;
    expect(dentroDe("jupiter", { x: j.x + J - 60, y: j.y, z: j.z }, 50)).toBe(true);
    expect(dentroDe("jupiter", { x: j.x + J - 40, y: j.y, z: j.z }, 50)).toBe(false);
  });

  it("el mirador de cada esfera, de frente a su cara (al sur), dentro de la nave y fuera de la esfera, viéndola entera", () => {
    for (const c of CUERPOS) {
      const m = miradorDe(c.id, 0);
      expect(fromCentre(m.ojo), c.id).toBeLessThan(ESFERA.r - 14);
      expect(dist(m.ojo, m.mira), c.id).toBeGreaterThan(c.radio);
    }
    const sol = miradorDe("sol", 0);
    expect(sol.ojo.z).toBeLessThan(ESFERA.centre.z - 2 * SOL.radio);
    expect(Math.atan(SOL.radio / sol.d) * 2).toBeLessThan(46 * RAD);
  });

  it("las órbitas de hilo: un círculo por planeta alrededor del Sol, en su radio", () => {
    const p = CUERPOS.find((c) => c.id === "marte")!;
    const pts = orbitaAlrededorDelSol(p, 64);
    expect(pts).toHaveLength(64);
    for (const q of pts) {
      expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(p.orbita!.a, 6);
      expect(q.y).toBeCloseTo(0, 9);
    }
    expect(orbitaAlrededorDelSol(CUERPOS[0]!, 8)).toEqual([]);
  });
});
