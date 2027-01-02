import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { DragonHieloVista } from "./adapters/three/dragon-hielo";
import { dragonHieloEn, ALTO_POSADO_M, ESFERA_MORSA, rondaDragonPolo } from "@modules/polo/data/dragon-hielo";
import { arbolesPolo } from "@modules/polo/data/arboles-polo";
import { EMBLEMA_POLO, GUARDIAN_POLO } from "@modules/polo/application/personajes";
import { enLaEstela, guardiaDe } from "@modules/fauna/application/guardias";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { staffPlaces, wayBetween } from "@modules/sanctuary-one/data/jornada";
import type { S1Layout } from "@modules/sanctuary-one/data/layout";

describe("el dragón de hielo, como lo dibuja su escena", () => {
  it("dragonHieloEn: la raíz de sus alas y, sentado, el morro y la punta de la cola donde los del dibujo", () => {
    const R = rondaDragonPolo();
    const d = new DragonHieloVista(R);
    expect(d.vista.altoPosado).toBeCloseTo(ALTO_POSADO_M, -1);
    const v = new THREE.Vector3();
    const lejosDe = (hueso: string, p: { x: number; y: number; z: number }) => d.vista.root.getObjectByName(hueso)!.getWorldPosition(v).distanceTo(p as THREE.Vector3);
    for (const t of [100, 500, 540, 600, 700]) {
      d.update(t);
      d.root.updateMatrixWorld(true);
      const q = dragonHieloEn(R, t);
      expect(d.vista.root.position.distanceTo(q.en as THREE.Vector3), `t = ${t}`).toBeLessThan(2);
      if (t !== 600) continue;
      expect(lejosDe("hocico", q.puntos[0]!)).toBeLessThan(20);
      expect(lejosDe("cola-7", q.puntos[12]!)).toBeLessThan(20);
    }
  });
  it("ni el dragón ni la morsa tocan la esfera donde nace la siguiente", () => {
    const g = guardiaDe(GUARDIAN_POLO.id);
    const morsa = enLaEstela(EMBLEMA_POLO.id);
    const E = ESFERA_MORSA;
    for (let i = 0; i < 900; i++) {
      const t = (i * g.cicloS) / 300;
      for (const b of [...g.cuerpo(t).map((q) => ({ ...q, r: g.grosor! })), ...morsa.cuerpo(t)]) expect(Math.hypot(b.x - E.x, b.y - E.y, b.z - E.z) - b.r).toBeGreaterThan(E.r + 30);
    }
  });
});

describe("los humanos del polo, en sus edificios-árbol", () => {
  it("cada uno tiene su sitio en un piso para cada momento del día, y va de uno a otro en alfombra", () => {
    const L: S1Layout = { ...arbolesPolo().TL, start: { x: 0, y: 0, z: 0, yaw: 0 } };
    const areas = new Set(L.areas.map((a) => a.id));
    for (const dia of [0, 1]) {
      const planes = staffPlaces(L, dia);
      expect([...planes.keys()].sort()).toEqual([...STAFF].sort());
      for (const [quien, plan] of planes)
        for (const [acto, p] of Object.entries(plan)) {
          expect(areas.has(p.area), `${quien}: ${acto}`).toBe(true);
          expect(p.y, `${quien}: ${acto}`).toBeGreaterThan(5);
        }
      const p = [...planes.values()][0]!;
      const way = wayBetween(L, p.dormir, p.desayuno);
      expect(way.some((q) => q.fly)).toBe(true);
      expect(Math.min(...way.map((q) => q.y)), "nunca por el mar").toBeGreaterThan(5);
    }
  });
});
