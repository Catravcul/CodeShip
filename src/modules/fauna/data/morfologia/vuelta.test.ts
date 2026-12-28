import { describe, expect, it } from "vitest";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { poseAccion } from "./conductas-poses";
import { figuraDeEspecie } from "./index";
import { marchaDe, vueltaDe } from "./vuelta";

describe("una vuelta de una acción", () => {
  // (the corals are colonies fixed to the rock, with no gait: in a war they glide as they are)
  it.each(SANTUARIOS_GUERRA.flatMap((s) => s.insignias.map((i) => i.especie)).filter((e) => e !== "keratoisis" && e !== "bathypathes"))("al andar, %s acaba donde empezó", (especie) => {
    const m = figuraDeEspecie(especie)!;
    const marcha = marchaDe(m);
    const T = vueltaDe(m, marcha);
    let salto = 0;
    for (const t of [0, 0.3, 0.7]) {
      const [a, b] = [poseAccion(m, marcha, t).giro, poseAccion(m, marcha, t + T).giro];
      for (const [id, g] of Object.entries(a)) g.forEach((x, k) => (salto = Math.max(salto, Math.abs(x - b[id]![k]!))));
    }
    const quieto = poseAccion(m, marcha, 0).giro;
    expect(Object.entries(poseAccion(m, marcha, T / 4).giro).some(([id, g]) => g.some((x, k) => Math.abs(x - (quieto[id]?.[k] ?? 0)) > 0.02)), `${especie} se mueve`).toBe(true);
    // (a wingbeat is shorter than any step)
    expect(T).toBeGreaterThan(marcha === "volar" ? 0.15 : 0.3);
    expect(salto, `${especie}: ${T.toFixed(2)} s`).toBeLessThan(0.1);
  });
});
