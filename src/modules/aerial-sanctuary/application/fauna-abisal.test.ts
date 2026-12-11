import { describe, expect, it } from "vitest";
import { FAUNA_ABISAL_S2, faunaAbisalEn, escalaAbisal } from "./fauna-abisal";
import { morfologia } from "@modules/fauna/data/morfologia";

const ESFERA = { c: { x: 1000, y: 300, z: -500 }, r: 600, minY: -300 };

describe("la fauna abisal del santuario 2 (T64, D68)", () => {
  it("tres especies reales de la librería, con su número y su escala gigante", () => {
    expect(FAUNA_ABISAL_S2.map((f) => f.especie).sort()).toEqual(["calamar-vampiro", "isopodo-gigante", "rape-abisal"]);
    for (const f of FAUNA_ABISAL_S2) {
      expect(morfologia(f.especie), f.especie).toBeDefined();
      expect(f.n).toBeGreaterThan(0);
      // Gigantes como los maestros, sin pasar de la mantis (30 m de cuerpo, sin brazos ni antenas).
      expect(escalaAbisal(f.especie) * morfologia(f.especie)!.largo.valor).toBeLessThanOrEqual(40);
    }
  });

  it("siempre dentro del agua de la esfera; los isópodos, en el fondo, andando; los demás nadan o flotan", () => {
    for (const t of [0, 13, 250, 3600, 86000]) {
      const xs = faunaAbisalEn(t, ESFERA);
      expect(xs.length).toBe(FAUNA_ABISAL_S2.reduce((a, f) => a + f.n, 0));
      for (const q of xs) {
        const d = Math.hypot(q.x - ESFERA.c.x, q.y - ESFERA.c.y, q.z - ESFERA.c.z);
        expect(d, `${q.id} t=${t}`).toBeLessThan(ESFERA.r);
        if (q.especie === "isopodo-gigante") {
          expect(q.gesto).toBe("andar");
          expect(d, q.id).toBeGreaterThan(ESFERA.r * 0.9);
          expect(q.y).toBeLessThan(ESFERA.c.y);
        } else expect(["nadar", "calma"]).toContain(q.gesto);
      }
    }
  });

  it("se mueven: dos instantes, dos sitios", () => {
    const a = faunaAbisalEn(10, ESFERA);
    const b = faunaAbisalEn(40, ESFERA);
    for (let i = 0; i < a.length; i++) expect(Math.hypot(a[i]!.x - b[i]!.x, a[i]!.z - b[i]!.z), a[i]!.id).toBeGreaterThan(0.5);
  });
});
