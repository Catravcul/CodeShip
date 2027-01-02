import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { SANTUARIOS_GUERRA } from "@modules/macrocosmos/data/santuarios-guerra";
import { encaja } from "./guerra-modelos";
import { MINI_PROPIO, MinisGuerra } from "./solar-guerra";

describe("los mini de los edificios del Polo", () => {
  it("cada uno es de un edificio que algún santuario lleva a la guerra", () => {
    const usados = SANTUARIOS_GUERRA.flatMap((s) => Object.values(s.modelos));
    for (const id of Object.keys(MINI_PROPIO)) expect(usados, id).toContain(id);
  });
  it("cada edificio de lámina tiene el suyo, y su forma lo distingue de los demás (Berón 2026-12-30)", () => {
    const { modelos } = SANTUARIOS_GUERRA.find((s) => s.escenario === "polo-dragon")!;
    const suyos = Object.entries(modelos).filter(([tipo, id]) => id.startsWith("polo-rts-") && tipo !== "comandante").map(([, id]) => MINI_PROPIO[id]?.forma);
    expect(suyos).not.toContain(undefined);
    expect(new Set(suyos).size).toBe(suyos.length);
  });
  it("vuela sobre su edificio, a la altura y la escala a que se dibuja, y solo mientras se pide", () => {
    const m = new MinisGuerra(2);
    const id = "polo-rts-cultivo";
    const mini = MINI_PROPIO[id]!;
    m.propio(0, 0, id, 100, 5, -40, 0.5);
    m.propio(0, 1, "polo-produccion", 0, 0, 0, 1); // has none
    m.acaba();
    const { mesh } = m.banco(mini.forma);
    expect([mesh.count, m.estelas.count]).toEqual([1, 0]); // (only the krill trails an aurora)
    const M = new THREE.Matrix4();
    mesh.getMatrixAt(0, M);
    const p = new THREE.Vector3().setFromMatrixPosition(M);
    expect([p.x, p.z]).toEqual([100, -40]);
    expect(p.y).toBeCloseTo(5 + mini.y * 0.5, 4);
    m.acaba();
    expect([mesh.count, m.estelas.count]).toEqual([0, 0]);
    m.dispose();
  });
  it("la tela de sus estandartes se encaja con el molde del edificio, no con el suyo", () => {
    const casa = new THREE.BoxGeometry(10, 20, 10).translate(0, 10, 0);
    const tela = new THREE.PlaneGeometry(2, 4).translate(4, 12, 0);
    const g = encaja(tela, { ancho: 5, alto: 100 }, true, casa);
    g.computeBoundingBox();
    expect(g.boundingBox!.min.toArray()).toEqual([1.5, 5, 0]);
    expect(g.boundingBox!.max.toArray()).toEqual([2.5, 7, 0]);
  });
});
