import { describe, expect, it } from "vitest";
import { DeliveryLine } from "@modules/imports/domain/delivery";
import { enviosEnPartidas, estadoEnvio } from "./envios-s6";

describe("los envíos del 6 vistos desde el 3 (T121, D158)", () => {
  const line = new DeliveryLine();
  line.send("santuario", "Brazo robótico", {}, 120, { lanzador: "starship" });
  line.send("remolcador", "Roca de Bennu", {}, 30);
  const state = { boardDays: 2, envios: JSON.parse(JSON.stringify(line.snapshot())) };

  it("lee los pedidos a la Tierra de la última partida del 6 (no los del remolcador; nada sin partida del 6)", () => {
    const viejo = { level: 6, savedAt: "2026-12-01T00:00:00Z", state: { envios: { list: [] } } };
    const nuevo = { level: 6, savedAt: "2026-12-14T00:00:00Z", state };
    const d = enviosEnPartidas([viejo, { level: 3, state: {} }, nuevo]);
    expect(d.map((q) => [q.label, q.via?.lanzador])).toEqual([["Brazo robótico", "starship"]]);
    expect(enviosEnPartidas([{ level: 3, state: {} }])).toEqual([]);
  });

  it("dice cómo va cada uno", () => {
    expect(estadoEnvio({ hoursLeft: 60, hoursTotal: 120 })).toBe("en camino al 6: 50 % del viaje, faltan 3 días");
    expect(estadoEnvio({ hoursLeft: 5, hoursTotal: 120 })).toContain("faltan 5 h");
    expect(estadoEnvio({ hoursLeft: 0, hoursTotal: 120, waiting: true })).toContain("espera sitio");
    // T123 (D160): first the kingdom's factory; the trip's share counts from the launch.
    const via = { lanzador: "starship", encargo: "nave" as const, fabricaH: 20 };
    expect(estadoEnvio({ hoursLeft: 130, hoursTotal: 140, via })).toBe("en la fábrica del reino: despega en 10 h");
    expect(estadoEnvio({ hoursLeft: 60, hoursTotal: 140, via })).toBe("en camino al 6: 50 % del viaje, faltan 3 días");
  });
});
