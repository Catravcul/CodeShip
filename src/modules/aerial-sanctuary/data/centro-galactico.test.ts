import { describe, expect, it } from "vitest";
import { AGUJERO_NEGRO, CON_PISOS, CUERPOS, ECLIPTICA, ESCALA, ESFERAS_SISTEMA_SOLAR, SOL, SOL_EJES, alcanceSistema, cuerpoEn, dentroDe, dentroDelSol, distanciaAlSol, terrazasDe, discoNormal, grosorSistema, libreDelSistemaSolar, miradorDe, muralRadio, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn } from "./centro-galactico";
import { ESFERA, fromCentre } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { ENTRADA_S2 } from "./fondo-marino";
import { angleDeg, eclipticaAEcuatorial, poloDe } from "../domain/orbitas";

const RAD = Math.PI / 180;
const dist = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** A sweep of the game's time: Neptune's year and some, every half second. */
const TIMES = Array.from({ length: 2400 }, (_, i) => i * 0.5);

describe("D78 (T68), D108 (T83): el agujero negro al polo de abajo; el sistema solar en el centro, hasta casi la pared", () => {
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

  it("D108 (T83): el Sol a ¼ de T68 (85 m) y los planetas al triple; el Sol ya no es la mayor", () => {
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    expect(SOL.radio).toBeCloseTo(340 / 4, 9);
    // T68 (D78): Mercury's sphere 12,8 m, Jupiter's 67,1 m, Saturn's 89,7 m, Neptune's 40,3 m; now three times.
    const T68: Record<string, number> = { mercurio: 12.76, venus: 20.07, tierra: 20.6, marte: 15.04, jupiter: 67.09, saturno: 89.75, urano: 40.92, neptuno: 40.26 };
    for (const c of CUERPOS.slice(1)) expect(c.radio / T68[c.id]!, c.id).toBeCloseTo(3, 1);
    for (const c of CUERPOS.slice(1)) expect(c.radio, c.id).toBeCloseTo(3 * ESCALA.parteT68 * (c.mural.r / (c.quieto ? Math.sqrt(1 - ESCALA.plano ** 2) : 1) / ESCALA.parte) * c.mural.sx * ESCALA.aire, 9);
    expect(ESCALA.parte).toBeCloseTo(3 * ESCALA.parteT68, 12);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!.radio;
    for (const id of ["jupiter", "saturno", "urano", "neptuno"]) expect(r(id), id).toBeGreaterThan(SOL.radio);
    // The murals' sizes on the wall still set the planets' (the square root of T36): Jupiter's 423 m, Mercury's 80 m.
    expect(muralRadio("mercurio") / ESCALA.parte).toBeCloseTo(80.4, 0);
    expect(muralRadio("jupiter") / ESCALA.parte / Math.sqrt(1 - ESCALA.plano ** 2)).toBeCloseTo(422.6, 0);
    // A still sphere's mural forward of its middle (its floors behind it), inside its glass with the same air round it.
    for (const c of CON_PISOS) expect(Math.hypot(c.mural.r * c.mural.sx * ESCALA.aire, c.mural.z), c.id).toBeCloseTo(c.radio, 9);
    expect(r("saturno") / CUERPOS.find((c) => c.id === "saturno")!.mural.r).toBeGreaterThan(1.45);
    expect(ESFERAS_SISTEMA_SOLAR).toEqual(CUERPOS.map((c) => ({ id: c.id, radio: c.radio })));
    // The rocky planets go round, in their real order, each orbit outside the one before.
    const a = CUERPOS.filter((c) => c.orbita && !c.quieto).map((c) => c.orbita!.a);
    expect([...a].sort((p, q) => p - q)).toEqual(a);
    expect(CUERPOS.filter((c) => !c.quieto).map((c) => c.id)).toEqual(["mercurio", "venus", "tierra", "marte"]);
  });

  it("D108: el sistema solar casi toca los bordes de la nave; los gigantes, quietos y en su orden real (cada uno más lejos del Sol)", () => {
    expect(alcanceSistema()).toBeGreaterThan(ESFERA.r - 50);
    expect(alcanceSistema()).toBeLessThan(ESFERA.r - 30);
    const d = CUERPOS.map((c) => distanciaAlSol(c));
    expect([...d].sort((p, q) => p - q)).toEqual(d);
    expect(CON_PISOS.map((c) => c.id)).toEqual(["sol", "jupiter", "saturno", "urano", "neptuno"]);
    for (const c of CON_PISOS) {
      const b = [0, 17, 300].map((t) => cuerpoEn(c, t));
      for (const q of b) {
        expect(q.centro, c.id).toEqual(b[0]!.centro);
        expect(q.ejes, c.id).toEqual(SOL_EJES);
      }
    }
    // One in each quarter: two over the ecliptic to the north, two under it to the south (the shaft comes in from the south, high).
    const quarter = (id: string) => {
      const s = sistemaSolarEn(0).find((q) => q.id === id)!.centro;
      return [Math.sign(s.x - ESFERA.centre.x), Math.sign(s.y - ESFERA.centre.y), Math.sign(s.z - ESFERA.centre.z)].join(",");
    };
    expect(new Set(["jupiter", "saturno", "urano", "neptuno"].map(quarter)).size).toBe(4);
    for (const id of ["jupiter", "urano"]) expect(quarter(id), id).toMatch(/,1,1$/);
    for (const id of ["saturno", "neptuno"]) expect(quarter(id), id).toMatch(/,-1,-1$/);
    // Each still sphere's terraces (its mural's bands) inside it.
    for (const c of CON_PISOS) for (const y of terrazasDe(c.id)) expect(Math.abs(y), c.id).toBeLessThan(c.radio);
  });

  it("cada planeta gira sobre su polo real (IAU) en su sentido: la oblicuidad que sale es la de la NASA (Venus y Urano, al revés)", () => {
    for (const c of CUERPOS.filter((q) => q.orbita)) {
      // (A still giant keeps its real pole as data; it stands upright, as the Sun: D108.)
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

  it("la eclíptica es el nivel de la nave (su norte arriba): los planetas rocosos pasan alrededor del Sol cerca de ella; los gigantes, fuera de ella", () => {
    expect(angleDeg(ECLIPTICA.z, { x: 0, y: 1, z: 0 })).toBeLessThan(1e-9);
    for (const t of TIMES.filter((_, k) => k % 20 === 0))
      sistemaSolarEn(t).forEach((b, i) => {
        const c = CUERPOS[i]!;
        if (!c.quieto) expect(Math.abs(b.centro.y - ESFERA.centre.y), c.id).toBeLessThan(20);
        else if (c.id !== "sol") expect(Math.abs(b.centro.y - ESFERA.centre.y) - c.radio, c.id).toBeGreaterThan(70);
      });
    expect(grosorSistema()).toBeLessThan(ESFERA.r - 300);
  });

  it("ninguna esfera toca a otra, ni al agujero negro, ni al pozo de la esclusa, ni sale de la nave", () => {
    // The shaft's mouth (data/fondo-marino.ts ENTRADA_S2: 24° from the top pole, to the south) and its bare rock round it.
    const pa = ENTRADA_S2.polarDeg * RAD;
    const az = ENTRADA_S2.azDeg * RAD;
    const boca = { x: ESFERA.centre.x + ESFERA.r * Math.sin(pa) * Math.cos(az), y: ESFERA.centre.y + ESFERA.r * Math.cos(pa), z: ESFERA.centre.z + ESFERA.r * Math.sin(pa) * Math.sin(az) };
    for (const t of TIMES) {
      const s = sistemaSolarEn(t);
      for (let i = 0; i < s.length; i++) {
        const A = CUERPOS[i]!;
        const p = s[i]!.centro;
        expect(dist(p, AGUJERO_NEGRO.centro), `${A.id} ${t}`).toBeGreaterThan(AGUJERO_NEGRO.alcance + A.alcance + 50);
        expect(fromCentre(p) + A.alcance, `${A.id} ${t}`).toBeLessThan(ESFERA.r - 30);
        expect(Math.abs(p.y - ESFERA.centre.y) + A.alcance, `${A.id} ${t}`).toBeLessThanOrEqual(i === 0 ? SOL.radio + 1e-9 : grosorSistema() + 1e-9);
        expect(dist(p, boca) - A.alcance, `${A.id} ${t}`).toBeGreaterThan(ENTRADA_S2.rocaR + 100);
        for (let j = i + 1; j < s.length; j++) expect(dist(p, s[j]!.centro), `${A.id}–${CUERPOS[j]!.id} ${t}`).toBeGreaterThan(A.alcance + CUERPOS[j]!.alcance + ESCALA.margen - 1e-6);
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

  it("el sitio del sistema solar: ninguna esfera está libre de él; dentro del Sol o de un gigante, lo que cabe en él", () => {
    for (const t of TIMES.filter((_, k) => k % 50 === 0)) sistemaSolarEn(t).forEach((b, i) => expect(libreDelSistemaSolar(b.centro, CUERPOS[i]!.alcance), b.id).toBe(false));
    const C = ESFERA.centre;
    expect(libreDelSistemaSolar({ x: C.x, y: C.y + 600, z: C.z }, 50)).toBe(true);
    expect(libreDelSistemaSolar(AGUJERO_NEGRO.centro, AGUJERO_NEGRO.alcance)).toBe(true);
    // On the Earth's orbit, at any point of it: not free.
    expect(libreDelSistemaSolar({ x: C.x - CUERPOS[3]!.orbita!.a, y: C.y, z: C.z }, 1)).toBe(false);
    expect(dentroDelSol({ x: C.x + 20, y: C.y, z: C.z }, 50)).toBe(true);
    expect(dentroDelSol({ x: C.x + 60, y: C.y, z: C.z }, 50)).toBe(false);
    const j = sistemaSolarEn(0).find((b) => b.id === "jupiter")!.centro;
    expect(dentroDe("jupiter", { x: j.x + 100, y: j.y, z: j.z }, 50)).toBe(true);
    expect(dentroDe("jupiter", { x: j.x + 160, y: j.y, z: j.z }, 50)).toBe(false);
  });

  it("D77: el mirador de cada esfera, de frente a su cara, dentro de la nave y fuera de la esfera (el del Sol, al sur, viéndolo entero)", () => {
    for (const t of [0, 7.3, 41])
      for (const c of CUERPOS) {
        const m = miradorDe(c.id, t);
        expect(fromCentre(m.ojo), `${c.id} ${t}`).toBeLessThan(ESFERA.r - 14);
        expect(dist(m.ojo, m.mira), `${c.id} ${t}`).toBeGreaterThan(c.radio);
      }
    const sol = miradorDe("sol", 0);
    expect(sol.ojo.z).toBeLessThan(ESFERA.centre.z - 2 * SOL.radio);
    // Seen whole across a phone held upright (46°).
    expect(Math.atan(SOL.mural.r / (sol.d - SOL.mural.z)) * 2).toBeLessThan(46 * RAD);
  });

  it("las órbitas de hilo: un círculo por planeta alrededor del Sol, en su radio", () => {
    const p = CUERPOS.find((c) => c.id === "marte")!;
    const pts = orbitaAlrededorDelSol(p, 64);
    expect(pts).toHaveLength(64);
    for (const q of pts) expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(p.orbita!.a, 6);
    expect(orbitaAlrededorDelSol(CUERPOS[0]!, 8)).toEqual([]);
    // A still giant's: the level circle it stands on.
    const u = CUERPOS.find((c) => c.id === "urano")!;
    const at = sistemaSolarEn(0).find((b) => b.id === "urano")!.centro;
    for (const q of orbitaAlrededorDelSol(u, 16)) {
      expect(q.y).toBeCloseTo(at.y - ESFERA.centre.y, 6);
      expect(Math.hypot(q.x, q.z)).toBeCloseTo(Math.hypot(at.x - ESFERA.centre.x, at.z - ESFERA.centre.z), 6);
    }
  });
});
