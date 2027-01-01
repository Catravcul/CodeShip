import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** The simple painted shapes what stands on the war's field is made of (guerra-campo.ts, guerra-guaridas.ts): few triangles, a colour per piece. */
export const pintada = (g: THREE.BufferGeometry, c: number): THREE.BufferGeometry => {
  const s = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(s.attributes)) if (k !== "position") s.deleteAttribute(k);
  const col = new THREE.Color(c);
  const n = s.attributes.position!.count;
  s.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [col.r, col.g, col.b][i % 3]!), 3));
  return s;
};
export const junta = (ps: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  // (Some may be joined pieces already, with normals of their own.)
  for (const p of ps) p.deleteAttribute("normal");
  const g = mergeGeometries(ps)!;
  g.computeVertexNormals();
  return g;
};
export const tronco = (r1: number, r2: number, alto: number, c: number, lados = 4) => pintada(new THREE.CylinderGeometry(r1, r2, alto, lados, 1, true).translate(0, alto / 2, 0), c);
export const mata = (r: number, y: number, x: number, z: number, alto: number, c: number) => pintada(new THREE.IcosahedronGeometry(r, 0).rotateY(x + z).scale(1, alto, 1).translate(x, y, z), c);
export const aguja = (r: number, alto: number, x: number, z: number, giro: number, c: number) => pintada(new THREE.ConeGeometry(r, alto, 5, 1, true).translate(0, alto / 2, 0).rotateZ(giro).translate(x, -0.3, z), c);
/** A conifer: its trunk and three skirts of needles. */
export const pino = (c1: number, c2: number) =>
  junta([tronco(0.22, 0.42, 3, 0x5a4030), ...[0, 1, 2].map((i) => pintada(new THREE.ConeGeometry(2.1 - i * 0.5, 3.4, 6, 1, true).rotateY(i).translate(0, 3 + i * 1.8, 0), i % 2 ? c2 : c1))]);

/** A fan of coral, flat to the current: its foot and its branches. */
export const abanico = (c1: number, c2: number) =>
  junta([tronco(0.18, 0.4, 1.6, c2), ...[-0.9, -0.45, 0, 0.45, 0.9].map((a, i) => pintada(new THREE.ConeGeometry(0.34, 4.6 - Math.abs(a) * 1.4, 4, 1, true).translate(0, 2.4, 0).rotateZ(a).translate(0, 1, 0), i % 2 ? c1 : c2))]);

/** A giant mushroom: its pale foot, its cap, and the light of its gills under it. */
export const seta = (alto: number, r: number, c: number, luz: number) =>
  junta([tronco(r * 0.13, r * 0.24, alto, 0xe6d3c0, 6), pintada(new THREE.SphereGeometry(r, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(0, alto, 0), c), pintada(new THREE.ConeGeometry(r * 0.94, r * 0.3, 9, 1, true).rotateX(Math.PI).translate(0, alto - r * 0.12, 0), luz)]);
/** A cluster of crystals. */
export const cristales = (c1: number, c2: number) => junta([aguja(0.7, 4, 0, 0, 0.05, c1), aguja(0.55, 3, 0.7, 0.3, -0.4, c2), aguja(0.5, 2.6, -0.6, 0.4, 0.45, c1), aguja(0.45, 2.2, 0.1, -0.7, 0.2, c2)]);

/** A tree of the cloud forest: a forked trunk, its flat crown in clumps (`c2`, the lighter ones) and the vines under it. */
export const arbolNiebla = (c: number, c2: number) =>
  junta([
    tronco(0.35, 0.8, 4.6, 0x7a5a3a, 5),
    mata(2.6, 5.6, 0, 0, 0.42, c2),
    ...[0, 1, 2, 3].map((i) => mata(2, 4.8 + (i % 2) * 0.5, Math.sin(i * 1.57 + 0.4) * 2.3, Math.cos(i * 1.57 + 0.4) * 2.3, 0.42, i % 2 ? c2 : c)),
    ...[0, 1, 2, 3].map((i) => pintada(new THREE.ConeGeometry(0.16, 2.4, 3, 1, true).rotateX(Math.PI).translate(Math.sin(i * 1.7) * 2.8, 3.4, Math.cos(i * 1.7) * 2.8), c)),
  ]);
/** Three flowers over their leaves. */
export const flores = (c1: number, c2: number) => junta([mata(0.8, 0.15, 0, 0, 0.4, 0x6fa63a), ...[0, 1, 2].map((i) => mata(0.34, 0.6 + i * 0.14, Math.sin(i * 2.1) * 0.5, Math.cos(i * 2.1) * 0.5, 0.7, i === 1 ? c2 : c1))]);
/** A fern: leaves that open from its middle. */
export const helecho = () => junta([0, 1, 2, 3, 4, 5].map((i) => pintada(new THREE.ConeGeometry(0.28, 1.7, 3, 1, true).scale(1, 1, 0.4).translate(0, 0.8, 0).rotateX(0.9).rotateY(i * 1.047), i % 2 ? 0x6fb03a : 0x8fc64a)));
/** A bank of cloud, low. */
export const nubeBaja = () => junta([mata(2, 0.9, 0, 0, 0.5, 0xffffff), mata(1.5, 0.7, 1.9, 0.4, 0.5, 0xe9f0fc), mata(1.3, 0.7, -1.7, 0.6, 0.5, 0xf6f9ff)]);
/** A flying islet: its crag, its grass, a tree and its fall of water. */
export const islote = () =>
  junta([
    pintada(new THREE.ConeGeometry(4, 5, 7).rotateX(Math.PI).translate(0, 15.5, 0), 0x8f8288),
    pintada(new THREE.CylinderGeometry(4.2, 4, 0.9, 7).translate(0, 18.3, 0), 0x7fb83a),
    tronco(0.3, 0.5, 2.6, 0x7a5a3a).translate(-1.2, 18.6, -0.6), mata(2, 21.6, -1.2, -0.6, 0.5, 0x6fae3a), mata(1.1, 19.2, 1.8, -1, 0.6, 0xb78af0),
    pintada(new THREE.BoxGeometry(1, 8, 0.2).translate(1, 14.6, 3.7), 0xbdf0fa),
  ]);
