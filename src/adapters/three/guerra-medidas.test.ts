// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { EDIFICIOS } from "@modules/macrocosmos/data/ejercito";
import { ANILLOS, MEDIDAS, RADIO, medidaDe } from "@modules/macrocosmos/data/partida";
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
        expect(r - RADIO.principal - a / 2).toBeGreaterThan(4);
        expect(q - r - mayor - a / 2).toBeGreaterThan(1.5); // (a colossal behind it, on the other ring: 2.5 for the rest)
        for (const [k, d] of [[n, r], [m, q]] as const) expect(2 * d * Math.sin(Math.PI / k) - mayor - a / 2).toBeGreaterThan(4);
      }
  });
});
