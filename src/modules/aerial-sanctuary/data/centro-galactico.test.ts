import { describe, expect, it } from "vitest";
import { AGUJERO_NEGRO, CUERPOS, ECLIPTICA, ESCALA, ESFERAS_SISTEMA_SOLAR, SOL_GALACTICO, TECHO_SISTEMA_M, ZONA_SISTEMA_SOLAR, alcanceSistema, discoNormal, libreDelSistemaSolar, muralRadio, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn } from "./centro-galactico";
import { ESFERA, fromCentre } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { celdaPlan } from "./pupa-abeja";
import { angleDeg, eclipticaAEcuatorial, poloDe } from "../domain/orbitas";

const RAD = Math.PI / 180;
const dist = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** A sweep of the game's time: a galactic year and some, every half second. */
const TIMES = Array.from({ length: 6400 }, (_, i) => i * 0.5);

describe("D43 (T50): Sagitario A* en el centro, el sistema solar de esferas que orbita a su alrededor", () => {
  it("el agujero negro en el centro de la esfera, con su sombra, su disco desde la órbita estable más interna y su fuente real", () => {
    expect(AGUJERO_NEGRO.centro).toEqual(ESFERA.centre);
    expect(AGUJERO_NEGRO.discoDentro / AGUJERO_NEGRO.sombra).toBeCloseTo(6 / Math.sqrt(27), 9);
    // D58 (T57): the shadow grew to 90 m and the disc stops short of the solar system (T50: 3 shadows out, of 24 m).
    expect(AGUJERO_NEGRO.discoFuera).toBeGreaterThan(1.6 * AGUJERO_NEGRO.sombra);
    expect(AGUJERO_NEGRO.alcance).toBeGreaterThan(AGUJERO_NEGRO.discoFuera);
    expect(AGUJERO_NEGRO.source).toMatch(/Event Horizon Telescope/);
    // Nearly in the galaxy's plane (the lake), leaning a little towards the gates.
    expect(angleDeg(discoNormal(), { x: 0, y: 1, z: 0 })).toBeLessThan(15);
    expect(discoNormal().z).toBeLessThan(0);
  });

  it("el Sol y los ocho planetas, en su orden, con la escala de T36 (raíz cuadrada); cada esfera, del tamaño de su mural (D57)", () => {
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!.mural.r;
    // The murals' angles from the middle went by the square root (T36): their radii nearly so (sin of small angles).
    expect(r("jupiter") / r("mercurio")).toBeGreaterThan(0.9 * Math.sqrt(11.21 / 0.383));
    expect(r("jupiter") / r("mercurio")).toBeLessThan(Math.sqrt(11.21 / 0.383));
    // On the wall Mercury's mural was ~80 m and Jupiter's ~423 m in radius; here ESCALA.parte of that.
    expect(muralRadio("mercurio") / ESCALA.parte).toBeCloseTo(80.4, 0);
    expect(muralRadio("jupiter") / ESCALA.parte).toBeCloseTo(422.6, 0);
    expect(muralRadio("sol") / ESCALA.parte).toBeCloseTo(217.6, 0);
    // Much bigger than T50's statues (Jupiter's sphere 12 m, Mercury's 2,25 m).
    expect(r("jupiter")).toBeGreaterThan(3 * 12.2);
    expect(r("mercurio")).toBeGreaterThan(3 * 2.25);
    // Each sphere round its mural (Saturn: its painted rings), and so the data for T60 (D60: the bubbles).
    for (const c of CUERPOS) expect(c.radio, c.id).toBeCloseTo(c.mural.r * c.mural.sx * ESCALA.aire, 9);
    expect(CUERPOS.find((c) => c.id === "saturno")!.mural.sx).toBe(1.45);
    expect(ESFERAS_SISTEMA_SOLAR).toEqual(CUERPOS.map((c) => ({ id: c.id, radio: c.radio })));
    // Each orbit farther than the one before.
    const a = CUERPOS.filter((c) => c.orbita).map((c) => c.orbita!.a);
    expect([...a].sort((p, q) => p - q)).toEqual(a);
  });

  it("cada esfera gira sobre su polo real (IAU) en su sentido: la oblicuidad que sale es la de la NASA (Venus y Urano, al revés)", () => {
    for (const c of CUERPOS.filter((q) => q.orbita)) {
      const o = c.orbita!;
      const n = eclipticaAEcuatorial({ x: Math.sin(o.incDeg * RAD) * Math.sin(o.nodeDeg * RAD), y: -Math.sin(o.incDeg * RAD) * Math.cos(o.nodeDeg * RAD), z: Math.cos(o.incDeg * RAD) });
      const p = poloDe(c.polo.ra, c.polo.dec);
      const spin = c.diaDias < 0 ? { x: -p.x, y: -p.y, z: -p.z } : p;
      expect(Math.abs(angleDeg(spin, n) - c.oblicuidad), c.id).toBeLessThan(1);
    }
    const sol = CUERPOS[0]!;
    expect(angleDeg(poloDe(sol.polo.ra, sol.polo.dec), eclipticaAEcuatorial({ x: 0, y: 0, z: 1 }))).toBeCloseTo(7.25, 0);
    expect(CUERPOS.filter((c) => c.diaDias < 0).map((c) => c.id)).toEqual(["venus", "urano"]);
  });

  it("los periodos reales comprimidos por una ley: un año, un minuto; el día de la Tierra ~18 s; el año galáctico ~47 min", () => {
    expect(periodo(365.25)).toBeCloseTo(60, 6);
    const dia = (id: string) => periodo(CUERPOS.find((c) => c.id === id)!.diaDias);
    expect(dia("tierra")).toBeGreaterThan(15);
    expect(dia("tierra")).toBeLessThan(22);
    expect(dia("venus")).toBeLessThan(-40);
    expect(dia("sol")).toBeGreaterThan(30);
    const galaxia = periodo(SOL_GALACTICO.periodoAños * 365.25);
    expect(galaxia / 60).toBeGreaterThan(40);
    expect(galaxia / 60).toBeLessThan(55);
    // The planets: every one seen to move (under 3 min a year), the inner ones faster.
    const año = CUERPOS.filter((c) => c.añoDias).map((c) => periodo(c.añoDias!));
    expect(Math.max(...año)).toBeLessThan(180);
    expect([...año].sort((p, q) => p - q)).toEqual(año);
  });

  it("la eclíptica a ~60° del plano de la galaxia (el lago), como la real; desde las compuertas (al sur) sus órbitas se ven abiertas", () => {
    expect(angleDeg(ECLIPTICA.z, { x: 0, y: 1, z: 0 })).toBeCloseTo(60.2, 0);
    expect(angleDeg(ECLIPTICA.z, { x: 0, y: 0, z: -1 })).toBeLessThan(35);
  });

  it("el Sol gira alrededor del eje de la nave bajo el agujero negro y sube y baja a través de su plano medio", () => {
    const P = periodo(SOL_GALACTICO.periodoVerticalAños * 365.25);
    const mid = AGUJERO_NEGRO.centro.y - SOL_GALACTICO.hondo;
    const ys = Array.from({ length: 200 }, (_, i) => solEn((i * P) / 200).y - mid);
    expect(Math.max(...ys)).toBeCloseTo(SOL_GALACTICO.amplitud, 1);
    expect(Math.min(...ys)).toBeCloseTo(-SOL_GALACTICO.amplitud, 1);
    // Going up now (Bennett & Bovy 2019).
    expect(solEn(1).y).toBeGreaterThan(solEn(0).y);
  });

  it("ninguna esfera toca a otra, ni al agujero negro, ni sale de la nave, y todas quedan bajo TECHO_SISTEMA_M (los pisos de T51 y el disco, encima)", () => {
    for (const t of TIMES) {
      const s = sistemaSolarEn(t);
      for (let i = 0; i < s.length; i++) {
        const A = CUERPOS[i]!;
        const p = s[i]!.centro;
        expect(dist(p, AGUJERO_NEGRO.centro), `${A.id} ${t}`).toBeGreaterThan(1.5 * AGUJERO_NEGRO.sombra + A.alcance);
        expect(p.y + A.alcance, `${A.id} ${t}`).toBeLessThan(AGUJERO_NEGRO.centro.y - TECHO_SISTEMA_M);
        expect(fromCentre(p) + A.alcance).toBeLessThan(ESFERA.r - 30);
        for (let j = i + 1; j < s.length; j++) expect(dist(p, s[j]!.centro), `${A.id}–${CUERPOS[j]!.id} ${t}`).toBeGreaterThan(A.alcance + CUERPOS[j]!.alcance);
      }
    }
  });

  it("D58: el agujero negro, mucho más grande que la abeja que nace de él (su sombra, más del doble de su largo)", () => {
    const L = celdaPlan().beeLength;
    expect(L).toBeGreaterThan(80);
    expect(2 * AGUJERO_NEGRO.sombra).toBeGreaterThan(2 * L);
    expect(AGUJERO_NEGRO.discoDentro).toBeGreaterThan(AGUJERO_NEGRO.sombra);
    expect(AGUJERO_NEGRO.discoFuera).toBeGreaterThan(AGUJERO_NEGRO.discoDentro + 30);
    expect(AGUJERO_NEGRO.alcance).toBeGreaterThan(AGUJERO_NEGRO.discoFuera);
  });

  it("el disco del agujero negro queda sobre el sistema solar (todo él a más de TECHO_SISTEMA_M bajo su centro no llega)", () => {
    const n = discoNormal();
    const dip = AGUJERO_NEGRO.discoFuera * Math.sqrt(1 - n.y * n.y);
    expect(dip).toBeLessThan(TECHO_SISTEMA_M);
  });

  it("cada esfera gira: su polo quieto, su meridiano da la vuelta en su día comprimido", () => {
    const i = CUERPOS.findIndex((c) => c.id === "tierra");
    const d = periodo(CUERPOS[i]!.diaDias);
    const a = sistemaSolarEn(10)[i]!.ejes;
    const b = sistemaSolarEn(10 + d / 4)[i]!.ejes;
    expect(angleDeg(a.y, b.y)).toBeLessThan(1e-4);
    expect(angleDeg(a.x, b.x)).toBeCloseTo(90, 4);
  });

  it("la zona del sistema solar para quien construye alrededor (T51): contiene cada esfera siempre; fuera de ella, libre", () => {
    expect(ZONA_SISTEMA_SOLAR.centro.y + ZONA_SISTEMA_SOLAR.tubo).toBeLessThanOrEqual(AGUJERO_NEGRO.centro.y - TECHO_SISTEMA_M);
    for (const t of TIMES.filter((_, k) => k % 50 === 0))
      sistemaSolarEn(t).forEach((b, i) => expect(libreDelSistemaSolar(b.centro, CUERPOS[i]!.alcance), b.id).toBe(false));
    // T51's floors (aviso de la sesión principal): a ring at 620 m, its spheres ~65 m, at 100 and 260 m over the lake.
    const C = ESFERA.centre;
    for (let k = 0; k < 360; k += 15)
      for (const y of [100, 260]) expect(libreDelSistemaSolar({ x: C.x + 620 * Math.cos(k * RAD), y, z: C.z + 620 * Math.sin(k * RAD) }, 65)).toBe(true);
    expect(alcanceSistema()).toBeLessThan(ZONA_SISTEMA_SOLAR.tubo);
  });

  it("las órbitas de hilo: un círculo por planeta alrededor del Sol, en su radio", () => {
    const p = CUERPOS.find((c) => c.id === "jupiter")!;
    const pts = orbitaAlrededorDelSol(p, 64);
    expect(pts).toHaveLength(64);
    for (const q of pts) expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(p.orbita!.a, 6);
    expect(orbitaAlrededorDelSol(CUERPOS[0]!, 8)).toEqual([]);
  });
});
