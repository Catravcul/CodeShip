import { describe, expect, it } from "vitest";
import { MURAL_PLANETS, MURAL_SCENES, SUN_STORIES } from "@modules/aerial-sanctuary/data/muros-nave";
import { figurasPintadas } from "@modules/aerial-sanctuary/data/estatuas";
import { figurasDibujadas } from "./s3-murales-lienzo";
import { figurasDelSolDibujadas } from "./s3-sol-historias";

/** A stand-in for a canvas: every call and every property is accepted and does nothing. */
function lienzoMudo(): CanvasRenderingContext2D {
  const f: unknown = new Proxy(function () {}, {
    get: (_t, k) => (k === "width" ? 0 : f),
    set: () => true,
    apply: () => f,
  });
  return f as CanvasRenderingContext2D;
}

/** The Sun's figures painted by hand, not in a figure's box (the mats, the donkey, the tree, the boat, the birds, the wheat). */
const A_MANO = new Set(["camilla", "enfermo", "herido", "burro", "monedas", "sicomoro", "barca-jesus", "aves", "trigo"]);
const WIDTHS = [96, 180, 260, 420];

describe("D77 (T68): las estatuas, donde la pintura del mural pone a cada figura (las propias llamadas de dibujo del mural)", () => {
  it("cada escena de los planetas: cada figura pintada tiene su estatua, en su orden, su sitio, su altura y su sentido", () => {
    for (const sc of MURAL_SCENES.filter((s) => MURAL_PLANETS.some((p) => p.scenes.includes(s.id))))
      for (const W of WIDTHS) {
        let painted = figurasDibujadas(lienzoMudo(), sc.id, W);
        // The frieze paints each figure twice: its shadow (2,5 px down and right), then its marble.
        if (sc.kind === "griego") painted = painted.slice(painted.length / 2);
        const data = figurasPintadas(sc.id, W).filter((f) => f.t !== "puente");
        expect(data.length, `${sc.id} ${W}`).toBe(painted.length);
        data.forEach((f, i) => {
          const p = painted[i]!;
          expect(f.u, `${sc.id} ${W} ${i} ${f.t}`).toBeCloseTo(p.u, 6);
          expect(f.v, `${sc.id} ${W} ${i} ${f.t}`).toBeCloseTo(p.v, 6);
          expect(f.h, `${sc.id} ${W} ${i} ${f.t}`).toBeCloseTo(p.h, 6);
          expect(f.dir, `${sc.id} ${W} ${i} ${f.t}`).toBe(p.dir);
        });
      }
  });

  it("cada historia del Sol: cada personaje pintado tiene su estatua en su sitio, su altura y su sentido (y nada más)", () => {
    for (const s of SUN_STORIES)
      for (const W of WIDTHS) {
        const painted = figurasDelSolDibujadas(lienzoMudo(), s.id, W);
        const data = figurasPintadas(s.id, W).filter((f) => !A_MANO.has(f.t));
        expect(data.length, `${s.id} ${W}`).toBe(painted.length);
        const byU = (a: { u: number }, b: { u: number }) => a.u - b.u;
        const P = [...painted].sort(byU);
        [...data].sort(byU).forEach((f, i) => {
          expect(f.u, `${s.id} ${W} ${f.t}`).toBeCloseTo(P[i]!.u, 6);
          expect(f.v, `${s.id} ${W} ${f.t}`).toBeCloseTo(P[i]!.v, 6);
          expect(f.h, `${s.id} ${W} ${f.t}`).toBeCloseTo(P[i]!.h, 6);
          expect(f.dir, `${s.id} ${W} ${f.t}`).toBe(P[i]!.dir);
        });
      }
  });
});
