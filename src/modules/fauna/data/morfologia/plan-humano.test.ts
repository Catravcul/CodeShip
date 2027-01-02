import { describe, expect, it } from "vitest";
import { FORMA_HUMANA_S2 } from "./criatura-humana";
import { PLANES_S1, PLANES_S2, miembrosCuadran, planS2 } from "./plan-humano";
import { marcos } from "./insecto-humano";
import { poseTarea } from "./insecto-humano-tareas";
import type { Hueso, Morfologia } from "./tipos";

/**
 * H9 (Berón 2026-12-15): la forma humana de cada maestro conserva la forma de su animal, con su plan de
 * antropomorfización: no más miembros que los suyos más los nuevos del plan, miembros proporcionados, y sus rasgos.
 */
const ancho = (h: Hueso): number => Math.max(h.tam[0], h.tam[2]);
const H = (m: Morfologia, id: string): Hueso => m.esqueleto.find((h) => h.id === id)!;

describe("H9: el plan de forma humana de cada maestro", () => {
  it("todo maestro del 2 tiene su plan, y los miembros cuadran (los del animal + los nuevos)", () => {
    for (const id of Object.keys(FORMA_HUMANA_S2)) expect(planS2(id), id).toBeDefined();
    for (const p of [...PLANES_S2, ...PLANES_S1]) expect(miembrosCuadran(p), p.id).toBe(true);
  });

  it("su forma tiene los brazos y las piernas de su plan, y el resto de miembros que dice", () => {
    for (const [id, m] of Object.entries(FORMA_HUMANA_S2)) {
      const p = planS2(id)!;
      expect(m.esqueleto.filter((h) => h.rol === "mano").length, id).toBe(2 * p.brazos.pares);
      expect(m.esqueleto.filter((h) => h.rol === "pie").length, id).toBe(2);
      const extra = new Set(m.esqueleto.filter((h) => /^extra-\d+/.test(h.id)).map((h) => /^extra-\d+/.exec(h.id)![0]));
      expect(extra.size, id).toBe(p.resto.miembros);
    }
  });

  it("los miembros, proporcionados: el brazo ≤ 0,32 y el muslo ≤ 0,45 del ancho del tronco (no «súper anchos»)", () => {
    for (const [id, m] of Object.entries(FORMA_HUMANA_S2)) {
      const tronco = H(m, "mesotorax").tam[0];
      expect(ancho(H(m, "pata-0-der-femur")) / tronco, `${id} brazo`).toBeLessThanOrEqual(0.32);
      expect(ancho(H(m, "pata-2-der-femur")) / tronco, `${id} muslo`).toBeLessThanOrEqual(0.45);
    }
  });

  it("conserva los rasgos de su animal y gana el cuello que diga su plan", () => {
    for (const [id, m] of Object.entries(FORMA_HUMANA_S2)) {
      const p = planS2(id)!;
      for (const r of p.conserva) expect(m.esqueleto.some((h) => h.id.startsWith(r)), `${id}: ${r}`).toBe(true);
      expect(m.esqueleto.some((h) => h.rol === "cuello"), id).toBe(p.cuello.largo > 0);
    }
  });

  it("el tiburón, como lo pide Berón: dos brazos sobre las pectorales, cuello nuevo, la cola en piernas", () => {
    const m = FORMA_HUMANA_S2["somniosus"]!;
    const p = planS2("somniosus")!;
    expect(p.brazos.pares).toBe(1);
    expect(p.cuello.nuevo).toBe(true);
    // Los brazos salen por encima de las pectorales (en el mundo, de pie).
    const y = (id: string): number => marcos(m.esqueleto).get(id)!.p[1];
    expect(y("pata-0-der-coxa")).toBeGreaterThan(y("pectoral-der"));
    // Las piernas acaban en los lóbulos de la caudal; la cabeza es grande (más ancha que el cuello).
    expect(H(m, "cabeza").tam[0]).toBeGreaterThan(H(m, "cuello").tam[0]);
    expect(m.esqueleto.filter((h) => h.id.startsWith("diente-")).length).toBeGreaterThanOrEqual(16);
  });

  it("T128: los emblemas de la segunda parte, la paloma bravía y el pez borrón, con su forma humana y sus rasgos", () => {
    expect(planS2("paloma-bravia")!.santuario).toBe(3);
    expect(planS2("pez-borron")!.santuario).toBe(2);
    const pa = FORMA_HUMANA_S2["paloma-bravia"]!;
    // La paloma: los brazos de sus alas (grises, no rojos), con las remeras; las piernas rojas con cuatro dedos cada una.
    expect(pa.esqueleto.filter((h) => h.id.startsWith("remera-")).length).toBeGreaterThanOrEqual(8);
    expect(pa.esqueleto.filter((h) => h.id.startsWith("dedo-pata-")).length).toBe(8);
    expect(H(pa, "pata-0-der-femur").color).not.toBe(H(pa, "pata-2-der-femur").color);
    expect(pa.paleta[H(pa, "pata-2-der-femur").color]).toBe(0xc83c3c);
    // La cabeza pequeña sobre su cuello.
    expect(H(pa, "cabeza").tam[0]).toBeLessThan(0.6 * H(pa, "mesotorax").tam[0]);
    const pb = FORMA_HUMANA_S2["pez-borron"]!;
    // El borrón: la cabeza tan ancha como el tronco, sin cuello, y las pectorales anchas por debajo de los brazos.
    expect(H(pb, "cabeza").tam[0]).toBeGreaterThanOrEqual(H(pb, "mesotorax").tam[0]);
    const y = (id: string): number => marcos(pb.esqueleto).get(id)!.p[1];
    expect(y("pata-0-der-coxa")).toBeGreaterThan(y("pectoral-ancha-der"));
  });

  it("con un solo par de brazos hacen igual las tareas (comer y coger con ese par)", () => {
    const m = FORMA_HUMANA_S2["somniosus"]!;
    const p = poseTarea(m, "sentado-comer", 2);
    expect(Object.keys(p.giro).some((k) => k.startsWith("pata-0-"))).toBe(true);
    expect(Object.keys(p.giro).some((k) => k.startsWith("pata-1-"))).toBe(false);
  });
});
