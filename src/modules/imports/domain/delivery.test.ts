import { describe, expect, it } from "vitest";
import { DeliveryLine } from "./delivery";

describe("delivery line", () => {
  it("a delivery the store refuses (full, HC-02) waits in the inbox and lands once it is accepted", () => {
    const line = new DeliveryLine();
    line.send("santuario", "A", { kit: 1 }, 2);
    line.send("santuario", "B", { kit: 2 }, 1);
    let open = false;
    expect(line.tick(3, () => open)).toEqual([]);
    expect(line.pending.map((d) => [d.label, d.waiting])).toEqual([
      ["A", true],
      ["B", true],
    ]);
    expect(line.waiting).toHaveLength(2);
    open = true;
    expect(line.tick(0, () => open).map((d) => d.label)).toEqual(["A", "B"]);
    expect(line.pending).toHaveLength(0);
  });

  it("accepts in order: once one is refused, the ones after it wait too", () => {
    const line = new DeliveryLine();
    line.send("x", "A", { a: 5 }, 1);
    line.send("x", "B", { a: 1 }, 1);
    let room = 3;
    const got = line.tick(1, (d) => {
      const kg = d.goods.a ?? 0;
      if (kg > room) return false;
      room -= kg;
      return true;
    });
    expect(got).toEqual([]);
    expect(line.waiting.map((d) => d.label)).toEqual(["A", "B"]);
  });

  it("T121: lo que va en camino se guarda y se recupera, con su lanzador y su portador; lo ilegible se deja fuera", () => {
    const a = new DeliveryLine();
    a.send("santuario", "Kits", { agua: 100 }, 48, { lanzador: "falcon-9", portador: "dragon" });
    a.send("remolcador", "Roca", {}, 10);
    a.tick(12);
    const snap = JSON.parse(JSON.stringify(a.snapshot()));
    const b = new DeliveryLine();
    b.restore(snap);
    expect(b.pending.map((d) => [d.label, d.hoursLeft, d.via])).toEqual([["Kits", 36, { lanzador: "falcon-9", portador: "dragon" }]]);
    expect(b.send("santuario", "Otro", {}, 1).id).toBeGreaterThan(2);
    b.restore({ list: [{ id: "x" }, null] });
    expect(b.pending).toEqual([]);
  });
});


describe("F2: la etapa de un envío", () => {
  it("en la fábrica del 3 sus primeras horas; luego, en camino", async () => {
    const { etapaEnvio } = await import("./delivery");
    const via = { lanzador: "falcon-9", encargo: "suministros" as const, fabricaH: 10 };
    expect(etapaEnvio({ hoursTotal: 30, hoursLeft: 30, via })).toBe("en la fábrica");
    expect(etapaEnvio({ hoursTotal: 30, hoursLeft: 21, via })).toBe("en la fábrica");
    expect(etapaEnvio({ hoursTotal: 30, hoursLeft: 20, via })).toBe("en camino");
    expect(etapaEnvio({ hoursTotal: 30, hoursLeft: 30 })).toBe("en camino");
  });
});
