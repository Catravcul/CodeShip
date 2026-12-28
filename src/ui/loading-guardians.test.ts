import { describe, expect, it } from "vitest";
import { LEVELS } from "@modules/levels/data/levels";
import { marcoDe, portadaGuardian, type Guardian } from "./loading-guardians";
import { PORTADAS } from "./loading-pictures";

describe("A7: portadas con su guardián envolviendo el marco (Berón 2026-12-14, 12-15)", () => {
  it("cada área de cada santuario que se juega dibuja su guardián alrededor del marco, en varios tamaños de pantalla", () => {
    for (const l of LEVELS.filter((q) => q.state === "jugable"))
      for (const p of PORTADAS[l.id])
        for (const [w, h] of [[390, 844], [1400, 900], [844, 390]] as const) {
          const svg = portadaGuardian(p.guardian, w, h);
          expect(svg).toContain(`viewBox="0 0 ${w} ${h}"`);
          expect(svg, `${l.id}/${p.area}`).not.toContain("NaN");
          if (p.guardian) expect(svg.length, `${l.id}/${p.area}`).toBeGreaterThan(2000);
        }
  });
  it("los guardianes nuevos (Quetzalcoatlus, Ichthyotitan) con el detalle de los de antes, fuera del marco", () => {
    const largo = (g: Guardian) => portadaGuardian(g, 390, 844).length;
    for (const g of ["quetzalcoatlus", "ichthyotitan", "dragon-oasis"] as const) expect(largo(g), g).toBeGreaterThan(largo("anaconda") * 0.5);
    // Their head in the top margin (above the picture).
    const f = marcoDe(390, 844);
    for (const g of ["quetzalcoatlus", "ichthyotitan"] as const) {
      const ys = [...portadaGuardian(g, 390, 844).matchAll(/translate\(([\d.]+) ([\d.]+)\)/g)].map((m) => Number(m[2]));
      expect(Math.min(...ys), g).toBeLessThan(f.y);
    }
  });
  it("el dibujo conserva su tamaño de antes (Berón 2026-12-15) y deja el margen grande para el guardián", () => {
    const f = marcoDe(390, 844);
    expect(f.w).toBe(Math.round(390 * 0.86));
    expect(f.h).toBe(Math.round((f.w * 300) / 360));
    expect(f.y).toBeGreaterThan(844 / 4);
    expect(marcoDe(1400, 900).w).toBe(460);
  });
});
