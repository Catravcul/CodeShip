import { describe, expect, it } from "vitest";
import { ALTO_FUERA, YAW_AGUA, enElAgua, encuadreAgua, type EncuadreAgua } from "./encuadre";

/** Ella nadando en el mar (la superficie a −0,25; sus pies 1,45 m por debajo, la cabeza fuera) y el fondo hondo. */
const top = -0.25;
const ella = { x: 0, y: top - 1.45, z: 0 };
const agua = { top, bottom: -60 };
/** iPhone 13 en vertical: 390 × 844, la cámara de 72°. */
const pantalla = { fov: 72, aspecto: 390 / 844 };
const tanV = Math.tan((72 * Math.PI) / 360);
const tanH = tanV * (390 / 844);

/** Ella mira a +z; ellos, delante (la ballena a 8,9 m; las orcas en arco a 11 m). */
const ballena = [{ at: { x: 0, y: enElAgua(top, 3), z: 8.9 }, largo: 15, alto: 3 }];
const orcas = [-0.55, -0.27, 0, 0.27, 0.55].map((a) => ({ at: { x: Math.sin(a) * 11, y: enElAgua(top, 1.8), z: Math.cos(a) * 11 }, largo: 8, alto: 1.8 }));
const con = (ellos: EncuadreAgua["ellos"], o: Partial<EncuadreAgua> = {}) => encuadreAgua({ ella, alto: 1.47, ellos, agua, yaw: YAW_AGUA, pitch: 0, ...pantalla, ...o });

/** Dónde cae un punto en la pantalla: (−1…1, −1…1) y si está delante. */
function proyecta(c: ReturnType<typeof encuadreAgua>, p: { x: number; y: number; z: number }) {
  const f = norm({ x: c.mira.x - c.pos.x, y: c.mira.y - c.pos.y, z: c.mira.z - c.pos.z });
  const r = norm({ x: -f.z, y: 0, z: f.x });
  const u = { x: r.y * f.z - r.z * f.y, y: r.z * f.x - r.x * f.z, z: r.x * f.y - r.y * f.x };
  const v = { x: p.x - c.pos.x, y: p.y - c.pos.y, z: p.z - c.pos.z };
  const z = dot(v, f);
  return { x: dot(v, r) / (z * tanH), y: dot(v, u) / (z * tanV), z };
}
const dot = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => a.x * b.x + a.y * b.y + a.z * b.z;
const norm = (a: { x: number; y: number; z: number }) => {
  const n = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / n, y: a.y / n, z: a.z / n };
};

describe("el duelo en el agua (T34: «Domenica debe verse en los duelos en el agua»)", () => {
  it("ellos nadan como ella: el lomo apenas fuera del agua, el cuerpo dentro", () => {
    const y = enElAgua(top, 3);
    expect(y + 3 - top).toBeCloseTo(ALTO_FUERA * 3, 5);
    expect(ALTO_FUERA).toBeLessThanOrEqual(0.2);
    expect(y).toBeLessThan(top);
  });

  it("la cámara va bajo la superficie y sobre el fondo, aunque el mando la suba o la baje", () => {
    for (const pitch of [-1.2, -0.4, 0, 0.6]) {
      const c = con(ballena, { pitch });
      expect(c.pos.y).toBeLessThan(top - 0.2);
      expect(c.pos.y).toBeGreaterThan(agua.bottom);
    }
    const bajo = con(ballena, { agua: { top, bottom: top - 2.2 }, pitch: 0.6 });
    expect(bajo.pos.y).toBeGreaterThan(top - 2.2);
  });

  it("ella se ve grande (al menos el 15 % del alto de la pantalla) aunque la ballena mida 15 m", () => {
    expect(con(ballena).ella).toBeGreaterThanOrEqual(0.15);
    expect(con(orcas).ella).toBeGreaterThanOrEqual(0.15);
  });

  it("ella sale entera entre el panel de arriba y el aviso del ataque (al 42 % del alto), a contraluz de la superficie", () => {
    for (const ellos of [ballena, orcas]) {
      const c = con(ellos);
      const pies = proyecta(c, ella);
      const cabeza = proyecta(c, { x: ella.x, y: ella.y + 1.47, z: ella.z });
      expect(pies.z).toBeGreaterThan(0);
      expect(Math.abs(pies.x)).toBeLessThan(0.8);
      // En la pantalla, de −1 (abajo) a 1 (arriba): el aviso llega hasta 1 − 2 × 0,42 = 0,16; el panel, desde ~0,53.
      expect(pies.y).toBeGreaterThan(0.16);
      expect(cabeza.y).toBeLessThan(0.53);
      // La cámara, por debajo de su pecho: detrás de ella, la superficie clara.
      expect(c.pos.y).toBeLessThan(ella.y + 0.6 * 1.47 - 0.5);
    }
  });

  it("girando la cámara alrededor, nunca se mete dentro de ninguno (las aletas de una ballena abren 10 m)", () => {
    for (const ellos of [ballena, orcas])
      for (let k = 0; k < 24; k++) {
        const c = con(ellos, { yaw: (k * Math.PI) / 12 });
        for (const e of ellos) expect(Math.hypot(c.pos.x - e.at.x, c.pos.z - e.at.z)).toBeGreaterThanOrEqual(e.largo / 2);
      }
  });

  it("desde detrás de su hombro, ellos delante de ella; la ballena entera a lo ancho", () => {
    const c = con(ballena);
    expect(Math.hypot(c.pos.x, c.pos.z)).toBeGreaterThan(1);
    expect(c.pos.z).toBeLessThan(0);
    const cabeza = proyecta(c, { x: 0, y: ballena[0]!.at.y + 1.5, z: 8.9 });
    expect(cabeza.z).toBeGreaterThan(0);
    expect(Math.abs(cabeza.x)).toBeLessThan(1);
  });

  it("gire como gire el mando la cámara, ella sigue en la pantalla", () => {
    for (const ellos of [ballena, orcas])
      for (const pitch of [-1.2, 0, 0.6])
        for (let k = 0; k < 24; k++) {
          const c = con(ellos, { yaw: (k * Math.PI) / 12, pitch });
          const p = proyecta(c, { x: ella.x, y: ella.y + 0.6 * 1.47, z: ella.z });
          expect(p.z).toBeGreaterThan(0);
          expect(Math.abs(p.x)).toBeLessThan(0.6);
          expect(Math.abs(p.y)).toBeLessThan(0.9);
        }
  });

  it("de una manada, la del centro y las de al lado se ven; la que no quepa, girando la cámara", () => {
    const c = con(orcas);
    const vistas = orcas.filter((o) => {
      const p = proyecta(c, { x: o.at.x, y: o.at.y + 0.9, z: o.at.z });
      return p.z > 0 && Math.abs(p.x) <= 1;
    });
    expect(vistas.length).toBeGreaterThanOrEqual(3);
  });

  it("una criatura pequeña y cerca: la cámara no se le echa encima", () => {
    const morsa = [{ at: { x: 0, y: enElAgua(top, 1.2), z: 3 }, largo: 3, alto: 1.2 }];
    const c = con(morsa);
    expect(Math.hypot(c.pos.x - ella.x, c.pos.z - ella.z)).toBeGreaterThanOrEqual(2.5);
    // …ni ella crece tanto que el panel de arriba le tape la cabeza.
    expect(proyecta(c, { x: ella.x, y: ella.y + 1.47, z: ella.z }).y).toBeLessThan(0.6);
    expect(proyecta(c, ella).y).toBeGreaterThan(0.1);
    expect(c.ella).toBeGreaterThanOrEqual(0.16);
  });
});
