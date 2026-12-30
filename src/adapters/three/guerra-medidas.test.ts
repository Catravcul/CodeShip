// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { COMBATE, EDIFICIOS } from "@modules/macrocosmos/data/ejercito";
import { llegaDesdeBase } from "@modules/macrocosmos/domain/catastrofe";
import { AIRE, ANILLOS, MEDIDAS, PARTIDA, PASO_ENTRE_M, RADIO, TALLA_UNIDAD, largoEnCampo, medidaDe } from "@modules/macrocosmos/data/partida";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { edificioPuesto, encaja, tallaEdificio } from "./guerra-modelos";

/** A light model's box, from its file's own header (its last mesh, as `ligero`). */
function caja(id: string): THREE.BufferGeometry {
  const b = gunzipSync(readFileSync(`public/modelos/guerra/${id}.glb.gz`));
  const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  const nodo = j.nodes.filter((n: { mesh?: number }) => n.mesh !== undefined).at(-1);
  const { min, max } = j.accessors[j.meshes[nodo.mesh].primitives[0].attributes.POSITION];
  return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...min), new THREE.Vector3(...max)]);
}

describe("las medidas de los edificios de la guerra (Berón 2026-12-27: sin diferencias notorias de altura ni de área)", () => {
  for (const s of SANTUARIOS_GUERRA)
    for (const e of EDIFICIOS) {
      const id = s.modelos[e.id];
      it(`${s.nombre}: ${e.nombre}${id ? ` (${id})` : ""}`, () => {
        const m = medidaDe(e.papel);
        const g = id ? encaja(caja(id), tallaEdificio(e.id, s.escenario)) : edificioPuesto(e.id, s.escenario);
        g.computeBoundingBox();
        const t = g.boundingBox!.getSize(new THREE.Vector3());
        const alto = t.y + (s.flotaM ?? 0);
        expect(alto).toBeGreaterThanOrEqual(m.altoM * (1 - MEDIDAS.margen));
        expect(alto).toBeLessThanOrEqual(m.altoM + 0.01);
        const lado = Math.max(t.x, t.z);
        const ancho = s.anchosM?.[e.id] ?? m.anchoM;
        expect(lado).toBeLessThanOrEqual(ancho + 0.01);
        expect(lado).toBeGreaterThanOrEqual(ancho * MEDIDAS.delgado);
      });
    }
  it("cada uno cabe en el suelo que ocupa, y dos vecinos no se pisan", () => {
    for (const e of EDIFICIOS) expect(medidaDe(e.papel).anchoM / 2).toBeLessThanOrEqual(RADIO[e.papel]);
    const mayor = Math.max(...Object.values(RADIO));
    const otro = RADIO.recurso;
    const [[n, r], [m, q]] = ANILLOS;
    expect(q - r).toBeGreaterThan(mayor + otro);
    expect(r).toBeGreaterThan(RADIO.principal + mayor);
    for (const [k, d] of [[n, r], [m, q]] as const) expect(2 * d * Math.sin(Math.PI / k)).toBeGreaterThan(mayor + otro);
    // One drawn wider than its ground (its wings, overhead) still leaves a way between it and the widest neighbour.
    for (const s of SANTUARIOS_GUERRA)
      for (const a of Object.values(s.anchosM ?? {})) {
        expect(r - RADIO.principal - a / 2).toBeGreaterThan(PASO_ENTRE_M);
        for (const [k, d] of [[n, r], [m, q]] as const) expect(2 * d * Math.sin(Math.PI / k) - mayor - a / 2).toBeGreaterThan(PASO_ENTRE_M);
      }
    // The way between any two is one everybody on foot passes, as they are drawn (Berón 2026-12-30: «separados para que puedan pasar las unidades»).
    for (const d of [r - RADIO.principal - otro, q - r - mayor - otro, 2 * r * Math.sin(Math.PI / n) - 2 * otro, 2 * q * Math.sin(Math.PI / m) - mayor - otro]) expect(d).toBeGreaterThan(PASO_ENTRE_M);
  });
  it("las unidades resaltan: la gente mide más de un tercio de un edificio, y nadie de los que se reclutan a pie es más alto que uno", () => {
    expect(TALLA_UNIDAD.gente / MEDIDAS.comun.altoM).toBeGreaterThan(1 / 3);
    expect(TALLA_UNIDAD.jefe).toBeLessThan(MEDIDAS.comun.altoM);
    for (const [a, b] of [[TALLA_UNIDAD.gente, TALLA_UNIDAD.maestro], [TALLA_UNIDAD.maestro, TALLA_UNIDAD.jefe]] as const) expect(b / a).toBeGreaterThan(1.4);
    // The animals too: every one bigger than at twice its size, and none as long as a building.
    for (const l of new Set(SANTUARIOS_GUERRA.flatMap((s) => s.habitats.flatMap((h) => h.fauna.map((f) => f.comoM ?? f.largoM))))) {
      expect(largoEnCampo(l), `${l}`).toBeGreaterThan(l * 2);
      expect(largoEnCampo(l), `${l}`).toBeLessThan(MEDIDAS.mayor.anchoM);
    }
  });
  it("las defensas de una base llegan a quien ataca sus edificios: el gigante, detrás de los de fuera; el principal, al lado de los de dentro", () => {
    const pared = RADIO.recurso + AIRE.muro + COMBATE.alcanceM.cuerpo / 2;
    const [r, q] = [ANILLOS[0][1], ANILLOS[1][1]];
    expect(llegaDesdeBase("gigante", { x: 0, z: 0 }, q + pared, 0)).toBe(true);
    expect(RADIO.principal + PARTIDA.defensas.principal!.alcanceM).toBeGreaterThan(Math.hypot(r, pared));
  });
});
