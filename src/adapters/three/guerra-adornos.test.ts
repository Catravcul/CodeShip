// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
// @ts-expect-error: node's, in a test only (the project has no @types/node)
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { sitiosPuestos } from "./guerra-modelos";

interface Nodo { readonly name: string; readonly mesh?: number; readonly translation?: readonly [number, number, number]; readonly scale?: readonly [number, number, number] }
function nodos(id: string): readonly Nodo[] {
  const b = gunzipSync(readFileSync(`public/modelos/guerra/${id}.glb.gz`));
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()).nodes;
}
const MODELOS = [...new Set(SANTUARIOS_GUERRA.flatMap((s) => Object.values(s.modelos)))];

describe("lo que cambia en un edificio según el mapa y el bando", () => {
  it.each(MODELOS)("%s: si lleva minis, van aparte y cada uno tiene su sitio", (id) => {
    const ns = nodos(id);
    const sitios = ns.filter((n) => n.name.startsWith(`${id}-sitio-`));
    expect(sitios.length > 0).toBe(ns.some((n) => n.name === `${id}-mini`));
    for (const s of sitios) expect(Math.min(...s.scale!)).toBeGreaterThan(5);
    // (the building is the last mesh: `ligero`)
    expect(ns.filter((n) => n.mesh !== undefined).at(-1)!.name).toBe(id);
  });
  it("los que tienen árbol de agua, árbol de luz o pareja en su lámina los llevan", () => {
    const n = (id: string) => nodos(id).filter((q) => q.name.includes("-sitio-")).length;
    for (const id of ["sab-002", "sab-005", "sab-006", "abismo-maestro", "abismo-cultivo", "abismo-residencias", "abismo-ciencias"]) expect(n(id), id).toBe(1);
    for (const id of ["maestro", "residencias", "entrenamiento", "ciencias", "convivencia", "alimentacion", "cultivo"]) expect(n(`oasis-${id}`), id).toBe(2);
  });
  it("los estandartes de la Sabana van en su tela, que toma el color del jugador (Berón 2026-12-30)", () => {
    for (const id of ["sab-001", "sab-002", "sab-005"]) expect(nodos(id).some((n) => n.name === `${id}-tela`), id).toBe(true);
  });
  it("un sitio va con su edificio al ponerlo a su talla", () => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-10, 2, 0), new THREE.Vector3(30, 42, 20)]);
    expect(sitiosPuestos([{ x: 10, y: 12, z: 10, alto: 8, ancho: 4 }], g, 0.5)).toEqual([{ x: 0, y: 5, z: 0, alto: 4, ancho: 2 }]);
  });
});
