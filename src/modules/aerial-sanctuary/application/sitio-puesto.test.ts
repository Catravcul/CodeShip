import { describe, expect, it } from "vitest";
import { buildLayout } from "../data/layout";
import { stageFor, STAGED_POSTS } from "../data/stages";
import { ENCARGADOS, puestosDe } from "../data/encargados";
import { TALLA_PUESTO } from "../data/maestros";
import type { Solid } from "../domain/walk";
import { sitioDePuesto } from "./sitio-puesto";

/** ¿Toca un sólido un cuerpo de radio r de y0 a y1 en (x, z)? */
const inSolid = (solids: readonly Solid[], x: number, z: number, y0: number, y1: number, r: number) => solids.find((s) => s.y1 > y0 && s.y0 < y1 && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r);

describe("el encargado entra a su puesto a talla humana sin chocar (T23, su hechizo de talla)", () => {
  const L = buildLayout(1);
  it("encoge en el aire, fuera del piso, y desde allí su camino a talla humana no atraviesa muros, puertas ni muebles", () => {
    for (const e of ENCARGADOS)
      for (const post of puestosDe(e)) {
        if (!STAGED_POSTS.includes(post)) continue;
        const st = stageFor(L, post)!;
        const s = sitioDePuesto(L, st, e.id);
        if (s.fuera) continue;
        const t = s.talla ?? TALLA_PUESTO;
        // Donde encoge, a su tamaño, no hay nada: el aire delante del piso.
        expect(inSolid(L.world.solids, s.entrada.x, s.entrada.z, s.entrada.y - 0.5, s.entrada.y + 2, 3), `${e.id} ${post}: entrada`).toBeUndefined();
        const pts = [s.entrada, ...(s.via ?? []), s.spot];
        expect(pts.length, `${e.id} ${post}`).toBeGreaterThan(3);
        // Del borde del piso a su sitio, andando: su cuerpo encogido (radio ~ medio ancho) no toca nada.
        for (let i = 1; i + 1 < pts.length; i++) {
          const a = pts[i]!;
          const b = pts[i + 1]!;
          for (let u = 0; u <= 1; u += 0.02) {
            const x = a.x + (b.x - a.x) * u;
            const z = a.z + (b.z - a.z) * u;
            const y = Math.max(a.y, b.y);
            expect(inSolid(L.world.solids, x, z, y + 0.25, y + t, 0.2), `${e.id} puesto ${post}: tramo ${i} en (${x.toFixed(1)}, ${z.toFixed(1)})`).toBeUndefined();
          }
        }
      }
  });
});
