import { describe, expect, it } from "vitest";
import { ESTACIONES_SABANA } from "../data/sab-map";
import { habitatDe, sitioDe } from "./habitats";
import { KOPJES, altura, hidro } from "./relieve";
import { CUEVA, MADRIGUERA, altoMadriguera, celdasDe, cuevaLeoparda, madrigueras, perfilMadriguera } from "./refugios";
import { radioBloque } from "./rocas";
import { despejado } from "./sueltos";

const H = hidro();
const seco = (x: number, z: number): boolean => ESTACIONES_SABANA.every((e) => H.agua(x, z, altura(x, z), e) === undefined);
/** Dry all round, in both seasons. */
const libre = (x: number, z: number, r: number): boolean => {
  if (!seco(x, z)) return false;
  for (let k = 0; k < 8; k++) if (!seco(x + Math.cos((k * Math.PI) / 4) * r, z + Math.sin((k * Math.PI) / 4) * r)) return false;
  return true;
};
const M = madrigueras(libre);
const C = cuevaLeoparda(altura);
const de = (especie: string) => M.filter((m) => m.especie === especie);

describe("los refugios de la fauna de la sabana nueva", () => {
  it("los licaones tienen la madriguera de sus cachorros en medio de su hogar (lámina FAU-021)", () => {
    const h = habitatDe("licaon")!;
    expect(de("licaon")).toHaveLength(1);
    const m = de("licaon")[0]!;
    expect(m.codigo).toBe("FAU-021");
    expect(Math.hypot(m.x - h.x, m.z - h.z)).toBeLessThan(6);
  });

  it("los facóqueros tienen tres madrigueras a una carrera, fuera de donde pace la piara, y su boca mira hacia ella (lámina FAU-020)", () => {
    const h = habitatDe("facoquero")!;
    expect(de("facoquero")).toHaveLength(MADRIGUERA.deLaPiara);
    for (const m of de("facoquero")) {
      const d = Math.hypot(m.x - h.x, m.z - h.z);
      expect(d).toBeGreaterThan(14);
      expect(d).toBeLessThan(26);
      // Its mouth opens towards the middle of the home.
      expect(Math.cos(m.giro) * (h.x - m.x) + Math.sin(m.giro) * (h.z - m.z)).toBeGreaterThan(0.9 * d);
    }
  });

  it("toda madriguera está en seco, entera, y donde no se sienta nadie de su familia", () => {
    expect(M.length).toBe(1 + MADRIGUERA.deLaPiara);
    for (const m of M) {
      expect(libre(m.x, m.z, m.radio), `${m.codigo}`).toBe(true);
      const h = habitatDe(m.especie)!;
      h.miembros.forEach((_, i) => {
        const s = sitioDe(h, i);
        expect(Math.hypot(s.x - m.x, s.z - m.z), `${m.codigo} miembro ${i}`).toBeGreaterThan(m.radio + 1);
      });
    }
  });

  it("cada madriguera y la cueva tienen sus propios cuadros de la rejilla de lo suelto (el suelo y la hierba leen una cosa por cuadro)", () => {
    const c = C;
    const todos = [...M.map((m) => celdasDe(m.x, m.z, m.radio)), celdasDe(c.x, c.z, c.radio)];
    const vistas = new Set<number>();
    for (const l of todos)
      for (const k of l) {
        expect(vistas.has(k)).toBe(false);
        vistas.add(k);
      }
  });

  it("la cueva de la leoparda está al pie del kopje del este, con la boca hacia donde descansa la familia (lámina FAU-012)", () => {
    const c = C;
    const h = habitatDe("leopardo-africano")!;
    const k = KOPJES.find((q) => q.id === "kopje-este")!;
    expect(c.codigo).toBe("FAU-012");
    expect(Math.abs(Math.hypot(c.x - k.x, c.z - k.z) - k.r)).toBeLessThan(6);
    const d = Math.hypot(h.x - c.x, h.z - c.z);
    expect(d).toBeLessThan(25);
    expect(Math.cos(c.giro) * (h.x - c.x) + Math.sin(c.giro) * (h.z - c.z)).toBeGreaterThan(0.95 * d);
  });

  it("la cueva es de roca: dos pilares, una losa encima que cubre su boca y un bloque que la cierra por detrás", () => {
    const c = C;
    expect(c.bloques).toHaveLength(4);
    const [izq, der, techo, fondo] = c.bloques;
    // Along the mouth's line (to her right as she looks out) and outwards.
    const lado = (b: { x: number; z: number }) => -Math.sin(c.giro) * (b.x - c.x) + Math.cos(c.giro) * (b.z - c.z);
    const fuera = (b: { x: number; z: number }) => Math.cos(c.giro) * (b.x - c.x) + Math.sin(c.giro) * (b.z - c.z);
    // The mouth between the pillars is as wide as it says.
    const hueco = Math.abs(lado(der!) - lado(izq!)) - izq!.s * izq!.ex - der!.s * der!.ex;
    expect(hueco).toBeGreaterThan(CUEVA.ancho - 0.5);
    expect(hueco).toBeLessThan(CUEVA.ancho + 1);
    // On the real relief (the hill's foot slopes): each block's middle, from its own ground.
    const medioDe = (b: { x: number; z: number; s: number; sobre: number }) => altura(b.x, b.z) + b.s * b.sobre;
    const piso = altura(c.x, c.z);
    // The slab's underside, at the mouth's height over the floor; the pillars reach it (no gap of sky between) and
    // their feet are in the ground (none hangs over the slope).
    const bajo = medioDe(techo!) - techo!.s * techo!.ey * 0.82;
    expect(Math.abs(bajo - piso - CUEVA.alto)).toBeLessThan(0.4);
    for (const p of [izq!, der!]) {
      expect(medioDe(p) + p.s * p.ey * 0.78 * 0.82).toBeGreaterThan(bajo);
      expect(medioDe(p) - p.s * p.ey * 0.78 * 0.82).toBeLessThan(altura(p.x, p.z));
    }
    expect(medioDe(fondo!) - fondo!.s * fondo!.ey * 0.78 * 0.82).toBeLessThan(altura(fondo!.x, fondo!.z));
    // The slab spans both pillars, and the block behind is behind.
    expect(techo!.s * techo!.ex).toBeGreaterThan(Math.abs(lado(izq!)));
    expect(fuera(fondo!)).toBeLessThan(-2);
    for (const b of c.bloques) expect(b.de).toBe("kopje");
  });

  it("nadie de la familia de la leoparda se sienta dentro de la roca de su cueva", () => {
    const c = C;
    const h = habitatDe("leopardo-africano")!;
    h.miembros.forEach((_, i) => {
      const s = sitioDe(h, i);
      for (const b of c.bloques) expect(Math.hypot(s.x - b.x, s.z - b.z), `miembro ${i}`).toBeGreaterThan(radioBloque(b) + 1);
    });
  });

  it("ningún termitero ni tronco caído puede caer en un refugio ni en la tierra desnuda de su pie (lo suelto se aparta de los hogares)", () => {
    for (const r of [...M, C]) expect(despejado(r.x, r.z, -1.5 * r.radio), r.codigo).toBe(true);
  });

  it("el montón de una madriguera se pisa: sube de su borde a su cima y de costado es un escalón, como un termitero", () => {
    const m = M[0]!;
    const s = (x: number, z: number) => altura(x, z);
    expect(perfilMadriguera(0)).toBeGreaterThan(0.85);
    expect(perfilMadriguera(1)).toBe(0);
    expect(altoMadriguera(M, s, m.x, m.z)! - altura(m.x, m.z)).toBeCloseTo(m.alto * perfilMadriguera(0), 5);
    // Two hand-widths inside its rim it is already too tall to step over (sabana.ts: 0.45 m).
    expect(altoMadriguera(M, s, m.x + m.radio * 0.85, m.z)! - altura(m.x, m.z)).toBeGreaterThan(0.45);
    expect(altoMadriguera(M, s, m.x + m.radio + 0.1, m.z)).toBeUndefined();
  });

  it("cada dato dice de dónde sale y qué es nuestro", () => {
    for (const d of [MADRIGUERA, CUEVA]) {
      expect(d.fuente).toMatch(/https:\/\//);
      expect(d.nuestro.length).toBeGreaterThan(20);
    }
  });
});
