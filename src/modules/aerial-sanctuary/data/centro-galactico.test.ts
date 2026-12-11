import { describe, expect, it } from "vitest";
import { AGUJERO_NEGRO, CUERPOS, ECLIPTICA, ESCALA, ESFERAS_SISTEMA_SOLAR, SOL, SOL_EJES, alcanceSistema, dentroDelSol, discoNormal, grosorSistema, libreDelSistemaSolar, miradorDe, muralRadio, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn } from "./centro-galactico";
import { ESFERA, fromCentre } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { angleDeg, eclipticaAEcuatorial, poloDe } from "../domain/orbitas";

const RAD = Math.PI / 180;
const dist = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** A sweep of the game's time: Neptune's year and some, every half second. */
const TIMES = Array.from({ length: 2400 }, (_, i) => i * 0.5);

describe("D78 (T68): el agujero negro al polo de abajo; el sistema solar, quieto en el centro y gigante", () => {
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

  it("el Sol en el centro de la nave, quieto a toda hora, y su cara al sur (las compuertas y el pozo)", () => {
    for (const t of [0, 13, 600]) {
      const s = sistemaSolarEn(t)[0]!;
      expect(s.centro).toEqual(ESFERA.centre);
      expect(s.ejes).toEqual(SOL_EJES);
    }
    expect(solEn(99)).toEqual(ESFERA.centre);
    expect(SOL_EJES.z).toEqual({ x: 0, y: 0, z: -1 });
  });

  it("las esferas, mucho más grandes: el Sol el mayor (340 m), los planetas tan grandes como caben hasta ESCALA.alcance", () => {
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    expect(SOL.radio).toBeCloseTo(ESCALA.solRadio, 9);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!;
    // T58 (D57): the Sun's sphere 21,9 m, Jupiter's 42,5 m, Mercury's 8,1 m.
    expect(SOL.radio).toBeGreaterThan(10 * 21.9);
    expect(r("jupiter").radio).toBeGreaterThan(1.5 * 42.5);
    expect(r("mercurio").radio).toBeGreaterThan(1.5 * 8.1);
    for (const c of CUERPOS.slice(1)) expect(c.radio).toBeLessThan(SOL.radio);
    // The murals' sizes on the wall still set the planets' (the square root of T36): Jupiter's 423 m, Mercury's 80 m.
    expect(muralRadio("mercurio") / ESCALA.parte).toBeCloseTo(80.4, 0);
    expect(muralRadio("jupiter") / ESCALA.parte).toBeCloseTo(422.6, 0);
    // They fill the hall: Neptune's sphere reaches ESCALA.alcance from the middle.
    expect(alcanceSistema()).toBeCloseTo(ESCALA.alcance, 6);
    for (const c of CUERPOS.slice(1)) expect(c.radio, c.id).toBeCloseTo(c.mural.r * c.mural.sx * ESCALA.aire, 9);
    // The Sun's mural forward of its middle (its floors behind it), inside its glass with the same air round it.
    expect(Math.hypot(SOL.mural.r * ESCALA.aire, SOL.mural.z)).toBeCloseTo(SOL.radio, 9);
    expect(r("saturno").mural.sx).toBe(1.45);
    expect(ESFERAS_SISTEMA_SOLAR).toEqual(CUERPOS.map((c) => ({ id: c.id, radio: c.radio })));
    const a = CUERPOS.filter((c) => c.orbita).map((c) => c.orbita!.a);
    expect([...a].sort((p, q) => p - q)).toEqual(a);
  });

  it("cada planeta gira sobre su polo real (IAU) en su sentido: la oblicuidad que sale es la de la NASA (Venus y Urano, al revés)", () => {
    for (const c of CUERPOS.filter((q) => q.orbita)) {
      const o = c.orbita!;
      const n = eclipticaAEcuatorial({ x: Math.sin(o.incDeg * RAD) * Math.sin(o.nodeDeg * RAD), y: -Math.sin(o.incDeg * RAD) * Math.cos(o.nodeDeg * RAD), z: Math.cos(o.incDeg * RAD) });
      const p = poloDe(c.polo.ra, c.polo.dec);
      const spin = c.diaDias < 0 ? { x: -p.x, y: -p.y, z: -p.z } : p;
      expect(Math.abs(angleDeg(spin, n) - c.oblicuidad), c.id).toBeLessThan(1);
    }
    expect(CUERPOS.filter((c) => c.diaDias < 0).map((c) => c.id)).toEqual(["venus", "urano"]);
    // In the hall: the ecliptic is level, so the Earth's pole leans 23,4° from the vertical.
    const tierra = sistemaSolarEn(3).find((b) => b.id === "tierra")!;
    expect(angleDeg(tierra.ejes.y, { x: 0, y: 1, z: 0 })).toBeCloseTo(23.4, 0);
  });

  it("los periodos reales comprimidos por una ley: un año, un minuto; el día de la Tierra ~18 s", () => {
    expect(periodo(365.25)).toBeCloseTo(60, 6);
    const dia = (id: string) => periodo(CUERPOS.find((c) => c.id === id)!.diaDias);
    expect(dia("tierra")).toBeGreaterThan(15);
    expect(dia("tierra")).toBeLessThan(22);
    expect(dia("venus")).toBeLessThan(-40);
    const año = CUERPOS.filter((c) => c.añoDias).map((c) => periodo(c.añoDias!));
    expect(Math.max(...año)).toBeLessThan(180);
    expect([...año].sort((p, q) => p - q)).toEqual(año);
  });

  it("la eclíptica es el nivel de la nave (su norte arriba): los planetas pasan alrededor del Sol, nunca bajo él hasta el agujero negro", () => {
    expect(angleDeg(ECLIPTICA.z, { x: 0, y: 1, z: 0 })).toBeLessThan(1e-9);
    expect(grosorSistema()).toBeLessThan(200);
  });

  it("ninguna esfera toca a otra, ni al agujero negro, ni sale de la nave", () => {
    for (const t of TIMES) {
      const s = sistemaSolarEn(t);
      for (let i = 0; i < s.length; i++) {
        const A = CUERPOS[i]!;
        const p = s[i]!.centro;
        expect(dist(p, AGUJERO_NEGRO.centro), `${A.id} ${t}`).toBeGreaterThan(AGUJERO_NEGRO.alcance + A.alcance + 50);
        expect(fromCentre(p) + A.alcance, `${A.id} ${t}`).toBeLessThan(ESFERA.r - 30);
        expect(Math.abs(p.y - ESFERA.centre.y) + A.alcance, `${A.id} ${t}`).toBeLessThanOrEqual(i === 0 ? SOL.radio + 1e-9 : grosorSistema() + 1e-9);
        for (let j = i + 1; j < s.length; j++) expect(dist(p, s[j]!.centro), `${A.id}–${CUERPOS[j]!.id} ${t}`).toBeGreaterThan(A.alcance + CUERPOS[j]!.alcance);
      }
    }
  });

  it("cada planeta gira: su polo quieto, su meridiano da la vuelta en su día comprimido", () => {
    const i = CUERPOS.findIndex((c) => c.id === "tierra");
    const d = periodo(CUERPOS[i]!.diaDias);
    const a = sistemaSolarEn(10)[i]!.ejes;
    const b = sistemaSolarEn(10 + d / 4)[i]!.ejes;
    expect(angleDeg(a.y, b.y)).toBeLessThan(1e-4);
    expect(angleDeg(a.x, b.x)).toBeCloseTo(90, 4);
  });

  it("la zona del sistema solar: ninguna esfera está libre de ella; dentro del Sol, lo que cabe en él", () => {
    for (const t of TIMES.filter((_, k) => k % 50 === 0)) sistemaSolarEn(t).forEach((b, i) => expect(libreDelSistemaSolar(b.centro, CUERPOS[i]!.alcance), b.id).toBe(false));
    const C = ESFERA.centre;
    expect(libreDelSistemaSolar({ x: C.x, y: C.y + 600, z: C.z }, 50)).toBe(true);
    expect(libreDelSistemaSolar(AGUJERO_NEGRO.centro, AGUJERO_NEGRO.alcance)).toBe(true);
    expect(dentroDelSol({ x: C.x + 100, y: C.y, z: C.z }, 50)).toBe(true);
    expect(dentroDelSol({ x: C.x + 300, y: C.y, z: C.z }, 50)).toBe(false);
  });

  it("D77: el mirador de cada esfera, de frente a su cara, dentro de la nave y fuera de la esfera (el del Sol, al sur, viéndolo entero)", () => {
    for (const t of [0, 7.3, 41])
      for (const c of CUERPOS) {
        const m = miradorDe(c.id, t);
        expect(fromCentre(m.ojo), `${c.id} ${t}`).toBeLessThan(ESFERA.r - 14);
        expect(dist(m.ojo, m.mira), `${c.id} ${t}`).toBeGreaterThan(c.radio);
      }
    const sol = miradorDe("sol", 0);
    expect(sol.ojo.z).toBeLessThan(ESFERA.centre.z - 600);
    // Seen whole across a phone held upright (46°).
    expect(Math.atan(SOL.mural.r / (sol.d - SOL.mural.z)) * 2).toBeLessThan(46 * RAD);
  });

  it("las órbitas de hilo: un círculo por planeta alrededor del Sol, en su radio", () => {
    const p = CUERPOS.find((c) => c.id === "jupiter")!;
    const pts = orbitaAlrededorDelSol(p, 64);
    expect(pts).toHaveLength(64);
    for (const q of pts) expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(p.orbita!.a, 6);
    expect(orbitaAlrededorDelSol(CUERPOS[0]!, 8)).toEqual([]);
  });
});
