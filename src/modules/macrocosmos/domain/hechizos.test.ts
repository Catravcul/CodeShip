import { describe, expect, it } from "vitest";
import { HECHIZOS } from "../data/hechizos";
import { abriga, sienteDe, type Hechizado } from "./hechizos";

describe("lo que un hechizo deja en los suyos", () => {
  it("de dos abrigos se queda el que más protege mientras dura", () => {
    const u: Hechizado = {};
    abriga(u, { abriga: { s: 8, siente: 0.35 } }, 0);
    abriga(u, { abriga: { s: 5, siente: 0.8 } }, 1);
    expect(sienteDe(u, 7)).toBe(0.35);
    abriga(u, { abriga: { s: 5, siente: 0.8 } }, 9);
    expect(sienteDe(u, 10)).toBe(0.8);
    abriga(u, { abriga: { s: 2, siente: 0.5 } }, 10);
    expect(sienteDe(u, 11)).toBe(0.5);
  });
  it("uno que se queda y calla, calla sin huecos entre una vez y la siguiente", () => {
    for (const h of HECHIZOS) if (h.duraS && h.efecto.calla) expect(h.efecto.calla, h.id).toBeGreaterThan(h.cadaS!);
  });
});
