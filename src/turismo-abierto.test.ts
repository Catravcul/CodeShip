import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { TURISMO, type SitioTurismo } from "@modules/transporte/data/santuarios";
import { PISTA, PLANTA, SALA } from "@modules/transporte/data/terminal";
import { enTerminal } from "@modules/transporte/application/plan";
import { floorAt } from "@modules/aerial-sanctuary/domain/walk";
import { terminalEn } from "./adapters/three/terminal-vuelo";
import { Paseo } from "./escena-propia";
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
  it.each(["polo-dragon", "terreno-polar"] as const)("%s: del agua se sube al pontón de la Terminal y a cada parada, por cualquier lado", (id) => {
    const P = new TurismoAbierto(TURISMO[id] as SitioTurismo, () => 0);
    const c = enTerminal(P.sitio.terminal, 0, { ...PLANTA, y: 0 });
    for (const [que, o, r, n] of [["la Terminal", c, PLANTA.r * P.sitio.terminal.k, 24] as const, ...P.plan.paradas.map((q) => [q.nombre, q, 8, 8] as const)]) for (let a = 0; a < n; a++) for (const v of [1.5, 6]) {
      const [s, e] = [Math.sin((a / n) * 2 * Math.PI), Math.cos((a / n) * 2 * Math.PI)];
      const camara = new THREE.PerspectiveCamera();
      const paseo: Paseo = new Paseo(camara, P.sobre({ suelo: () => -40, agua: () => 0 }, () => paseo));
      paseo.y = -1.3;
      paseo.poner(o.x + s * (r + 9), o.z + e * (r + 9), Math.atan2(s, e));
      for (let i = 0; i < (13 / v) * 110 && (paseo.nada || i < 9 || paseo.y < 0.5); i++) paseo.frame(1 / 30, { forward: 1, right: 0, yaw: 0, pitch: 0, velocidad: v, tercera: true });
      expect(paseo.y, `${que}, desde ${a}/${n} a ${v} m/s`).toBeGreaterThan(0.4);
    }
  });
});
