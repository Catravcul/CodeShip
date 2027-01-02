import { describe, expect, it } from "vitest";
import { CrewMember, CREW_TUNING } from "../domain/crew-member";
import { needsReadout, needsKey } from "./needs-readout";

describe("needsReadout (the player's needs in the HUD corner)", () => {
  it("gives Berón's three needs in order: hunger, company and physical strength", () => {
    const c = new CrewMember("Doménica", "domenica");
    expect(needsReadout(c).map((n) => n.id)).toEqual(["hambre", "compania", "fuerza"]);
    expect(needsReadout(c).map((n) => n.label)).toEqual(["Saciedad", "Compañía", "Fuerza física"]);
  });

  it("company is the inverse of loneliness; satiety above a full day still reads 100 %", () => {
    const r = needsReadout({ satiety: 1.2, loneliness: 0.25, fitness: 0.5 });
    expect(r.map((n) => n.pct)).toEqual([100, 75, 50]);
  });

  it("marks hunger as low below the crew's hungry threshold and says so", () => {
    const hungry = needsReadout({ satiety: CREW_TUNING.hungryBelow - 0.01, loneliness: 0, fitness: 0.9 })[0]!;
    expect(hungry.low).toBe(true);
    expect(hungry.note).toBe("tiene hambre");
    const fed = needsReadout({ satiety: CREW_TUNING.hungryBelow + 0.01, loneliness: 0, fitness: 0.9 })[0]!;
    expect(fed.low).toBe(false);
  });

  it("marks company and strength low below a third", () => {
    const r = needsReadout({ satiety: 1, loneliness: 0.8, fitness: 0.2 });
    expect(r[1]!.low).toBe(true);
    expect(r[1]!.note).toBe("se siente sola");
    expect(r[2]!.low).toBe(true);
    expect(r[2]!.note).toBe("débil");
  });

  it("its key only changes in 5 % steps (the HUD redraws only then)", () => {
    expect(needsKey({ satiety: 0.8, loneliness: 0, fitness: 0.5 })).toBe(needsKey({ satiety: 0.81, loneliness: 0.01, fitness: 0.51 }));
    expect(needsKey({ satiety: 0.8, loneliness: 0, fitness: 0.5 })).not.toBe(needsKey({ satiety: 0.7, loneliness: 0, fitness: 0.5 }));
  });

  it("K4: con una herida sale la línea «Salud», primero y en aviso; sana, no", () => {
    expect(needsReadout({ satiety: 1, loneliness: 0, fitness: 1, health: { burden: 0 } }).map((n) => n.id)).toEqual(["hambre", "compania", "fuerza"]);
    const r = needsReadout({ satiety: 1, loneliness: 0, fitness: 1, health: { burden: 0.4 } });
    expect(r[0]).toMatchObject({ id: "salud", pct: 60, low: true });
  });
});
