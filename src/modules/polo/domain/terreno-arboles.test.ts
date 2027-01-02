import { describe, expect, it } from "vitest";
import { TerrenoArboles } from "./terreno-arboles";

/** A trunk of water, 10 m square, from under the sea to 60 m, over a sea 40 m deep. */
const mundo = { floors: [], solids: [], waters: [{ id: "t", x0: -5, x1: 5, z0: -5, z1: 5, yBottom: -12, yTop: 60, area: "a:tronco", open: true }] };
const mar = { suelo: () => -40, agua: () => 0, techo: () => undefined };
const caja = [{ x0: -30, x1: 30, z0: -30, z1: 30 }];

describe("el agua de un tronco (terreno-arboles.ts)", () => {
  it("nadando, flota donde está: el agua del tronco la sostiene a su altura", () => {
    const t = new TerrenoArboles(mar, mundo as never, caja, () => 30);
    expect(t.agua(0, 0)).toBeCloseTo(31.3);
    expect(t.agua(20, 0)).toBe(0); // out of it, the sea
  });

  it("volando, el agua del tronco no la levanta: la atraviesa como el aire (antes, cada fotograma la subía hasta la corona)", () => {
    let vuela = true;
    const t = new TerrenoArboles(mar, mundo as never, caja, () => 30, undefined, () => vuela);
    expect(t.agua(0, 0)).toBe(0);
    vuela = false; // she stops flying in it: it holds her there
    expect(t.agua(0, 0)).toBeCloseTo(31.3);
  });
});
