import { describe, expect, it } from "vitest";
import { CLASE, INTEGRANTES, claseSegura, claseSobreElMar, enHoraDeClase, lanzaEntre, lanzadorEnClase, profesoresDelDia, sitioEnClase } from "./clase-elementales";
import { ELEMENTOS, adelante, sobreElMar, type Mar } from "@modules/magia/domain/elementales";
import { ENCARGADOS } from "../data/encargados";
import { TRAINERS } from "../data/trainers";

/** Un mar de prueba: tierra (100 m) donde x < 0; agua a 0 m (fondo a −30) donde x ≥ 0. */
const MAR: Mar = { agua: (x) => (x < 0 ? undefined : 0), suelo: (x) => (x < 0 ? 100 : -30) };

describe("la clase de elementales sobre el mar (D7, D1)", () => {
  it("los integrantes son los 17 insectos y las 16 personas, uno y otro: todos enseñan", () => {
    expect(INTEGRANTES.length).toBe(ENCARGADOS.length + TRAINERS.length);
    expect(INTEGRANTES.slice(0, 4).map((q) => q.tipo)).toEqual(["insecto", "humano", "insecto", "humano"]);
  });

  it("cada día enseñan cuatro, uno por elemento (fuego, agua, aire y tierra), por turnos; también las personas", () => {
    const d0 = profesoresDelDia(0);
    expect(d0.map((p) => p.elemento)).toEqual([...ELEMENTOS]);
    expect(d0.map((p) => p.slot)).toEqual([0, 1, 2, 3]);
    expect(d0.filter((p) => p.quien.tipo === "humano").length).toBe(2);
    expect(profesoresDelDia(1)[0]!.quien).toBe(INTEGRANTES[4]);
    // En unos días han enseñado todos.
    const todos = new Set<string>();
    for (let d = 0; d < INTEGRANTES.length; d++) for (const p of profesoresDelDia(d)) todos.add(p.quien.id);
    expect(todos.size).toBe(INTEGRANTES.length);
  });

  it("es de 16 a 18", () => {
    expect(enHoraDeClase(15.99)).toBe(false);
    expect(enHoraDeClase(16)).toBe(true);
    expect(enHoraDeClase(17.9)).toBe(true);
    expect(enHoraDeClase(18)).toBe(false);
    expect(enHoraDeClase(40)).toBe(true);
  });

  it("el corro: cada uno a su radio del centro, mirando hacia fuera, y su elemental sale mar adentro", () => {
    const c = { x: 500, y: 50, z: 0 };
    for (let s = 0; s < 4; s++) {
      const { at, yaw } = sitioEnClase(c, s);
      expect(Math.hypot(at.x - c.x, at.z - c.z)).toBeCloseTo(CLASE.radioM, 6);
      // Hacia fuera.
      expect(Math.sin(yaw) * (at.x - c.x) + Math.cos(yaw) * (at.z - c.z)).toBeGreaterThan(0);
      const l = lanzadorEnClase("x", c, s);
      const f = adelante(l);
      expect(f.x * (at.x - c.x) + f.z * (at.z - c.z)).toBeGreaterThan(0);
    }
  });

  it("lanzan por turnos: cada uno una vez cada periodo, y nunca dos a la vez", () => {
    const P = CLASE.periodoS;
    for (let s = 0; s < 4; s++) {
      let n = 0;
      for (let e = 0; e < P * 10; e += 0.1) if (lanzaEntre(s, e, e + 0.1)) n++;
      expect(n, `slot ${s}`).toBe(10);
    }
    for (let e = 0; e < P * 4; e += 0.05) expect([0, 1, 2, 3].filter((s) => lanzaEntre(s, e, e + 0.05)).length).toBeLessThanOrEqual(1);
    expect(lanzaEntre(0, 5, 5)).toBe(false);
  });

  it("se hace sobre el mar, donde cada uno lanza cada elemento sin tocar la tierra; desde tierra adentro se busca mar afuera", () => {
    const c = claseSobreElMar({ x: -200, z: 0 }, MAR)!;
    expect(c).toBeDefined();
    expect(c.y).toBe(CLASE.alturaM);
    expect(claseSegura(c, MAR)).toBe(true);
    for (let s = 0; s < 4; s++) for (const e of ELEMENTOS) expect(sobreElMar(lanzadorEnClase("x", c, s), e, MAR).ok).toBe(true);
    // Demasiado cerca de la orilla no vale (el que mira a tierra la alcanzaría).
    expect(claseSegura({ x: 30, y: 50, z: 0 }, MAR)).toBe(false);
    // Sin mar, no hay clase.
    expect(claseSobreElMar({ x: 0, z: 0 }, { agua: () => undefined, suelo: () => 0 }, { lejosM: 400 })).toBeUndefined();
  });
});
