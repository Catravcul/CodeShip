// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PAREJAS, emblemasAdultos } from "@modules/fauna/application/guardias";

/**
 * O1 (Berón 2026-12-16 17:37: «el emblema del fondo marino no viaja con el guardián, ¿tenemos un guard para asegurar que
 * los emblemas sigan al guardián?»). The common test (fauna/application/guardias.test.ts) checks each emblem's wake;
 * this one checks that each SCENE places its emblem by that wake: every emblem of «Personajes» has its scene here, and
 * that scene goes by `enLaEstela` with the emblem's id (or, the 2's crab, by the kraken's own wake, the one its guard
 * registers: `aprendizDelKraken`). A new emblem without its scene here fails; so does a scene that stops using its wake.
 */
const ESCENAS: Readonly<Record<string, { readonly archivos: readonly string[]; readonly usa: RegExp }>> = {
  "emblema:cerdo": { archivos: ["src/sanctuary-one.ts"], usa: /enLaEstela\(EMBLEMA_S1\.id/ },
  "emblema:pangolin": { archivos: ["src/s1-segunda-area.ts"], usa: /enLaEstela\(EMBLEMA_AREA2_S1\.id/ },
  "emblema:limulus": { archivos: ["src/s2-emblema.ts"], usa: /aprendizDelKraken\(/ },
  "emblema:borron": { archivos: ["src/fondo-hadal.ts", "src/s2-nido-borron.ts"], usa: /enLaEstela\(EMBLEMA_FONDO_S2/ },
  "emblema:abeja": { archivos: ["src/aerial-sanctuary.ts"], usa: /enLaEstela\(EMBLEMA_ANIMAL_S3/ },
  "emblema:paloma": { archivos: ["src/aerial-sanctuary.ts", "src/s3-nido-paloma.ts"], usa: /enLaEstela\(EMBLEMA_ISLA_S3/ },
};

describe("O1: cada emblema, en su escena, va en la estela de su guardián", () => {
  it("cada emblema de «Personajes» tiene aquí su escena", () => {
    const sin = emblemasAdultos()
      .map((p) => p.id)
      .filter((id) => PAREJAS[id] && !ESCENAS[id]);
    expect(sin, "emblemas sin escena registrada en src/emblemas-en-escena.test.ts").toEqual([]);
  });
  for (const [id, e] of Object.entries(ESCENAS))
    it(`${id}: cada archivo de su escena lo coloca por la estela de su guardián`, () => {
      for (const a of e.archivos) expect(readFileSync(a, "utf8") as string, a).toMatch(e.usa);
    });
});
