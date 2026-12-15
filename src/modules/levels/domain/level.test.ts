import { describe, expect, it } from "vitest";
import { LEVELS } from "../data/levels";
import { levelChoices, OPENED, openedText, SOON } from "./level";

describe("the six levels of the start screen", () => {
  it("are the sanctuaries 1 to 6 in order, each with a name, a description and a source", () => {
    expect(LEVELS.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 8]);
    expect(LEVELS.map((l) => l.id)).toEqual(["terrestre", "marino", "aereo", "subterraneo", "nucleo", "espacio", "sol"]);
    for (const l of LEVELS) {
      expect(l.name).toMatch(/^Santuario /);
      expect(l.desc.length).toBeGreaterThan(30);
      expect(l.source).toMatch(/docs\//);
      expect(l.reality).toBe("ficcion");
    }
  });

  it("sit on the «depth = danger» axis: the core lowest, then the rock, the sea, the land, the air and space on top", () => {
    const y = (id: string) => LEVELS.find((l) => l.id === id)!.at.y;
    expect(y("nucleo")).toBeLessThan(y("subterraneo"));
    expect(y("subterraneo")).toBeLessThan(y("marino"));
    expect(y("marino")).toBeLessThan(y("terrestre"));
    expect(y("terrestre")).toBe(0);
    expect(y("aereo")).toBeGreaterThan(y("terrestre"));
    expect(y("espacio")).toBeGreaterThan(y("aereo"));
    // D167: the Sun beside space, at its height (not above: the 6 is still the one picked first).
    expect(y("sol")).toBe(y("espacio"));
  });

  it("1, 2 (the ship of water, D61), 3, 6 and 8 (the Sun, D167) can be played; 1, 3 and 8 say what is still being built; the rest come later", () => {
    const c = levelChoices(LEVELS);
    expect(c.filter((x) => x.selectable).map((x) => x.number)).toEqual([1, 2, 3, 6, 8]);
    expect(c.filter((x) => !x.locked).map((x) => x.number)).toEqual([1, 2, 3, 6, 8]);
    expect(LEVELS.find((l) => l.number === 8)!.desc).toMatch(/En construcción/);
    expect(LEVELS.find((l) => l.number === 3)!.desc).toMatch(/En construcción/);
    expect(LEVELS.find((l) => l.number === 1)!.desc).toMatch(/En construcción/);
    for (const n of [4, 5]) expect(c.find((x) => x.number === n)!.locked).toBe(SOON);
    expect(c.every((x) => x.action === "Jugar")).toBe(true);
  });

  it("the level of the newest kept game says «Continuar», only that one", () => {
    for (const level of [2, 3, 6]) {
      const c = levelChoices(LEVELS, { level });
      expect(c.find((x) => x.number === level)!.action).toBe("Continuar");
      expect(c.filter((x) => x.action === "Continuar")).toHaveLength(1);
    }
    expect(levelChoices(LEVELS, { level: 4 }).every((x) => x.action === "Jugar")).toBe(true);
  });
});

describe("a sanctuary opened by surpassing the last one's most powerful creatures (T21)", () => {
  it("sanctuary 4, opened by a game of 3 that surpassed its 17 giant insects, says so; while it is being built it still cannot be played", () => {
    const c = levelChoices(LEVELS, undefined, [4]);
    const s4 = c.find((x) => x.number === 4)!;
    expect(s4.locked).toBe(OPENED);
    expect(s4.opened).toBe(true);
    expect(s4.selectable).toBe(true);
    expect(s4.action).toBe("Jugar");
    // The others as before.
    expect(c.find((x) => x.number === 5)!.locked).toBe(SOON);
    expect(levelChoices(LEVELS).find((x) => x.number === 4)!.opened).toBeUndefined();
  });

  it("sanctuary 2, opened by a game of 1 that surpassed its powerful ones (T22), is played since D61 (T61) with no opening; who opens it is still said", () => {
    const s2 = levelChoices(LEVELS, undefined, [2]).find((x) => x.number === 2)!;
    expect(s2.opened).toBeUndefined();
    expect(s2.locked).toBeUndefined();
    expect(s2.selectable).toBe(true);
    expect(openedText(2)).toMatch(/poderosos del santuario 1/);
    expect(openedText(4)).toBe(OPENED);
  });
});
