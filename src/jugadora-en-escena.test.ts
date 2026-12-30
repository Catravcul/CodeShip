import { expect, it } from "vitest";

/** Who is played may be the player's own character: a scene asks for `figuraJugadora`, never for Doménica by her name. */
it("no scene draws the player as Doménica by name", () => {
  const escenas = import.meta.glob<string>(["/src/*.ts", "!/src/*.test.ts"], { query: "?raw", import: "default", eager: true });
  const malas = Object.entries(escenas).filter(([, s]) => /personFigure\("Doménica"/.test(s)).map(([f]) => f);
  expect(Object.keys(escenas).length).toBeGreaterThan(50);
  expect(malas).toEqual([]);
});
