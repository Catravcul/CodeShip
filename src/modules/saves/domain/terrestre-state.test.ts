import { describe, expect, it } from "vitest";
import { terrestreOpens, checkTerrestreState } from "./terrestre-state";
import { CrewMember } from "@modules/crew/domain/crew-member";

describe("sanctuary 1's saved state (level 1)", () => {
  const ok = { day: 2, hour: 9.5, at: { x: 10, y: 0, z: -4, area: "hielo:Norte" }, yaw: 1 };

  it("resumes with the day, the hour and where she is; her needs are optional", () => {
    expect(checkTerrestreState(ok)).toBeUndefined();
    expect(checkTerrestreState({ ...ok, member: new CrewMember("Doménica").snapshot() })).toBeUndefined();
  });

  it("says why a broken one cannot be resumed", () => {
    expect(checkTerrestreState(null)).toBe("sin estado");
    expect(checkTerrestreState({ ...ok, hour: 24 })).toBe("sin día ni hora");
    expect(checkTerrestreState({ ...ok, at: { x: 0, y: 0, z: 0 } })).toBe("sin el sitio de Doménica");
    expect(checkTerrestreState({ ...ok, member: 3 })).toBe("necesidades ilegibles");
    expect(checkTerrestreState({ ...ok, anaconda: { huevo: { k: 0.4, seg: 30 } } })).toBeUndefined();
    expect(checkTerrestreState({ ...ok, anaconda: { nacida: 3.5 } })).toBeUndefined();
    expect(checkTerrestreState({ ...ok, anaconda: { huevo: { k: "x" } } })).toBe("anaconda ilegible");
  });

  it("her needs come back as they were saved (hunger, company, strength)", () => {
    const a = new CrewMember("Doménica");
    a.tick(0.3, 0);
    a.train(1);
    const b = new CrewMember("Doménica");
    b.restore(JSON.parse(JSON.stringify(a.snapshot())));
    expect([b.satiety, b.loneliness, b.fitness]).toEqual([a.satiety, a.loneliness, a.fitness]);
  });

  it("keeps the powerful ones surpassed and her bond with each (T22); older games, without them, still resume", () => {
    expect(checkTerrestreState({ ...ok, poderosos: ["oso-polar"], vinculos: { "oso-polar": 1, morsa: 0.32 } })).toBeUndefined();
    expect(checkTerrestreState({ ...ok, poderosos: [3] })).toBe("poderosos ilegibles");
    expect(checkTerrestreState({ ...ok, vinculos: { morsa: "mucho" } })).toBe("vínculos ilegibles");
    expect(checkTerrestreState({ ...ok, grimorio: { conocidos: ["eco-de-orca"], energia: 0.5 } })).toBeUndefined();
    expect(checkTerrestreState({ ...ok, grimorio: 7 })).toBe("grimorio ilegible");
  });

  it("a game that surpassed the orca pod, the most powerful, opens sanctuary 2 (T22)", () => {
    expect(terrestreOpens({ ...ok, poderosos: ["oso-polar", "morsa", "ballenas", "lobos", "orcas"] })).toEqual([2]);
    expect(terrestreOpens({ ...ok, poderosos: ["oso-polar", "morsa", "ballenas", "lobos"] })).toEqual([]);
    expect(terrestreOpens(ok)).toEqual([]);
    expect(terrestreOpens(null)).toEqual([]);
  });
});
