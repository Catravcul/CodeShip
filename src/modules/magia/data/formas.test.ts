import { describe, expect, it } from "vitest";
import { FORMAS } from "./formas";
import { morfologia } from "@modules/fauna/data/morfologia";

describe("T54: las formas del cambio de forma", () => {
  it("la humana y los 17 insectos de la nave, cada uno en la librería de morfología, con nombres que caben en un botón", () => {
    expect(FORMAS[0]).toMatchObject({ id: "humana", clase: "humana" });
    expect(FORMAS.length).toBe(18);
    for (const f of FORMAS.slice(1)) {
      expect(morfologia(f.id)?.plan, f.id).toBe("insecto");
      expect(f.clase).toBe("insecto");
    }
    for (const f of FORMAS) expect(f.nombre.length, f.nombre).toBeLessThanOrEqual(9);
    expect(new Set(FORMAS.map((f) => f.id)).size).toBe(FORMAS.length);
  });
});
