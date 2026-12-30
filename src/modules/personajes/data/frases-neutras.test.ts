import { describe, expect, it } from "vitest";
import { FRASES_NEUTRAS } from "./frases-neutras";

const textos = Object.values(import.meta.glob<string>(["/src/**/*.ts", "!/src/**/*.test.ts", "!/src/modules/personajes/**"], { query: "?raw", import: "default", eager: true }));

describe("the phrases for a character of the player's own", () => {
  it("each one written for Doménica is still in the game", () => {
    // (a name put in by the code: `${nombre}` is not looked for)
    expect(FRASES_NEUTRAS.map(([f]) => f).filter((f) => !textos.some((t) => t.includes(f)))).toEqual([]);
  });
  it("none is hidden behind another, and saying it twice changes nothing", () => {
    for (const [f, n] of FRASES_NEUTRAS) {
      expect(FRASES_NEUTRAS.filter(([g]) => g !== f && (f.includes(g) || n.includes(g))), f).toEqual([]);
      expect(n.includes(f)).toBe(false);
    }
  });
});
