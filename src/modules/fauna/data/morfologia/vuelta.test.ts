import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { poseAccion } from "./conductas-poses";
import { figuraDeEspecie } from "./index";
import { vueltaDe } from "./vuelta";

describe("una vuelta de una acción", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.insignia.especie))("al andar, %s acaba donde empezó", (especie) => {
    const m = figuraDeEspecie(especie)!;
    const T = vueltaDe(m, "andar");
    let salto = 0;
    for (const t of [0, 0.3, 0.7]) {
      const [a, b] = [poseAccion(m, "andar", t).giro, poseAccion(m, "andar", t + T).giro];
      for (const [id, g] of Object.entries(a)) g.forEach((x, k) => (salto = Math.max(salto, Math.abs(x - b[id]![k]!))));
    }
    expect(T).toBeGreaterThan(0.3);
    expect(salto, `${especie}: ${T.toFixed(2)} s`).toBeLessThan(0.1);
  });
});
