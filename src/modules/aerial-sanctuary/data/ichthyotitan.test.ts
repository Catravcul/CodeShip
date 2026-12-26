import { describe, expect, it } from "vitest";
import { COLETAZO_HZ, ESCALA_ICHTHYOTITAN, ICHTHYOTITAN_REAL, RONDA_ICHTHYOTITAN, TALLA_ICHTHYOTITAN, obstaculosFondo, rondaIchthyotitan } from "./ichthyotitan";
import { FOSA, sitiosFondo } from "./fondo-hadal";
import { LARGO_PROTECTOR, aLaPar } from "@modules/fauna/domain/protector";
import { ICHTHYOTITAN, LARGO_ICHTHYOTITAN_L } from "@modules/fauna/data/morfologia/guardianes";
import { estadoDragon, froude, puntosDragon } from "../domain/dragon";

/**
 * B4 (D163): el Ichthyotitan, guardián del fondo de la fosa del 2, a la talla de los protectores, rondando la cuenca
 * por encima de sus paredes y alrededor de todo lo que hay en ella (el emblema adulto el primero).
 */
describe("B4 (D163): el Ichthyotitan, guardián del fondo de la fosa del 2", () => {
  it("es un ictiosaurio: cola de aleta vertical (no de cetáceo), cuatro aletas, ~25 m, mayor que el megalodón", () => {
    const by = new Map(ICHTHYOTITAN.esqueleto.map((h) => [h.id, h]));
    const c = by.get("aleta-caudal")!;
    expect(c.tam[1]).toBeGreaterThan(c.tam[0] * 5);
    expect(by.has("aleta-trasera-izq") && by.has("aleta-trasera-der") && by.has("humero-izq")).toBe(true);
    expect(ICHTHYOTITAN_REAL.largoM.value).toBeCloseTo(25, 6);
    expect(ICHTHYOTITAN_REAL.largoM.value).toBeGreaterThan(ICHTHYOTITAN_REAL.megalodonM.value);
    expect(ICHTHYOTITAN.latin).toBe("Ichthyotitan severnensis");
    expect(ICHTHYOTITAN_REAL.aguaFondo.reality).toBe("licencia");
  });

  it("su talla es la de los protectores (la anaconda del 1)", () => {
    expect(TALLA_ICHTHYOTITAN.largo).toBeCloseTo(LARGO_PROTECTOR, 6);
    expect(aLaPar(LARGO_ICHTHYOTITAN_L * ICHTHYOTITAN.largo.valor * ESCALA_ICHTHYOTITAN)).toBe(true);
  });

  it("nada como los nadadores de cola: Strouhal de 0,2–0,4, ~0,1 Hz; a su tamaño, como un gigante (Froude)", () => {
    expect(COLETAZO_HZ).toBeGreaterThan(0.05);
    expect(COLETAZO_HZ).toBeLessThan(0.2);
    const R = rondaIchthyotitan();
    expect(R.velocidad).toBeCloseTo(ICHTHYOTITAN_REAL.cruceroMs.value * froude(ESCALA_ICHTHYOTITAN).velocidad, 6);
    const fases = new Set<string>();
    for (let t = 0; t < R.rondaS + R.descansoS; t += 3) {
      const e = estadoDragon(R, t);
      fases.add(`${e.fase}:${e.aleteando}`);
      expect(e.label).not.toMatch(/alas|fragata/);
    }
    expect(fases).toEqual(new Set(["ronda:true", "ronda:false", "descanso:false"]));
  });

  it("ronda la cuenca sin tocar nada de ella: por encima de sus paredes y alrededor de todos sus sitios (K1: el cangrejo herradura ya no está aquí)", () => {
    const R = rondaIchthyotitan();
    const obs = obstaculosFondo();
    for (const s of sitiosFondo().filter((q) => q.id !== "guardian")) expect(obs.some((o) => o.id === s.id), s.id).toBe(true);
    let peor = { d: Infinity, que: "" };
    for (let t = 0; t < R.rondaS + R.descansoS; t += 4) {
      const e = estadoDragon(R, t);
      puntosDragon(R, e).forEach((q, i) => {
        // Its belly (the body's points) well over the walls; its flippers' tips over them too.
        if (i < 13) expect(q.y - TALLA_ICHTHYOTITAN.alto / 2).toBeGreaterThan(FOSA.paredAlto + RONDA_ICHTHYOTITAN.sobreParedes / 2);
        else expect(q.y).toBeGreaterThan(FOSA.paredAlto + RONDA_ICHTHYOTITAN.sobreParedes);
        for (const o of obs) {
          const d = Math.hypot(q.x - o.x, q.z - o.z) - o.r;
          if (d < peor.d) peor = { d, que: `${o.id} t ${t}` };
        }
      });
    }
    expect(peor.d, peor.que).toBeGreaterThan(RONDA_ICHTHYOTITAN.margen - 1);
  });

  it("si algo del fondo se aleja, su ronda se abre sola (se calcula de lo que hay)", () => {
    const R = rondaIchthyotitan();
    expect(R.ocupado.r).toBeGreaterThan(Math.hypot(FOSA.fondoHalfX, FOSA.fondoHalfZ) - 1);
    expect(R.radio).toBeGreaterThan(R.ocupado.r + TALLA_ICHTHYOTITAN.envergadura / 2);
  });

  it("su sitio en el Mapa del 2: «El guardián: el Ichthyotitan» en el fondo", () => {
    const s = sitiosFondo().find((q) => q.id === "guardian")!;
    expect(s.nombre).toMatch(/Ichthyotitan/);
    expect(s.reality).toBe("ficcion");
  });

  it("O14: juega en su ronda: en las crestas da vueltas enteras (las aletas recogidas) y hace la reverencia, varias por ronda", () => {
    const R = rondaIchthyotitan();
    let vueltas = 0;
    let reverencias = 0;
    let antes = estadoDragon(R, 0);
    for (let t = 1; t < R.rondaS; t += 1) {
      const e = estadoDragon(R, t);
      if (e.alabeo > Math.PI && antes.alabeo <= Math.PI) {
        vueltas++;
        expect(e.pliegue, `t ${t}`).toBeGreaterThan(0.9);
      }
      if (e.cabeceo < -0.1 && antes.cabeceo >= -0.1) reverencias++;
      antes = e;
    }
    expect(vueltas).toBeGreaterThanOrEqual(2);
    expect(reverencias).toBeGreaterThanOrEqual(2);
    // Rolling it never hangs a flipper into its walls, whenever (also as its waves fade in and out, days on).
    for (let t = 0; t < 3 * (R.rondaS + R.descansoS); t += 1) {
      const P = puntosDragon(R, estadoDragon(R, t));
      for (const q of P.slice(13)) expect(q.y, `t ${t}`).toBeGreaterThan(FOSA.paredAlto + RONDA_ICHTHYOTITAN.sobreParedes);
      for (const q of P.slice(0, 13)) expect(q.y - TALLA_ICHTHYOTITAN.alto / 2, `t ${t}`).toBeGreaterThan(FOSA.paredAlto + RONDA_ICHTHYOTITAN.sobreParedes / 2);
    }
    // Resting, neither.
    const d = estadoDragon(R, R.rondaS + R.descansoS / 2);
    expect(d.cabeceo).toBe(0);
    expect(d.pliegue).toBe(0);
  });
});
