import { describe, expect, it } from "vitest";
import { FONDO, HOLGURA, PISO, disponer } from "./estatuas";
import { ESTATUAS, SUN_GROUPS, gruposDe, culturaDe } from "../data/estatuas";
import { CUERPOS } from "../data/centro-galactico";
import { MURAL_PLANETS, MURAL_SCENES, SUN_STORIES } from "../data/muros-nave";

describe("D48 (T50): las estatuas de cada esfera son las escenas de su mural", () => {
  it("cada figura de cada escena de los murales es una estatua, y cada escena va en su planeta", () => {
    for (const s of MURAL_SCENES) for (const f of s.figures) expect(ESTATUAS[f], `${s.id}: ${f}`).toBeDefined();
    const shown = MURAL_PLANETS.flatMap((p) => gruposDe(p.id).map((g) => g.id));
    for (const s of MURAL_SCENES) expect(shown).toContain(s.id);
    expect(culturaDe("jupiter")).toBe("egipcio");
  });

  it("el Sol lleva las historias de Jesús como grupos escultóricos, con Jesús en cada una", () => {
    expect(gruposDe("sol").map((g) => g.id)).toEqual(SUN_STORIES.map((s) => s.id));
    for (const [id, figs] of Object.entries(SUN_GROUPS)) {
      for (const f of figs) expect(ESTATUAS[f], `${id}: ${f}`).toBeDefined();
      expect(figs.length, id).toBeGreaterThanOrEqual(3);
    }
    const conJesus = Object.entries(SUN_GROUPS).filter(([, figs]) => figs.some((f) => f.startsWith("jesus") || f === "barca-jesus")).map(([id]) => id);
    expect(conJesus).toEqual(["betesda", "zaqueo", "adultera", "sembrador"]);
  });

  it("en cada esfera: todas dentro del vidrio, ninguna sobre otra, en el orden de sus escenas", () => {
    for (const c of CUERPOS) {
      const grupos = gruposDe(c.id);
      const d = disponer(grupos, c.radio);
      expect(d.puestos.map((p) => p.token), c.id).toEqual(grupos.flatMap((g) => g.figuras));
      expect(d.alto, c.id).toBeGreaterThan(0.12 * c.radio);
      expect(d.suelo).toBeLessThanOrEqual(HOLGURA * c.radio);
      for (const p of d.puestos) {
        const h = p.alto * ((ESTATUAS[p.token] as { talla?: number }).talla ?? 1);
        expect(Math.hypot(p.rho + (FONDO * h) / 2, p.ancho / 2, h + PISO * c.radio), `${c.id} ${p.token}`).toBeLessThanOrEqual(HOLGURA * c.radio + 1e-9);
      }
      // Both faces of the floor carry scenes (but a sphere of one scene).
      if (grupos.length > 1) expect(new Set(d.puestos.map((p) => p.cara)).size, c.id).toBe(2);
      for (const [cara, ring] of [[0, 0], [0, 1], [1, 0], [1, 1]] as const) {
        const ps = d.puestos.filter((p) => p.anillo === ring && p.cara === cara);
        for (let i = 0; i + 1 < ps.length; i++) {
          const a = ps[i]!;
          const b = ps[i + 1]!;
          expect(b.theta * b.rho - a.theta * a.rho, `${c.id} ${a.token}–${b.token}`).toBeGreaterThanOrEqual((a.ancho + b.ancho) / 2 - 1e-9);
        }
        if (ps.length > 1) {
          const first = ps[0]!;
          const last = ps[ps.length - 1]!;
          expect(2 * Math.PI * first.rho - (last.theta - first.theta) * first.rho).toBeGreaterThanOrEqual((first.ancho + last.ancho) / 2 - 1e-9);
        }
      }
    }
  });
});
