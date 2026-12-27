import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COMANDANTE } from "@modules/macrocosmos/data/mapa";

/**
 * THE KEY PLACES' WATER COMMANDER, MEANWHILE (docs/design/macrocosmos.md §7.1): a tree of water on its lake, by code, until
 * the light model of BIO-001's small form (`COMANDANTE.modelo`, data/mapa.ts) arrives, and if it cannot.
 */
export function comandanteAgua(): THREE.BufferGeometry {
  const { radioM: R, altoM: A } = COMANDANTE;
  const partes: THREE.BufferGeometry[] = [];
  const pon = (g0: THREE.BufferGeometry, color: number): void => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
    const c = new THREE.Color(color);
    const n = g.attributes.position!.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    partes.push(g);
  };
  pon(new THREE.CylinderGeometry(R, R, 0.8, 28).translate(0, 0.4, 0), 0x2f8fd0);
  pon(new THREE.CylinderGeometry(R * 0.7, R * 0.7, 0.3, 24).translate(0, 0.95, 0), 0x55b7e6);
  // Threads of water that climb, twined, and open into the crown.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const curva = new THREE.CatmullRomCurve3([[R * 0.42, 0], [R * 0.2, 0.22], [R * 0.13, 0.42], [R * 0.3, 0.62], [R * 0.72, 0.78]].map(([r, h], k) => new THREE.Vector3(Math.cos(a + k * 0.7) * r!, h! * A, Math.sin(a + k * 0.7) * r!)));
    pon(new THREE.TubeGeometry(curva, 10, 1.5, 5), i % 2 ? 0x4fc3ec : 0x2f9fd8);
    const fin = curva.getPoint(1);
    pon(new THREE.IcosahedronGeometry(R * 0.36, 1).scale(1, 0.62, 1).translate(fin.x, fin.y + 1.5, fin.z), i % 2 ? 0x8fe0ff : 0x6fd2f6);
  }
  pon(new THREE.IcosahedronGeometry(R * 0.5, 1).scale(1, 0.7, 1).translate(0, A * 0.86, 0), 0xb4efff);
  const g = mergeGeometries(partes)!;
  g.computeVertexNormals();
  return g;
}
