import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { DRAGON, poseVueloDragon } from "@modules/fauna/data/morfologia/dragon";
import { FiguraMorfologica } from "./morfologia";
import { CAMINOS } from "./cuerpo-nube";

/** D149 (T114): the dragon drawn as a cloud with lightning (cuerpo-nube.ts), checked without a GPU. */
describe("el dragón de nubes eléctrico (D149, T114)", () => {
  const fig = new FiguraMorfologica(DRAGON, { escala: 1 });
  const nube = fig.nube!;
  const escala = (i: number) => {
    const m = new THREE.Matrix4();
    nube.nubes.getMatrixAt(i, m);
    return new THREE.Vector3().setFromMatrixScale(m).x;
  };
  const centro = (i: number) => {
    const m = new THREE.Matrix4();
    nube.nubes.getMatrixAt(i, m);
    return new THREE.Vector3().setFromMatrixPosition(m);
  };

  it("es de nube: sus bloques no se dibujan; una malla de bocanadas (una llamada), barata", () => {
    expect(nube).toBeDefined();
    expect(fig.mallas.every((m) => !m.visible)).toBe(true);
    expect(nube.nubes.count).toBeGreaterThan(600);
    expect(nube.nubes.count).toBeLessThanOrEqual(1500);
  });

  it("los caminos de sus rayos van por huesos que tiene", () => {
    const ids = new Set(DRAGON.esqueleto.map((h) => h.id));
    for (const [a, b] of CAMINOS) {
      expect(ids.has(a), a).toBe(true);
      expect(ids.has(b), b).toBe(true);
    }
  });

  it("las bocanadas siguen su esqueleto al aletear", () => {
    const n = nube.nubes.count;
    fig.aplicar(poseVueloDragon(DRAGON, 0.6, 0, true), 0);
    const arriba = Array.from({ length: n }, (_, i) => centro(i));
    fig.aplicar(poseVueloDragon(DRAGON, -0.6, 0, true), 0);
    const movidas = arriba.filter((p, i) => p.distanceTo(centro(i)) > 0.05).length;
    expect(movidas).toBeGreaterThan(100);
    // The whole cloud stays round the body (no puff flies off): within its span.
    for (let i = 0; i < n; i++) expect(centro(i).length()).toBeLessThan(2.5);
  });

  it("un destello: rayos de luz por dentro y la nube alumbrada; luego se apaga", () => {
    const t = nube.verDestello(10)!;
    expect(t).toBeGreaterThanOrEqual(10);
    fig.aplicar(poseVueloDragon(DRAGON, 0, t, false), t);
    expect(nube.destello?.brillo).toBeGreaterThan(0.9);
    const chispas = nube.root.children.find((c) => c instanceof THREE.InstancedMesh && c.count > 24) as THREE.InstancedMesh | undefined;
    expect(chispas).toBeDefined(); // whiskers (24 bars) and the bolts
    nube.verDestello(null);
    fig.aplicar(poseVueloDragon(DRAGON, 0, t + 1, false), t + 1);
    expect(nube.destello).toBeNull();
  });

  it("lejos (LOD), un bulto por bloque; cerca, las bocanadas", () => {
    nube.lejos = true;
    nube.update(0);
    const nucleos = fig.mallas.length - 8;
    expect(escala(0)).toBeGreaterThan(0);
    expect(escala(nucleos + 5)).toBe(0);
    nube.lejos = false;
    nube.update(0);
    expect(escala(0)).toBe(0);
    expect(escala(nucleos + 5)).toBeGreaterThan(0);
  });
});
