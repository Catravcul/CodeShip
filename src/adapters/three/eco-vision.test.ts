import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { blancoDeSer, cuerpoDeObjeto, cuerposInstanciados, muestrearInstancias, muestrearSuperficie } from "./eco-vision";

describe("Ecovisión sobre el cuerpo (H6)", () => {
  it("los puntos caen sobre la superficie de la malla (con su posición y su escala), no en una esfera en medio", () => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1), new THREE.MeshBasicMaterial());
    g.add(m);
    g.position.set(10, 0, 0);
    g.scale.setScalar(2);
    const pts: [number, number, number][] = [];
    muestrearSuperficie(g, 300, (x, y, z) => pts.push([x, y, z]));
    expect(pts.length).toBeGreaterThan(280);
    for (const [x, y, z] of pts) {
      const lx = (x - 10) / 2;
      const ly = y / 2;
      const lz = z / 2;
      // Dentro de la caja y en una de sus caras.
      expect(Math.abs(lx)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.abs(ly)).toBeLessThanOrEqual(2 + 1e-6);
      expect(Math.abs(lz)).toBeLessThanOrEqual(0.5 + 1e-6);
      const cara = Math.abs(Math.abs(lx) - 1) < 1e-4 || Math.abs(Math.abs(ly) - 2) < 1e-4 || Math.abs(Math.abs(lz) - 0.5) < 1e-4;
      expect(cara).toBe(true);
    }
    // Repartidos por toda la altura (no amontonados en el centro).
    const ys = pts.map((p) => p[1]);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(6);
  });
});

describe("Ecovisión en todas partes (2026-12-16)", () => {
  it("un ser con su malla la pasa al eco; un animal sin ella, el elipsoide de su largo real sobre el suelo; en un rebaño, nada aparte", () => {
    const obj = new THREE.Group();
    expect(blancoDeSer({ x: 1, y: 2, z: 3, clase: "animal", largo: 40, objeto: obj })).toMatchObject({ objeto: obj, largo: 40 });
    expect(blancoDeSer({ x: 0, y: 0, z: 0, clase: "persona" })).toMatchObject({ humano: true, largo: 1.7 });
    // Un oso ×2 (5 m): su elipsoide de 5 m con el centro sobre sus pies, no 1,2 m dentro de su cuerpo.
    expect(blancoDeSer({ x: 0, y: 10, z: 0, clase: "animal", largo: 5 })).toMatchObject({ largo: 5, y: 10 + 5 / 6 });
    expect(blancoDeSer({ x: 0, y: 10, z: 0, clase: "animal", largo: 5 }, true)).toBeUndefined();
  });

  it("los puntos caen sobre cada copia de un rebaño instanciado a su alcance; las escondidas (escala 0) y las lejanas, nada", () => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 3);
    m.userData = { category: "animal" };
    const M = new THREE.Matrix4();
    m.setMatrixAt(0, M.compose(new THREE.Vector3(5, 1, 0), new THREE.Quaternion(), new THREE.Vector3(2, 2, 4)));
    m.setMatrixAt(1, M.makeScale(0, 0, 0));
    m.setMatrixAt(2, M.makeTranslation(900, 0, 0));
    const pts: [number, number, number][] = [];
    let paso = 0;
    muestrearInstancias([m], new THREE.Vector3(0, 1, 0), 100, 5000, 0.3, (p) => (paso = p), (x, y, z) => pts.push([x, y, z]));
    // La caja de 2 × 2 × 4 m: 40 m² a un punto cada 0,3 m.
    expect(pts.length).toBeGreaterThan(400);
    expect(paso).toBeCloseTo(0.3, 1);
    for (const [x, y, z] of pts) {
      expect(Math.abs(x - 5)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.abs(y - 1)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.abs(z)).toBeLessThanOrEqual(2 + 1e-6);
    }
    expect(cuerposInstanciados(m)).toEqual([m]);
    // Con un tope, se separan (y el paso crece).
    const pocos: number[] = [];
    muestrearInstancias([m], new THREE.Vector3(0, 1, 0), 100, 50, 0.3, (p) => (paso = p), (x) => pocos.push(x));
    expect(pocos.length).toBeLessThanOrEqual(52);
    expect(paso).toBeGreaterThan(0.8);
  });

  it("un colosal fuera de la lista de seres: su sitio y su largo, de su caja en el mundo", () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(30, 4, 2), new THREE.MeshBasicMaterial()));
    g.position.set(100, 5, 0);
    expect(cuerpoDeObjeto(g)).toMatchObject({ x: 100, y: 5, z: 0, largo: 30, objeto: g });
    g.visible = false;
    expect(cuerpoDeObjeto(g)).toBeUndefined();
  });

  it("en una nube de bolas instanciadas (el dragón), el eco cae en las copias y no dentro de otra bola (no se vería)", () => {
    const g = new THREE.Group();
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial(), 10);
    for (let i = 0; i < 10; i++) m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(i * 1.2, 0, 0), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
    g.add(m);
    const pts: { x: number; a?: { i: number } }[] = [];
    muestrearSuperficie(g, 600, (x, y, z, a) => {
      pts.push({ x, ...(a ? { a } : {}) });
      for (let i = 0; i < 10; i++) if (a && a.i !== i) expect(Math.hypot(x - i * 1.2, y, z)).toBeGreaterThan(0.95);
    });
    expect(pts.length).toBeGreaterThan(500);
    // Anclados a su copia (siguen a la nube cuando se mueve).
    expect(pts.every((q) => q.a && q.a.i >= 0 && q.a.i < 10)).toBe(true);
  });
});
