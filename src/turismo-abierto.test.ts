import { describe, expect, it } from "vitest";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { TURISMO, type SitioTurismo } from "@modules/transporte/data/santuarios";
import { PISTA, PLANTA, SALA } from "@modules/transporte/data/terminal";
import { enTerminal } from "@modules/transporte/application/plan";
import { floorAt } from "@modules/aerial-sanctuary/domain/walk";
import { terminalEn } from "./adapters/three/terminal-vuelo";
import { TurismoAbierto } from "./turismo-abierto";

const A_PIE = { nada: false, volando: false } as const;
describe("la Terminal de los mundos abiertos, pisable (docs/design/turismo-abierto.md)", () => {
  it.each(["tierra", "agua", "nube", "roca"] as const)("sobre %s: su suelo es entero y liso de punta a punta", (b) => {
    const s = new Solidos(terminalEn(1, b).attributes.position!.array, undefined, 110);
    for (let a = 0; a < 24; a++) for (const r of [0.3, 0.6, 0.9]) {
      const g = s.suelo(PLANTA.x + Math.cos(a) * PLANTA.r * r, PLANTA.z + Math.sin(a) * PLANTA.r * r, 0.3);
      if (g === "pared") continue;
      expect(g).toBeGreaterThan(-0.1);
      expect(g).toBeLessThan(0.7);
    }
  });
  const T = new TurismoAbierto(TURISMO.reino as SitioTurismo, () => 0);
  const en = (x: number, z: number) => enTerminal(T.sitio.terminal, T.plan.y, { x, y: 0.1, z });
  it("se entra andando por la puerta de la sala, y no por su pared", () => {
    for (let z = 20; z > SALA.z; z -= 0.5) {
      const p = en(SALA.x, z);
      const g = T.pisa(p.x, p.z, { ...p, ...A_PIE });
      expect(typeof g, `z ${z}`).toBe("number");
    }
    const muro = en(SALA.x + 20, SALA.z + SALA.rz - 0.2);
    expect(T.pisa(muro.x, muro.z, { ...muro, ...A_PIE })).toBe("pared");
  });
  it("a nado no se atraviesa: ni el suelo bajando, ni la pared de lado; por encima, libre", () => {
    const o = en(PISTA.x, PISTA.z);
    const baja = T.frena({ x: o.x, y: o.y + 3, z: o.z }, { x: o.x, y: o.y - 1, z: o.z }, 1);
    expect(baja.y).toBeGreaterThan(T.plan.y + 1);
    const [fuera, dentro] = [en(SALA.x + 20, SALA.z + SALA.rz + 4), en(SALA.x + 20, SALA.z + SALA.rz - 0.2)];
    const q = T.frena({ ...fuera, y: fuera.y + 1.2 }, { ...dentro, y: dentro.y + 1.2 }, 1);
    expect(Math.hypot(q.x - dentro.x, q.z - dentro.z)).toBeGreaterThan(1);
    const alto = { x: o.x, y: o.y + 60, z: o.z };
    expect(T.frena(alto, { ...alto, x: alto.x + 2 }, 1)).toEqual({ ...alto, x: alto.x + 2 });
  });
  it("en cajas: el mismo suelo, y la puerta libre", () => {
    const { floors, solids } = T.cajas("turismo");
    const w = { floors, solids, waters: [] };
    for (let z = 20; z > SALA.z; z -= 0.5) {
      const p = en(SALA.x, z);
      expect(floorAt(w, p.x, p.y, p.z), `z ${z}`).toBeDefined();
      expect(solids.some((s) => p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 && s.y0 < p.y + 1.6 && s.y1 > p.y + 0.3), `puerta, z ${z}`).toBe(false);
    }
    const muro = en(SALA.x + 20, SALA.z + SALA.rz - 0.2);
    expect(solids.some((s) => muro.x > s.x0 && muro.x < s.x1 && muro.z > s.z0 && muro.z < s.z1 && s.y0 < muro.y + 1.6)).toBe(true);
    expect(solids.length).toBeLessThan(6000);
  });
});
