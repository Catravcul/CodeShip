import { describe, expect, it } from "vitest";
import { rondaDragonHielo, ESCALA_DRAGON_HIELO } from "./dragon-hielo";
import { DRAGON_HIELO, ESCULTURA_DRAGON_HIELO } from "@modules/fauna/data/morfologia/dragon-hielo";
import { DRAGON } from "@modules/fauna/data/morfologia/dragon";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { ESCALA_DRAGON } from "@modules/aerial-sanctuary/data/dragon";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";

/** Berón 2026-12-18: «agrégale el dragón de hielo (que se haga idéntico a la foto) como guardián». */
describe("el dragón de hielo, guardián del polo del dragón", () => {
  it("el cuerpo del dragón del 3 (mismo esqueleto y gestos), de hielo y no de nube, del tamaño de los protectores", () => {
    expect(DRAGON_HIELO.esqueleto).toBe(DRAGON.esqueleto);
    expect(DRAGON_HIELO.aspecto).toBeUndefined();
    expect(ESCALA_DRAGON_HIELO).toBe(ESCALA_DRAGON);
    expect(DRAGON_HIELO.medidas.some((m) => m.fuente.etiqueta === "real")).toBe(true);
  });

  it("su escultura cuelga de huesos que existen y lleva lo de la foto: corona, melena, carámbanos, púas, alas y ojos que brillan", () => {
    const huesos = new Set(DRAGON_HIELO.esqueleto.map((h) => h.id));
    for (const p of ESCULTURA_DRAGON_HIELO.piezas) {
      const anclas = p.tipo === "tubo" ? p.anclas : p.tipo === "membrana" ? [...p.borde, ...p.fuga] : [{ hueso: p.hueso }];
      for (const a of anclas) expect(huesos.has(a.hueso), `${p.id}: ${a.hueso}`).toBe(true);
      expect(ESCULTURA_DRAGON_HIELO.materiales[p.material], p.id).toBeDefined();
    }
    const n = (pre: string) => ESCULTURA_DRAGON_HIELO.piezas.filter((p) => p.id.startsWith(pre)).length;
    expect(n("corona-")).toBeGreaterThanOrEqual(9);
    expect(n("melena-")).toBeGreaterThanOrEqual(30);
    expect(n("carambano-")).toBeGreaterThanOrEqual(40);
    expect(n("cola-")).toBeGreaterThanOrEqual(30);
    expect(n("membrana-")).toBe(6);
    expect(ESCULTURA_DRAGON_HIELO.materiales.ojo!.brillo).toBeGreaterThan(1);
  });

  it("baila su ronda alrededor del polo fuera de toda la ventisca y por encima de los árboles y del techo de la ventisca", () => {
    const r = rondaDragonHielo(131);
    expect(r.baile).toBeDefined();
    for (let t = 0; t < r.rondaS + r.descansoS; t += 7) {
      const e = estadoDragon(r, t);
      const d = Math.hypot(e.en.x - LIMITE_POLO.centro.x, e.en.z - LIMITE_POLO.centro.z);
      expect(d - r.envergadura / 2, `t=${t}`).toBeGreaterThan(LIMITE_POLO.radioCalma + LIMITE_POLO.bandaAviso + LIMITE_POLO.bandaLateral);
      expect(e.en.y, `t=${t}`).toBeGreaterThan(LIMITE_POLO.techoCalma! + (LIMITE_POLO.bandaTecho ?? 0) - 1);
    }
  });
});
