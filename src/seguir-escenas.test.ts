// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * O16 (Berón 2026-12-16 21:41: «se teletransporta cerca del personaje y lo SIGUE hasta que el jugador use el stick…
 * el stick tiene un color especial o muestra un icono o palabra en el centro»): EVERY SCENE whose Mapa goes to someone
 * (the «Personajes» of the 1, the 2/3 and the Sun; the blobfish and the Ichthyotitan behind the 2's gate; the savanna's
 * deinothere and pangolin) follows them with the shared `Seguimiento` (tasks/application/seguir.ts) and paints the
 * stick while it does (`sigue` on its walker: adapters/input/walker.ts → stick.ts). A scene with «Personajes» that does
 * not, or a follower that forgets the stick, fails here.
 */
const SIGUEN = ["src/sanctuary-one.ts", "src/aerial-sanctuary.ts", "src/santuario-sol.ts", "src/fondo-hadal.ts", "src/s1-segunda-area.ts"];
const leer = (f: string): string => readFileSync(f, "utf8") as string;

describe("O16: seguir a quien se va a ver desde el Mapa, en todas las escenas", () => {
  it("toda escena con «Personajes» en su Mapa está en la lista", () => {
    const con = (readdirSync("src") as string[]).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).map((f) => `src/${f}`).filter((f) => /goPerson:/.test(leer(f)));
    expect(con.filter((f) => !SIGUEN.includes(f))).toEqual([]);
  });
  for (const f of SIGUEN)
    it(`${f}: empieza a seguir, lo sigue cada fotograma con su hueco y el joystick lo dice`, () => {
      const s = leer(f);
      expect(s).toMatch(/new Seguimiento\(\)/);
      expect(s).toMatch(/siguiendo\.empezar\(/);
      expect(s).toMatch(/siguiendo\.frame\(/);
      // It goes with them (`en`: the same gap), not only by them again when far.
      expect(s).toMatch(/\.en\b/);
      expect(s).toMatch(/\.sigue\(this\.siguiendo\.activo\)|\.sigue\(siguiendo\.activo\)/);
    });
});
