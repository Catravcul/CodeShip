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

  it("lejos (LOD), un bulto por bloque (su propia malla); cerca, las bocanadas", () => {
    nube.lejos = true;
    nube.update(0);
    expect(nube.nucleos.visible).toBe(true);
    expect(nube.nubes.visible).toBe(false);
    const m = new THREE.Matrix4();
    nube.nucleos.getMatrixAt(0, m);
    expect(new THREE.Vector3().setFromMatrixScale(m).x).toBeGreaterThan(0);
    nube.lejos = false;
    nube.update(0);
    expect(nube.nucleos.visible).toBe(false);
    expect(nube.nubes.visible).toBe(true);
    expect(escala(5)).toBeGreaterThan(0);
  });
});

describe("D158 (T116), D159 (T122): la boca abierta llena de rayos y el detalle por distancia", () => {
  const fig = new FiguraMorfologica(DRAGON, { escala: 1 });
  const nube = fig.nube!;
  it("vuela con la boca abierta; colmillos de nube (no de luz) en dos filas, y dentro la luz de la boca y la garganta, que late con el rayo", () => {
    const p = poseVueloDragon(DRAGON, 0, 0, false);
    expect(p.giro["mandibula"]![0]).toBeGreaterThan(0.3);
    fig.aplicar(p, 0);
    const dientes = nube.root.getObjectByName("cuerpo-nube-dientes") as THREE.InstancedMesh;
    const luz = nube.root.getObjectByName("cuerpo-nube-boca") as THREE.Mesh;
    expect(nube.root.getObjectByName("cuerpo-nube-garganta")).toBeTruthy();
    expect(dientes.count).toBe(28);
    // D159: the fangs are of cloud (the puffs' own material), not glowing.
    expect(dientes.material).toBe(nube.nubes.material);
    const t = nube.verDestello(20)!;
    const antes = t - 0.5;
    nube.fijo = antes;
    fig.aplicar(poseVueloDragon(DRAGON, 0, antes, false), antes);
    const apagada = (luz.material as THREE.MeshBasicMaterial).color.getHSL({ h: 0, s: 0, l: 0 }).l;
    expect(apagada).toBeGreaterThan(0.3);
    nube.fijo = t;
    fig.aplicar(poseVueloDragon(DRAGON, 0, t, false), t);
    expect(nube.luzBoca).toBeGreaterThan(0.9);
    expect((luz.material as THREE.MeshBasicMaterial).color.getHSL({ h: 0, s: 0, l: 0 }).l).toBeGreaterThan(apagada);
    nube.verDestello(null);
  });
  it("a media distancia, sin la coliflor (menos triángulos); más lejos, de 36 caras; cerca, todo", () => {
    const tris = () => (nube.nubes.visible ? nube.nubes.count * (nube.nubes.geometry.index ? nube.nubes.geometry.index.count : nube.nubes.geometry.attributes.position!.count) / 3 : 0) + (nube.nucleos.visible ? nube.nucleos.count * 20 : 0);
    nube.detalle = "cerca";
    nube.update(0);
    const cerca = tris();
    expect(cerca).toBeGreaterThan(90_000);
    expect(cerca).toBeLessThan(115_000);
    nube.detalle = "medio";
    nube.update(0);
    expect(tris()).toBeLessThan(cerca * 0.7);
    nube.detalle = "tosco";
    nube.update(0);
    expect(tris()).toBeLessThan(cerca * 0.35);
    nube.detalle = "lejos";
    nube.update(0);
    expect(tris()).toBeLessThan(3000);
    // Every drawn puff of the middle detail has its place (no zero-size slots sent).
    nube.detalle = "medio";
    nube.update(0);
    const m = new THREE.Matrix4();
    for (let i = 0; i < nube.nubes.count; i++) {
      nube.nubes.getMatrixAt(i, m);
      expect(new THREE.Vector3().setFromMatrixScale(m).x).toBeGreaterThan(0);
    }
  });
});
