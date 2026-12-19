import { describe, expect, it } from "vitest";
import { INICIO_ASALTO, juzgar, tarjeta, terminado } from "./ronda";
import { ASALTO_2 } from "../data/ring";

describe("el asalto por posturas, fase 1 (Berón 2026-12-17)", () => {
  it("encajada pasa al siguiente intercambio; fallada, el rival puntúa y se repite", () => {
    let s = juzgar(INICIO_ASALTO, false);
    expect(s).toMatchObject({ i: 0, rival: 1 });
    s = juzgar(s, true);
    expect(s).toMatchObject({ i: 1, ella: 1 });
  });
  it("acaba tras el último intercambio y los jueces dan 10-9 a quien ganó más", () => {
    let s = INICIO_ASALTO;
    for (const _ of ASALTO_2) s = juzgar(s, true);
    expect(terminado(ASALTO_2, s)).toBe(true);
    expect(tarjeta(s)).toEqual({ ella: 10, rival: 8, gana: "ella" });
    expect(tarjeta({ ...s, rival: 6 }).rival).toBe(9);
    expect(tarjeta({ ...s, ella: 1, rival: 3 }).gana).toBe("rival");
  });
});
