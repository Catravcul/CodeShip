import { describe, expect, it } from "vitest";
import { HECHIZOS, HECHIZOS_INSECTOS, HECHIZOS_PODEROSOS_S1, TALLA, hechizoQueEnsena } from "./hechizos";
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
