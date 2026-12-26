import { describe, expect, it } from "vitest";
import { WORLD_SCALE } from "@core/scale";
import { buildLayout } from "../data/layout";
import { HOLLOW, NAVE } from "../data/montana";
import { COMPUERTAS_S2, dondeCompuerta } from "../data/compuertas";
import { bocaDelPozo } from "../data/planta-s2";
import { alcanza, distanciaAlcance } from "./alcance";

describe("distanciaAlcance: a un punto, o a lo largo de un eje (T113)", () => {
  const m = { x: 0, y: 0, z: 0 };
  it("sin eje, la distancia al punto", () => {
    expect(distanciaAlcance(m, { x: 3, y: 4, z: 0 })).toBe(5);
  });
  it("con eje, la distancia al tramo entre el punto y su eje", () => {
    const e = { ...m, reachAxis: { x: 10, y: 0, z: 0 } };
    expect(distanciaAlcance(e, { x: 5, y: 3, z: 0 })).toBeCloseTo(3);
    expect(distanciaAlcance(e, { x: 14, y: 3, z: 0 })).toBeCloseTo(5);
    expect(distanciaAlcance(e, { x: -4, y: 0, z: 3 })).toBeCloseTo(5);
  });
});

/**
 * T113 (Berón 2026-12-14: «acabo de encontrar la compuerta en sanctuary2 hacia la planta atómica pero no veo que se
 * muestre ningún botón para entrar»): llegando nadando o volando a cualquier sitio de la roca de alrededor de una
 * compuerta (a menos de su alcance de la compuerta), y desde cualquier altura y lado, sale su botón naranja; lejos, no.
 */
describe("T113: el botón de cada compuerta del 2 sale al llegar a ella desde cualquier lado", () => {
  const L = buildLayout(WORLD_SCALE, "nave");
  const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
  const gates = [
    { id: "s2-compuerta-planta", muro: dondeCompuerta(E, COMPUERTAS_S2.find((c) => c.id === "compuerta-planta")!, 0) },
    { id: "s2-submarino", muro: bocaDelPozo(E, 0) },
  ];
  for (const g of gates) {
    const m = L.machines.find((q) => q.id === g.id)!;
    it(`${g.id}: junto a la pared, a menos de ${m.reachM} m de la compuerta por cualquier lado, y por delante hasta ${m.reachM} m en el agua`, () => {
      expect(m.reachM).toBeGreaterThan(0);
      const d = g.muro.dir;
      // Two directions along the wall, square to the gate's axis.
      const a = Math.abs(d.y) < 0.9 ? { x: -d.z, y: 0, z: d.x } : { x: 1, y: 0, z: 0 };
      const la = Math.hypot(a.x, a.y, a.z);
      const u = { x: a.x / la, y: a.y / la, z: a.z / la };
      const v = { x: d.y * u.z - d.z * u.y, y: d.z * u.x - d.x * u.z, z: d.x * u.y - d.y * u.x };
      for (const dentro of [1, 4, 8, 15]) for (const lado of [0, 10, 20, 30]) for (let k = 0; k < 8; k++) {
        const t = (k * Math.PI) / 4;
        const s = Math.min(lado, Math.sqrt(Math.max(0, m.reachM! ** 2 - dentro ** 2)) - 1);
        const p = { x: g.muro.x - d.x * dentro + (u.x * Math.cos(t) + v.x * Math.sin(t)) * s, y: g.muro.y - d.y * dentro + (u.y * Math.cos(t) + v.y * Math.sin(t)) * s, z: g.muro.z - d.z * dentro + (u.z * Math.cos(t) + v.z * Math.sin(t)) * s };
        expect(alcanza(m, p), `${dentro} m dentro, ${s.toFixed(0)} m de lado`).toBe(true);
      }
      // In front of it in the water, up to its reach past the machine; well out in the ship, no button.
      const delante = (k: number) => ({ x: g.muro.x - d.x * k, y: g.muro.y - d.y * k, z: g.muro.z - d.z * k });
      const hasta = Math.hypot(m.x - g.muro.x, m.y - g.muro.y, m.z - g.muro.z) + m.reachM!;
      expect(alcanza(m, delante(hasta - 1))).toBe(true);
      expect(alcanza(m, delante(hasta + 30))).toBe(false);
    });
  }
});
