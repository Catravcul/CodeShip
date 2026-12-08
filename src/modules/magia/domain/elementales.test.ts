import { describe, expect, it } from "vitest";
import { ELEMENTALES, ELEMENTOS, ElementalVivo, adelante, destino, ensenar, seguro, type Lanzador, type Mar } from "./elementales";
import { Grimorio } from "./grimorio";
import { HECHIZOS } from "../data/hechizos";

/** Mar a la altura 0 al sur de z = 100; al norte, la montaña (tierra a 300 m). */
const MAR: Mar = { agua: (_x, z) => (z > 100 ? 0 : undefined), suelo: (_x, z) => (z > 100 ? -40 : 300) };
/** Adelante es (−sin rumbo, −cos rumbo): rumbo π mira a +z (mar adentro). */
const L = (y: number, z = 150, rumbo = Math.PI): Lanzador => ({ id: "domenica", desde: { x: 0, y, z }, rumbo });

describe("los elementales (T31; D7: en el aire, sobre el mar)", () => {
  it("son cuatro, cada uno con su hechizo en el grimorio", () => {
    expect(ELEMENTOS).toEqual(["fuego", "agua", "aire", "tierra"]);
    for (const e of ELEMENTOS) {
      const h = HECHIZOS.find((x) => x.id === ELEMENTALES[e].hechizo);
      expect(h?.mundo, e).toEqual({ tipo: "elemental", elemento: e });
      expect(h?.duelo, e).toBeDefined();
    }
  });

  it("adelante y destino: hacia donde mira, a su alcance", () => {
    const d = adelante(L(20));
    expect(d.z).toBeCloseTo(1);
    expect(destino(L(20), "fuego").z).toBeCloseTo(150 + ELEMENTALES.fuego.alcanceM);
  });

  it("se lanza en el aire sobre el mar; no sobre tierra, ni pegado al agua, ni hacia la montaña", () => {
    for (const e of ELEMENTOS) expect(seguro(L(20), e, MAR), e).toEqual({ ok: true });
    expect(seguro(L(20, 50), "fuego", MAR)).toEqual({ ok: false, por: "no-sobre-el-mar" });
    expect(seguro(L(1.5), "agua", MAR)).toEqual({ ok: false, por: "muy-bajo" });
    // Desde el mar hacia la montaña (rumbo 0 mira a −z): su camino entra en tierra.
    expect(seguro(L(20, 120, 0), "fuego", MAR).ok).toBe(false);
    // Un islote bajo el camino: demasiado cerca.
    const islote: Mar = { agua: MAR.agua, suelo: (x, z) => (z > 160 && z < 170 ? 15 : MAR.suelo(x, z)) };
    expect(seguro(L(20), "fuego", islote)).toEqual({ ok: false, por: "cerca-de-tierra" });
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

  it("la roca de tierra cae al abrirse hasta el agua, no más", () => {
    const v = new ElementalVivo(L(20), "tierra", 0);
    for (let i = 0; i < 400; i++) v.tick(0.02);
    expect(v.caida).toBeCloseTo(20, 5);
    const f = new ElementalVivo(L(20), "fuego", 0);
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
