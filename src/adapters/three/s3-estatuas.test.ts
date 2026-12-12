import { describe, expect, it } from "vitest";
import { CUERPOS } from "@modules/aerial-sanctuary/data/centro-galactico";
import { muralEnEstatuas } from "@modules/aerial-sanctuary/data/estatuas";
import { estatuasDelMural, suelosDeCristal } from "./s3-estatuas";

describe("D77 (T68): las estatuas de cada mural, una geometría por esfera, dentro de su burbuja", () => {
  it("cada esfera: sus estatuas caben en su burbuja (las de junto al borde, algo menores)", () => {
    for (const c of CUERPOS) {
      const g = estatuasDelMural(c.id, c.mural.r, c.mural.z, c.radio);
      const p = g.getAttribute("position");
      expect(p.count, c.id).toBeGreaterThan(1000);
      let far = 0;
      for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
      expect(far, c.id).toBeLessThan(c.radio + 0.5);
    }
  });

  it("D95 (T76): cada terraza, un suelo de cristal que cubre la esfera entera a su altura (no una losa bajo las estatuas)", () => {
    for (const c of CUERPOS) {
      const pisos = muralEnEstatuas(c.id).pisos;
      const g = suelosDeCristal(c.id, c.mural.r, c.radio);
      const p = g.getAttribute("position");
      for (const piso of pisos) {
        const ys = piso.suelo * c.mural.r;
        const R = Math.sqrt(c.radio ** 2 - ys ** 2);
        // Its rim, at the terrace's height: as far out as the sphere there (a hand inside it), all round.
        let rim = 0;
        let n = 0;
        for (let i = 0; i < p.count; i++)
          if (Math.abs(p.getY(i) - ys) < 0.01) {
            n++;
            rim = Math.max(rim, Math.hypot(p.getX(i), p.getZ(i)));
          }
        expect(n, `${c.id} ${piso.k}`).toBeGreaterThan(30);
        expect(rim, `${c.id} ${piso.k}`).toBeGreaterThan(R - 1.5);
        expect(rim, `${c.id} ${piso.k}`).toBeLessThanOrEqual(R);
      }
      // The statues stand on it: no slab of stone under them any more (the geometry holds only the statues and their plinths).
      const st = estatuasDelMural(c.id, c.mural.r, c.mural.z, c.radio).getAttribute("position");
      for (const piso of pisos) {
        const ys = piso.suelo * c.mural.r;
        let wide = 0;
        for (let i = 0; i < st.count; i++) if (Math.abs(st.getY(i) - ys) < 0.05) wide = Math.max(wide, Math.abs(st.getX(i)));
        expect(wide, `${c.id} ${piso.k} sin losa`).toBeLessThan((piso.ancho * c.mural.r) / 2 - 0.5);
      }
    }
  });
});
