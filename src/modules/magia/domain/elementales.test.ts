import { describe, expect, it } from "vitest";
import { ELEMENTALES, ELEMENTOS, ElementalVivo, adelante, destino, ensenar, sobreElMar, trayecto, type Lanzador, type Mar } from "./elementales";
import { Grimorio } from "./grimorio";
import { HECHIZOS } from "../data/hechizos";

/** Mar a la altura 0 al sur de z = 100; al norte, la montaña (tierra a 300 m). */
const MAR: Mar = { agua: (_x, z) => (z > 100 ? 0 : undefined), suelo: (_x, z) => (z > 100 ? -40 : 300) };
/** Adelante es (−sin rumbo, −cos rumbo): rumbo π mira a +z (mar adentro). */
const L = (y: number, z = 150, rumbo = Math.PI): Lanzador => ({ id: "domenica", desde: { x: 0, y, z }, rumbo });

describe("los elementales (T31; D38: se lanzan en cualquier sitio; D7: los maestros los enseñan sobre el mar)", () => {
  it("son cuatro, cada uno con su hechizo en el grimorio (T56: una opción del «Elemental»)", () => {
    expect(ELEMENTOS).toEqual(["fuego", "agua", "aire", "tierra"]);
    const g = new Grimorio(HECHIZOS);
    for (const e of ELEMENTOS) {
      expect(ELEMENTALES[e].hechizo).toBe(`elemental:${e}`);
      const h = g.def(ELEMENTALES[e].hechizo);
      expect(h?.mundo, e).toEqual({ tipo: "elemental", elemento: e });
      expect(h?.duelo, e).toBeDefined();
    }
  });

  it("adelante y destino: hacia donde mira, a su alcance", () => {
    const d = adelante(L(20));
    expect(d.z).toBeCloseTo(1);
    expect(destino(L(20), "fuego").z).toBeCloseTo(150 + ELEMENTALES.fuego.alcanceM);
  });

  it("los maestros los enseñan en el aire sobre el mar (su costumbre, D7): no sobre tierra, ni pegado al agua, ni hacia la montaña", () => {
    for (const e of ELEMENTOS) expect(sobreElMar(L(20), e, MAR), e).toEqual({ ok: true });
    expect(sobreElMar(L(20, 50), "fuego", MAR)).toEqual({ ok: false, por: "no-sobre-el-mar" });
    expect(sobreElMar(L(1.5), "agua", MAR)).toEqual({ ok: false, por: "muy-bajo" });
    // Desde el mar hacia la montaña (rumbo 0 mira a −z): su camino entra en tierra.
    expect(sobreElMar(L(20, 120, 0), "fuego", MAR).ok).toBe(false);
    // Un islote bajo el camino: demasiado cerca.
    const islote: Mar = { agua: MAR.agua, suelo: (x, z) => (z > 160 && z < 170 ? 15 : MAR.suelo(x, z)) };
    expect(sobreElMar(L(20), "fuego", islote)).toEqual({ ok: false, por: "cerca-de-tierra" });
  });

  it("D38: en cualquier sitio; sin nada delante vuela hasta su alcance y se abre allí", () => {
    // De pie en tierra (la montaña a 300 m: ella encima, a 302), mirando al norte por encima de la ladera.
    const llano: Mar = { agua: () => undefined, suelo: () => 0 };
    const t = trayecto(L(1.5, 0, 0), "fuego", llano);
    expect(t.choca).toBe(false);
    expect(t.hasta.z).toBeCloseTo(-ELEMENTALES.fuego.alcanceM);
    expect(t.bajo).toBe(0);
  });

  it("D38: contra una pared o el suelo se abre donde la toca, sin atravesarla", () => {
    // Una pared de 10 m en z ∈ [−12, −10] delante de ella (rumbo 0 mira a −z).
    const pared: Mar = { agua: () => undefined, suelo: (_x, z, y) => (z <= -10 && z >= -12 && (y === undefined || y >= -1) ? 10 : 0) };
    for (const e of ELEMENTOS) {
      const t = trayecto(L(1.5, 0, 0), e, pared);
      expect(t.choca, e).toBe(true);
      expect(t.hasta.z, e).toBeGreaterThan(-10);
      expect(t.hasta.z, e).toBeLessThan(-10 + ELEMENTALES[e].radioM + 1);
    }
    // Mirando abajo, al suelo: se abre sobre él, sin enterrarse (su centro a su radio o más del suelo).
    for (const e of ELEMENTOS) {
      const t = trayecto({ ...L(1.5, 0, 0), inclinacion: -0.5 }, e, pared);
      expect(t.choca, e).toBe(true);
      expect(t.hasta.y, e).toBeGreaterThanOrEqual(ELEMENTALES[e].radioM - 1e-9);
    }
  });

  it("D38: la roca y la lluvia caen al suelo (no lo atraviesan) o al agua", () => {
    const llano: Mar = { agua: () => undefined, suelo: () => 0 };
    const roca = new ElementalVivo(L(20, 0, 0), "tierra", llano);
    for (let i = 0; i < 400; i++) roca.tick(0.02);
    expect(roca.caida).toBeCloseTo(20 - ELEMENTALES.tierra.restoM, 5);
    expect(roca.hasta.y - roca.caida - ELEMENTALES.tierra.restoM).toBeGreaterThanOrEqual(-1e-9);
    // Abierta a ras de suelo, la roca queda apoyada encima, no medio enterrada.
    const baja = new ElementalVivo({ ...L(1.5, 0, 0), inclinacion: -0.3 }, "tierra", llano);
    for (let i = 0; i < 400; i++) baja.tick(0.02);
    expect(baja.hasta.y - baja.caida - ELEMENTALES.tierra.restoM).toBeCloseTo(0, 5);
    const lluvia = new ElementalVivo(L(20, 0, 0), "agua", llano);
    for (let i = 0; i < 400; i++) lluvia.tick(0.02);
    expect(lluvia.caida).toBeCloseTo(20, 5);
  });

  it("nace en las manos, vuela a su destino, se abre y se acaba", () => {
    const v = new ElementalVivo(L(20), "fuego");
    expect(v.fase).toBe("nace");
    expect(v.pos).toEqual({ x: 0, y: 20, z: 150 });
    v.tick(ELEMENTALES.fuego.naceS + v.vueloS / 2);
    expect(v.fase).toBe("vuela");
    expect(v.pos.z).toBeCloseTo(150 + ELEMENTALES.fuego.alcanceM / 2);
    v.tick(v.vueloS / 2 + 0.3);
    expect(v.fase).toBe("abierto");
    expect(v.radio).toBeGreaterThan(ELEMENTALES.fuego.radioM);
    v.tick(ELEMENTALES.fuego.abiertoS);
    expect(v.acabado).toBe(true);
  });

  it("la roca de tierra cae al abrirse hasta el agua (flota su radio sobre ella), no más; el fuego no cae", () => {
    const v = new ElementalVivo(L(20), "tierra", MAR);
    for (let i = 0; i < 400; i++) v.tick(0.02);
    expect(v.caida).toBeCloseTo(20 - ELEMENTALES.tierra.restoM, 5);
    const f = new ElementalVivo(L(20), "fuego", MAR);
    for (let i = 0; i < 400; i++) f.tick(0.02);
    expect(f.caida).toBe(0);
  });

  it("enseñar (D1): cualquiera que lo sabe lo enseña; quien no lo sabe, no", () => {
    const maestro = new Grimorio(HECHIZOS, { conocidos: ["fuego", "agua"] });
    const alumna = new Grimorio(HECHIZOS);
    expect(ensenar(maestro, alumna, "fuego")).toBe("aprendido");
    expect(ensenar(maestro, alumna, "fuego")).toBe("ya-lo-sabe");
    expect(ensenar(maestro, alumna, "tierra")).toBe("no-lo-sabe");
    expect(ensenar(alumna, new Grimorio(HECHIZOS), "fuego")).toBe("aprendido");
  });
});

describe("bajo el agua (la nave llena de agua del 2; Berón 2026-12-11: «todas han ido hacia arriba»)", () => {
  // El agua sube a 50 m; ella está a 10 m, dentro; el suelo, a 0.
  const dentro: Mar = { agua: () => 50, suelo: () => 0 };
  it("va hacia su frente, no sube a la superficie, y lo que cae cae al suelo", () => {
    for (const e of ["fuego", "tierra"] as const) {
      const t = trayecto({ ...L(10, 0, 0), inclinacion: 0 }, e, dentro);
      expect(t.hasta.y, e).toBeCloseTo(10, 5);
      expect(Math.hypot(t.hasta.x, t.hasta.z), e).toBeGreaterThan(5);
      expect(t.bajo, e).toBe(0);
    }
  });
});
