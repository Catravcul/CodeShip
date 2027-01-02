import { describe, expect, it } from "vitest";
import { FIRST_LEVEL, LEVELS } from "../data/levels";
import { firstPick, levelChoices, OPENED, openedText, SOON } from "./level";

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
    // D167: the Sun beside space, at its height.
    expect(y("sol")).toBe(y("espacio"));
  });

  it("1, 2 (the ship of water, D61), 3, 4 (the underground oasis, Berón 2026-12-28), 6 and 8 (the Sun, D167) can be played; 3 says what is still being built, 8 that the game's first mission is there; the rest come later", () => {
    const c = levelChoices(LEVELS);
    expect(c.filter((x) => x.selectable).map((x) => x.number)).toEqual([1, 2, 3, 4, 6, 8]);
    expect(c.filter((x) => !x.locked).map((x) => x.number)).toEqual([1, 2, 3, 4, 6, 8]);
    expect(LEVELS.find((l) => l.number === 8)!.desc).toMatch(/primera misión/);
    expect(LEVELS.find((l) => l.number === 3)!.desc).toMatch(/En construcción/);
    expect(c.find((x) => x.number === 5)!.locked).toBe(SOON);
    expect(c.every((x) => x.action === "Jugar")).toBe(true);
  });

  it("the level of the newest kept game says «Continuar», only that one", () => {
    for (const level of [2, 3, 4, 6]) {
      const c = levelChoices(LEVELS, { level });
      expect(c.find((x) => x.number === level)!.action).toBe("Continuar");
      expect(c.filter((x) => x.action === "Continuar")).toHaveLength(1);
    }
    expect(levelChoices(LEVELS, { level: 5 }).every((x) => x.action === "Jugar")).toBe(true);
  });
});

describe("a sanctuary opened by surpassing the last one's most powerful creatures (T21)", () => {
  it("sanctuary 4, opened by a game of 3 that surpassed its 17 giant insects, is played since its oasis was made with no opening; one still being built says it is open", () => {
    const c = levelChoices(LEVELS, undefined, [4]);
    const s4 = c.find((x) => x.number === 4)!;
    expect(s4.locked).toBeUndefined();
    expect(s4.opened).toBeUndefined();
    expect(s4.selectable).toBe(true);
    expect(s4.action).toBe("Jugar");
    // The others as before.
    expect(c.find((x) => x.number === 5)!.locked).toBe(SOON);
    const s5 = levelChoices(LEVELS, undefined, [5]).find((x) => x.number === 5)!;
    expect([s5.locked, s5.opened, s5.selectable]).toEqual([openedText(5), true, true]);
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

describe("a new game starts in the 8, the Sun (D168, T126)", () => {
  it("with no kept game the start screen picks the Sun: «Jugar» there starts the game's first mission", () => {
    expect(FIRST_LEVEL).toBe("sol");
    expect(firstPick(LEVELS, levelChoices(LEVELS), FIRST_LEVEL)).toBe("sol");
  });
  it("a kept game is never left behind: its level is picked, with «Continuar» (games of 1, 2, 3 and 6 as they were)", () => {
    for (const level of [1, 2, 3, 6]) {
      const c = levelChoices(LEVELS, { level });
      expect(firstPick(LEVELS, c, FIRST_LEVEL)).toBe(LEVELS.find((l) => l.number === level)!.id);
    }
  });
  it("if the first level could not be played, the playable one highest on the map (as before)", () => {
    const sinSol = levelChoices(LEVELS).map((c) => (c.id === "sol" ? { ...c, locked: SOON } : c));
    expect(firstPick(LEVELS, sinSol, FIRST_LEVEL)).toBe("espacio");
    expect(firstPick(LEVELS, levelChoices(LEVELS))).toBe("espacio");
  });
});
