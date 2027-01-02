import { describe, expect, it } from "vitest";
import { MARGEN_APRENDIZ, type Bola } from "@modules/fauna/domain/guardia";
import { PAREJAS, enLaEstela, juntoAlKraken } from "@modules/fauna/application/guardias";
import { bolasKraken, krakenEnRonda } from "@modules/aerial-sanctuary/domain/kraken";
import { rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import { CORTEJO_TIERRA } from "@modules/earth-medium/data/cortejo";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { companerasDe, insigniasDe } from "../data/insignias";
import { radioCortejo } from "../domain/cortejo";
import { CORTEJOS, cabezaDe, cabezaDelKraken, cortejoDe, cortejoEn, guardiaDeCortejo, largoEnCortejo } from "./cortejos";

const d = (a: Bola, b: { x: number; y: number; z: number }): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("el cortejo de cada guardián: sus insignias, además de la principal", () => {
  it("cada escenario de la ley tiene el suyo, con un puesto para cada una", () => {
    expect(CORTEJOS.map((c) => c.escenario).sort()).toEqual(LEY_ESCENARIOS.filter((l) => !l.heredaInsignias).map((l) => l.escenario).sort());
    // (Earth medium keeps the selva's six, in a ring of its own over its middle.)
    expect(CORTEJO_TIERRA.puestos.length).toBe(insigniasDe("selva").length);
    for (const c of CORTEJOS) expect(c.puestos.length, c.escenario).toBe(companerasDe(c.escenario).length);
    for (const c of CORTEJOS.filter((q) => q.protector && insigniasDe(q.escenario).some((i) => i.principal))) expect(PAREJAS[insigniasDe(c.escenario).find((i) => i.principal)!.id]!.protector, c.escenario).toBe(c.protector);
  });

  for (const c of CORTEJOS)
    it(`${c.escenario}: en toda la ronda van cerca de su guardián, sin tocarlo, ni a la principal, ni entre ellas, ni nada`, () => {
      const g = guardiaDeCortejo(c);
      const Q = companerasDe(c.escenario);
      const largos = Q.map((q) => largoEnCortejo(q, c));
      const id = insigniasDe(c.escenario).find((i) => i.principal)?.id;
      const e = id ? PAREJAS[id]! : undefined;
      const mal = new Set<string>();
      const N = 144;
      for (let k = 0; k < N; k++) {
        // (Cycles later too: a round's lap is not always its cycle.)
        const t = (k + 0.37) * (g.cicloS / N) + (k % 3 === 2 ? 2 * g.cicloS : 0);
        const suyo = g.cuerpo(t);
        // (In the ship they give way to the kraken's arms.)
        const B = cortejoEn(c, cabezaDe(c, t), t, c.escenario === "nave" ? suyo : undefined).map((p, i): Bola => ({ ...p, r: 0.6 * largos[i]! }));
        const principal = e && id ? [e.nace, (e.nace + e.adulto) / 2, e.adulto].flatMap((L) => enLaEstela(id, L).cuerpo(t)) : [];
        B.forEach((b, i) => {
          const quien = Q[i]!.especie;
          const piel = Math.min(...suyo.map((q) => d(b, q) - b.r - (q.r || g.grosor || 0)));
          if (piel < MARGEN_APRENDIZ * 0.5) mal.add(`${quien} toca a su guardián`);
          if (piel > 1500) mal.add(`${quien} va lejos de su guardián (${Math.round(piel)} m)`);
          if (principal.some((q) => d(b, q) < b.r + q.r)) mal.add(`${quien} toca a la principal`);
          if (b.y - b.r < 0 && c.escenario !== "nave") mal.add(`${quien} se hunde en el suelo`);
          for (let j = 0; j < i; j++) if (d(b, B[j]!) < b.r + B[j]!.r) mal.add(`${quien} toca a ${Q[j]!.especie}`);
          const que = g.choca(b);
          if (que) mal.add(`${quien} atraviesa ${que}`);
        });
      }
      expect([...mal]).toEqual([]);
    }, 60_000);

  it("en la selva la cabeza es siempre la de la anaconda, no su cola: es tan larga que a ratos la cola va por delante", () => {
    const c = cortejoDe("selva")!;
    const g = guardiaDeCortejo(c);
    for (let i = 0; i < 360; i++) {
      const t = (g.cicloS * i) / 360;
      expect(d(cabezaDe(c, t).en as Bola, g.linea!(t)), `${t}`).toBeLessThan(1);
    }
  });

  it("en la nave, también con el kraken como lo tiene su escena, a medio crecer o esperando junto a la cuna", () => {
    const c = cortejoDe("nave");
    const R = rondaKraken();
    const largos = companerasDe("nave").map((q) => largoEnCortejo(q, c));
    for (let k = 0; k < 24; k++) {
      const K = krakenEnRonda(R, (k * R.largo) / 24, 17 * k, k % 3 ? 1 : 0.7);
      const cuerpo = [...bolasKraken(K), ...juntoAlKraken(K, PAREJAS["emblema:limulus"]!.adulto)];
      cortejoEn(c, cabezaDelKraken(K), 17 * k, cuerpo).forEach((p, i) => {
        for (const b of cuerpo) expect(d(b, p) - b.r, `${companerasDe("nave")[i]!.especie} en ${k}`).toBeGreaterThan(radioCortejo(largos[i]!) * 0.9);
      });
    }
  });
});
