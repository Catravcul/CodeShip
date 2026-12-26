// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUARDIAS, PAREJAS, emblemasAdultos, enLaEstela, juntoAlKraken } from "@modules/fauna/application/guardias";
import { MARGEN_APRENDIZ, juntoMaximo, type Bola } from "@modules/fauna/domain/guardia";
import { EMBLEMA_ANIMAL_S2 } from "@modules/aerial-sanctuary/application/personajes";
import { bolasKraken, krakenEnRonda } from "@modules/aerial-sanctuary/domain/kraken";
import { rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";

/**
 * O1 (Berón 2026-12-16 17:37: «el emblema del fondo marino no viaja con el guardián, ¿tenemos un guard para asegurar que
 * los emblemas sigan al guardián?»). The common test (fauna/application/guardias.test.ts) checks each emblem's place;
 * this one checks that each SCENE places its emblem by it: every emblem of «Personajes» has its scene here, and that
 * scene goes by `enLaEstela` with the emblem's id (or, the 2's crab, by the kraken as its scene has it:
 * `juntoAlKraken`). A new emblem without its scene here fails; so does a scene that stops using it.
 * O16 (Berón 2026-12-16 21:41: «los emblemas deben estar CERCA… no vi a la abeja cerca»): and what the scene places is
 * close, by its guardian's head, never touching it: at most `juntoMaximo` from its skin, cycles after too.
 */
const ESCENAS: Readonly<Record<string, { readonly archivos: readonly string[]; readonly usa: RegExp }>> = {
  "emblema:pangolin": { archivos: ["src/s1-segunda-area.ts"], usa: /enLaEstela\(EMBLEMA_AREA2_S1\.id/ },
  "emblema:pangolin-sabana": { archivos: ["src/sabana.ts"], usa: /enLaEstela\(EMBLEMA_SABANA\.id/ },
  "emblema:morsa-polo": { archivos: ["src/polo.ts"], usa: /enLaEstela\(EMBLEMA_POLO\.id/ },
  "emblema:limulus": { archivos: ["src/s2-emblema.ts"], usa: /juntoAlKraken\(/ },
  "emblema:borron": { archivos: ["src/fondo-hadal.ts", "src/s2-nido-borron.ts"], usa: /enLaEstela\(EMBLEMA_FONDO_S2/ },
  "emblema:abeja": { archivos: ["src/aerial-sanctuary.ts"], usa: /enLaEstela\(EMBLEMA_ANIMAL_S3/ },
  "emblema:paloma": { archivos: ["src/aerial-sanctuary.ts", "src/s3-nido-paloma.ts"], usa: /enLaEstela\(EMBLEMA_ISLA_S3/ },
};

/** Emblems kept for another sanctuary, with no scene now (Berón 2026-12-26: «el cerdo y los maestros de granja, para otro santuario»). */
const GUARDADOS: ReadonlySet<string> = new Set(["emblema:cerdo"]);

/** The nearest and farthest, skin to skin, of `A` from `B` over the moments (m); `grosor` for B's points (r 0). */
function piel(pares: readonly (readonly [readonly Bola[], readonly Bola[]])[], grosor = 0): { cerca: number; lejos: number } {
  let cerca = Infinity;
  let lejos = 0;
  for (const [A, B] of pares) {
    let d = Infinity;
    for (const a of A) for (const b of B) d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) - a.r - (b.r || grosor));
    cerca = Math.min(cerca, d);
    lejos = Math.max(lejos, d);
  }
  return { cerca, lejos };
}

describe("O1: cada emblema, en su escena, va con su guardián", () => {
  it("cada emblema de «Personajes» tiene aquí su escena", () => {
    const sin = emblemasAdultos()
      .map((p) => p.id)
      .filter((id) => PAREJAS[id] && !ESCENAS[id] && !GUARDADOS.has(id));
    expect(sin, "emblemas sin escena registrada en src/emblemas-en-escena.test.ts").toEqual([]);
  });
  for (const [id, e] of Object.entries(ESCENAS))
    it(`${id}: cada archivo de su escena lo coloca con su guardián`, () => {
      for (const a of e.archivos) expect(readFileSync(a, "utf8") as string, a).toMatch(e.usa);
    });
});

describe("O16: en su escena, cada emblema está cerca de su guardián (sin tocarlo)", () => {
  for (const id of Object.keys(ESCENAS).filter((q) => q !== EMBLEMA_ANIMAL_S2))
    it(`${id}: a lo más juntoMaximo de su piel, de recién nacido a adulto y ciclos después`, () => {
      const e = PAREJAS[id]!;
      const g = GUARDIAS[e.protector]!();
      for (const largo of [e.nace, e.adulto]) {
        const a = enLaEstela(id, largo);
        const ts = Array.from({ length: 48 }, (_, i) => (i * g.cicloS) / 48 + (i % 2 ? 2.6 * g.cicloS : 0));
        const r = piel(ts.map((t) => [a.cuerpo(t), g.cuerpo(t)] as const), g.grosor);
        expect(r.lejos, `cerca (${Math.round(largo)} m)`).toBeLessThanOrEqual(juntoMaximo(largo));
        expect(r.cerca, `sin tocarlo (${Math.round(largo)} m)`).toBeGreaterThanOrEqual(MARGEN_APRENDIZ - 1e-6);
      }
    }, 120_000);
  it("emblema:limulus: delante del manto del kraken tal como lo tiene su escena (también yendo a la cuna)", () => {
    const R = rondaKraken();
    const e = PAREJAS[EMBLEMA_ANIMAL_S2]!;
    for (const largo of [e.nace, e.adulto]) {
      const pares = Array.from({ length: 24 }, (_, i) => {
        const K = krakenEnRonda(R, (i * R.largo) / 24, 17 * i, i % 3 ? 1 : 0.7);
        return [juntoAlKraken(K, largo), bolasKraken(K)] as const;
      });
      const r = piel(pares);
      expect(r.lejos, `cerca (${Math.round(largo)} m)`).toBeLessThanOrEqual(juntoMaximo(largo));
      expect(r.cerca, `sin tocarlo (${Math.round(largo)} m)`).toBeGreaterThanOrEqual(MARGEN_APRENDIZ - 1e-6);
    }
  });
});
