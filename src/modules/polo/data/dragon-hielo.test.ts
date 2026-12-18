import { describe, expect, it } from "vitest";
import { rondaDragonHielo, ESCALA_DRAGON_HIELO, POSADERO_DRAGON_HIELO, posaderoDragonHielo } from "./dragon-hielo";
import { DRAGON_HIELO, ESCULTURA_DRAGON_HIELO, FLECO_DRAGON_HIELO, largoCarambano, posePosadoDragonHielo } from "@modules/fauna/data/morfologia/dragon-hielo";
import { DRAGON } from "@modules/fauna/data/morfologia/dragon";
import { estadoDragon, pesoPosado } from "@modules/aerial-sanctuary/domain/dragon";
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

  it("como en la foto: un fleco de carámbanos bajo las alas (borde de la membrana incluido), la barbilla, el cuello y el pecho, sobre huesos que existen", () => {
    const huesos = new Set(DRAGON_HIELO.esqueleto.map((h) => h.id));
    for (const f of FLECO_DRAGON_HIELO) {
      expect(huesos.has(f.de.hueso) && huesos.has(f.a.hueso), f.id).toBe(true);
      for (let k = 0; k < f.n; k++) expect(largoCarambano(f, k)).toBeGreaterThanOrEqual(f.largo[0] - 1e-9);
    }
    const n = (pre: string) => FLECO_DRAGON_HIELO.filter((f) => f.id.startsWith(pre)).reduce((a, f) => a + f.n, 0);
    expect(n("borde-")).toBeGreaterThanOrEqual(50);
    expect(n("barba") + n("garganta") + n("pecho")).toBeGreaterThanOrEqual(25);
  });

  it("como en la foto: descansa sentado en su témpano (cuello erguido, alas alzadas), fuera de la ventisca, y vuelve a su ronda", () => {
    const r = rondaDragonHielo(131);
    const b = POSADERO_DRAGON_HIELO.bajaS;
    expect(pesoPosado(r, r.rondaS / 2, b)).toBe(0);
    expect(pesoPosado(r, r.rondaS + r.descansoS / 2, b)).toBe(1);
    expect(pesoPosado(r, r.rondaS + r.descansoS - 1e-6, b)).toBeLessThan(1e-6);
    const p = posaderoDragonHielo(r);
    const L = LIMITE_POLO;
    expect(Math.hypot(p.x - L.centro.x, p.z - L.centro.z)).toBeGreaterThan(L.radioCalma + L.bandaAviso + L.bandaLateral);
    const pose = posePosadoDragonHielo(0);
    expect(pose.giro["cuello"]![0]).toBeLessThan(-0.3);
    expect(pose.giro["ala-brazo-der"]![2]).toBeGreaterThan(0.6);
  });
});
