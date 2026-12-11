import { describe, expect, it } from "vitest";
import { AGUJERO_NEGRO, CUERPOS, ECLIPTICA, LIBRE_DEL_EJE_M, SOL_GALACTICO, ZONA_SISTEMA_SOLAR, alcanceSistema, discoNormal, libreDelSistemaSolar, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn } from "./centro-galactico";
import { ESFERA, fromCentre } from "./esfera";
import { MURAL_PLANETS } from "./muros-nave";
import { PANAL, panalPlan, celdaPlan } from "./pupa-abeja";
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

  it("el Sol y los ocho planetas, en su orden, con la escala de T36 (raíz cuadrada) y los anillos reales de Saturno", () => {
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!.radio;
    expect(r("jupiter") / r("mercurio")).toBeCloseTo(Math.sqrt(11.21 / 0.383), 6);
    const sat = CUERPOS.find((c) => c.id === "saturno")!;
    expect(sat.anillos!.dentro).toBeCloseTo(1.239, 2);
    expect(sat.anillos!.fuera).toBeCloseTo(2.269, 2);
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

  it("el Sol cruza el plano de la galaxia, la superficie del lago: entra entero en el agua y sale entero", () => {
    const P = periodo(SOL_GALACTICO.periodoVerticalAños * 365.25);
    const ys = Array.from({ length: 200 }, (_, i) => solEn((i * P) / 200).y - ESFERA.waterY);
    expect(Math.max(...ys)).toBeGreaterThan(CUERPOS[0]!.radio);
    expect(Math.min(...ys)).toBeLessThan(-CUERPOS[0]!.radio);
    // Going up now (Bennett & Bovy 2019).
    expect(solEn(1).y).toBeGreaterThan(solEn(0).y);
  });

  it("ninguna esfera toca a otra, ni al agujero negro, ni al panal, ni sale de la nave, y todas quedan a menos de LIBRE_DEL_EJE_M del eje (los pisos de T51, fuera)", () => {
    const caja = PANAL.activo ? panalPlan().caja : { x0: 0, x1: 0, y0: -1e9, y1: -1e9, z0: 0, z1: 0 };
    const M = 3;
    for (const t of TIMES) {
      const s = sistemaSolarEn(t);
      for (let i = 0; i < s.length; i++) {
        const A = CUERPOS[i]!;
        const p = s[i]!.centro;
        expect(dist(p, AGUJERO_NEGRO.centro), `${A.id} ${t}`).toBeGreaterThan(AGUJERO_NEGRO.alcance + A.alcance);
        expect(Math.hypot(p.x - ESFERA.centre.x, p.z - ESFERA.centre.z) + A.alcance, `${A.id} ${t}`).toBeLessThan(LIBRE_DEL_EJE_M);
        expect(fromCentre(p) + A.alcance).toBeLessThan(ESFERA.r - 50);
        const dx = Math.max(caja.x0 - p.x, 0, p.x - caja.x1);
        const dy = Math.max(caja.y0 - p.y, 0, p.y - caja.y1);
        const dz = Math.max(caja.z0 - p.z, 0, p.z - caja.z1);
        expect(Math.hypot(dx, dy, dz), `${A.id} ${t}`).toBeGreaterThan(A.alcance + M);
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

  it.runIf(PANAL.activo)("el disco del agujero negro no toca el panal de encima", () => {
    const caja = panalPlan().caja;
    const n = discoNormal();
    const u = { x: 1, y: 0, z: 0 };
    const v = { x: n.y * u.z - n.z * u.y, y: n.z * u.x - n.x * u.z, z: n.x * u.y - n.y * u.x };
    const C = AGUJERO_NEGRO.centro;
    for (let k = 0; k < 360; k += 3)
      for (const r of [AGUJERO_NEGRO.discoDentro, (AGUJERO_NEGRO.discoDentro + AGUJERO_NEGRO.discoFuera) / 2, AGUJERO_NEGRO.discoFuera]) {
        const a = k * RAD;
        const p = { x: C.x + r * (Math.cos(a) * u.x + Math.sin(a) * v.x), y: C.y + r * (Math.cos(a) * u.y + Math.sin(a) * v.y), z: C.z + r * (Math.cos(a) * u.z + Math.sin(a) * v.z) };
        const inside = p.x > caja.x0 - 4 && p.x < caja.x1 + 4 && p.y > caja.y0 - 4 && p.y < caja.y1 + 4 && p.z > caja.z0 - 4 && p.z < caja.z1 + 4;
        expect(inside, `${k}° ${r}`).toBe(false);
      }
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
    expect(ZONA_SISTEMA_SOLAR.radio + alcanceSistema()).toBeLessThanOrEqual(LIBRE_DEL_EJE_M);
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
