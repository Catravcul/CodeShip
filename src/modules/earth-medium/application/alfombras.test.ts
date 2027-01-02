import { describe, expect, it } from "vitest";
import { rutaAlfombra } from "@modules/nubes-abierto/domain/alfombras";
import { NODOS_TIERRA } from "../data/earth-medium";
import { ALTO_TIERRA } from "../domain/plantado";
import { altura, alturaIsla } from "../domain/terreno";
import { SUBE_TIERRA, paradasTierra } from "./alfombras";

describe("las alfombras de earth medio", () => {
  const ps = paradasTierra(altura);
  it("una parada en cada isla y otra en la llanura", () => {
    expect(ps.map((p) => p.id)).toEqual(["llegada", ...NODOS_TIERRA.map((n) => n.id)]);
  });
  it("entre dos cualesquiera, por encima de los árboles y de las otras islas", () => {
    for (const a of ps)
      for (const b of ps) {
        if (a === b) continue;
        for (const q of rutaAlfombra(a, b, SUBE_TIERRA)) {
          const lejos = Math.min(Math.hypot(q.x - a.x, q.z - a.z), Math.hypot(q.x - b.x, q.z - b.z));
          if (lejos < 110) continue;
          const par = `${a.id}-${b.id}`;
          expect(q.y, par).toBeGreaterThan(altura(q.x, q.z) + ALTO_TIERRA.conifera * 1.05);
          for (const n of NODOS_TIERRA) if (n.id !== a.id && n.id !== b.id && Math.hypot(q.x - n.x, q.z - n.z) < 84) expect(q.y, `${par} sobre ${n.id}`).toBeGreaterThan(alturaIsla(n) + 30);
        }
      }
  });
});
