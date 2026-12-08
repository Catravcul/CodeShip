import { describe, expect, it } from "vitest";
import { HECHIZOS, HECHIZOS_ELEMENTALES, HECHIZOS_INSECTOS, HECHIZOS_PODEROSOS_S1, TALLA, hechizoQueEnsena } from "./hechizos";
import { TALLA_HUMANA } from "../domain/talla";

describe("el catálogo de hechizos", () => {
  it("cada hechizo con id único, nombre, efecto, coste de la reserva, enfriamiento, animación e inspiración, y es ficción", () => {
    expect(new Set(HECHIZOS.map((h) => h.id)).size).toBe(HECHIZOS.length);
    for (const h of HECHIZOS) {
      expect(h.nombre.length, h.id).toBeGreaterThan(2);
      expect(h.efecto.length, h.id).toBeGreaterThan(10);
      expect(h.coste, h.id).toBeGreaterThan(0);
      expect(h.coste, h.id).toBeLessThanOrEqual(1);
      expect(h.enfriamientoS, h.id).toBeGreaterThan(0);
      expect(h.duracionS, h.id).toBeGreaterThan(0);
      expect(h.realidad).toBe("ficcion");
      expect(h.inspiracion).toMatch(/Cold Sanctuary/);
    }
  });
  it("la talla va primero y los 17 insectos enseñan uno cada uno", () => {
    expect(HECHIZOS[0]).toBe(TALLA);
    expect(HECHIZOS_INSECTOS).toHaveLength(17);
    expect(new Set(HECHIZOS_INSECTOS.map((h) => h.ensena)).size).toBe(17);
    expect(hechizoQueEnsena("avispon")?.nombre).toBe("Centinela");
    expect(hechizoQueEnsena("nadie")).toBeUndefined();
    expect(TALLA_HUMANA.value).toBe(1.85);
  });

  it("cada poderoso del santuario 1 enseña uno al quedar vinculado (T22)", async () => {
    const { PODEROSOS } = await import("@modules/sanctuary-one/data/poderosos");
    expect(HECHIZOS_PODEROSOS_S1).toHaveLength(PODEROSOS.length);
    for (const p of PODEROSOS) expect(hechizoQueEnsena(p.id)?.santuario, p.id).toBe(1);
    expect(hechizoQueEnsena("orcas")?.nombre).toBe("Eco de orca");
  });
});

describe("lo que hace cada hechizo (T31, D10: «los hechizos deben tener efecto»)", () => {
  it("todos tienen un efecto en el mundo y uno en el duelo", () => {
    for (const h of HECHIZOS) {
      expect(h.mundo, h.id).toBeDefined();
      expect(h.duelo, h.id).toBeDefined();
    }
  });
  it("los que duran, duran de 10 s a 1 min; los multiplicadores de su cuerpo, moderados", () => {
    for (const h of HECHIZOS) {
      const m = h.mundo!;
      if (m.tipo === "revelar" || m.tipo === "rumbo" || m.tipo === "cuerpo") {
        expect(m.segundos, h.id).toBeGreaterThanOrEqual(10);
        expect(m.segundos, h.id).toBeLessThanOrEqual(60);
      }
      if (m.tipo === "cuerpo") for (const k of [m.paso ?? 1, m.nado ?? 1]) expect(k, h.id).toBeLessThanOrEqual(2);
    }
  });
  it("los elementales: cuatro, sin un maestro fijo (D1: los enseña cualquiera que los sepa)", () => {
    expect(HECHIZOS_ELEMENTALES.map((h) => h.id)).toEqual(["fuego", "agua", "aire", "tierra"]);
    for (const h of HECHIZOS_ELEMENTALES) expect(h.ensena).toBeUndefined();
  });
});
