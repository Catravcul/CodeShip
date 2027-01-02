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

// ── The prehistoric clouds: plants of the Carboniferous (aerial-sanctuary/data/prehistorico.ts) ──

/** A frond that arches out from (0, `y`, 0) at the turn `a`: two flat stretches, the second hanging. */
const fronde = (y: number, a: number, l: number, ancho: number, c: number, c2: number): THREE.BufferGeometry[] => {
  const hoja = (l1: number, w1: number, w2: number, k: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-w1, 0, 0, w1, 0, 0, 0, w1 * 0.5, 0, -w2, 0, l1, w2, 0, l1, 0, w2 * 0.5, l1], 3));
    // (Seen from above and from below: a roof of two sides, and its back.)
    g.setIndex([0, 3, 2, 3, 5, 2, 2, 5, 1, 5, 4, 1, 0, 1, 3, 1, 4, 3]);
    return pintada(g, k);
  };
  return [hoja(l * 0.55, ancho * 0.55, ancho, c).rotateX(-0.35).rotateY(a).translate(0, y, 0), hoja(l * 0.55, ancho, ancho * 0.12, c2).rotateX(0.62).translate(0, l * 0.55 * Math.sin(0.35), l * 0.55 * Math.cos(0.35)).rotateY(a).translate(0, y, 0)];
};
/** A tree fern (Psaronius), so tall: its trunk in a mantle of roots, a crown of fronds and its young ones still curled. */
export const helechoArboreo = (alto: number, n = 9, c = 0x4f9a34, c2 = 0x86c24a) =>
  junta([
    tronco(alto * 0.035, alto * 0.08, alto * 0.8, 0x5a4030, 6),
    ...Array.from({ length: n }, (_, i) => fronde(alto * (0.79 + (i % 2) * 0.03), (i / n) * 6.283, alto * (0.52 - (i % 3) * 0.05), alto * 0.065, i % 2 ? c : c2, i % 2 ? c2 : c)).flat(),
    ...[0, 1, 2].map((i) => pintada(new THREE.TorusGeometry(alto * 0.045, alto * 0.014, 4, 7, 4.9).rotateY(i * 2.1).translate(Math.sin(i * 2.1) * alto * 0.04, alto * 0.93, Math.cos(i * 2.1) * alto * 0.04), 0xa6d468)),
  ]);
/** A seed fern (Medullosa), low and wide. */
export const helechoBajo = (alto: number) => helechoArboreo(alto, 7, 0x6fae3a, 0xa2cf5a);
/** A scale tree (Lepidodendron): a pole in rings of diamonds, and a crown that forks and forks again. */
export const arbolEscamas = (alto: number) =>
  junta([
    ...[0, 1, 2, 3].map((i) => pintada(new THREE.CylinderGeometry(alto * (0.034 - i * 0.003), alto * (0.037 - i * 0.003) + (i ? 0 : alto * 0.03), alto * 0.18, 6, 1, true).rotateY(i * 0.52).translate(0, alto * (0.09 + i * 0.18), 0), i % 2 ? 0x7d7258 : 0x62583f)),
    ...[0, 1, 2, 3].flatMap((i) => {
      const a = i * 1.571 + 0.4;
      const [x, z] = [Math.sin(a), Math.cos(a)];
      return [
        pintada(new THREE.CylinderGeometry(alto * 0.01, alto * 0.02, alto * 0.24, 4, 1, true).translate(0, alto * 0.12, 0).rotateX(0.75).rotateY(a).translate(0, alto * 0.7, 0), 0x6f6450),
        mata(alto * 0.1, alto * (0.9 + (i % 2) * 0.05), x * alto * 0.17, z * alto * 0.17, 0.75, i % 2 ? 0x5f9638 : 0x7fb24a),
        pintada(new THREE.ConeGeometry(alto * 0.014, alto * 0.06, 4).rotateX(Math.PI).translate(x * alto * 0.22, alto * 0.82, z * alto * 0.22), 0x9a6a3a),
      ];
    }),
    mata(alto * 0.1, alto * 0.97, 0, 0, 0.75, 0x8fc050),
  ]);
/** A Sigillaria: a straight pole that forks once, each end with its plume of long leaves. */
export const arbolSellos = (alto: number) =>
  junta([
    tronco(alto * 0.04, alto * 0.065, alto * 0.66, 0x8a7a5e, 6),
    ...[-1, 1].flatMap((s) => [
      pintada(new THREE.CylinderGeometry(alto * 0.028, alto * 0.036, alto * 0.2, 5, 1, true).translate(0, alto * 0.1, 0).rotateZ(-s * 0.35).translate(0, alto * 0.64, 0), 0x7a6b50),
      ...Array.from({ length: 7 }, (_, i) => pintada(new THREE.ConeGeometry(alto * 0.018, alto * 0.22, 3, 1, true).translate(0, alto * 0.11, 0).rotateX(i < 2 ? 0.15 : 0.95).rotateY(i * 1.05 + s).translate(s * alto * 0.07, alto * 0.82, 0), i % 2 ? 0x6fa83c : 0x94c455)),
    ]),
  ]);
/** A giant horsetail (Calamites): a jointed green cane with its rings of needles, and a cone on top. */
export const colaCaballo = (alto: number, verde = 0x6fb04a) =>
  junta([
    tronco(alto * 0.016, alto * 0.034, alto * 0.94, verde, 5),
    ...[0.22, 0.38, 0.53, 0.67, 0.79, 0.9].map((k, i) => pintada(new THREE.ConeGeometry(alto * (0.13 - i * 0.016), alto * 0.07, 7, 1, true).rotateX(Math.PI).translate(0, alto * k, 0), i % 2 ? 0x8fcf5a : 0x5f9f3c)),
    mata(alto * 0.03, alto * 0.97, 0, 0, 2, 0xb08a4a),
  ]);

// ── Hell Creek and the Amazon (earth-medium/data/cretacico.ts, docs/design/selva-amazonica.md) ──
/** A redwood of the Cretaceous, so tall: a red pole with a flared foot and a narrow crown in tiers. */
export const secuoya = (alto: number, c = 0x2f6a3a, c2 = 0x4f8a48) =>
  junta([
    tronco(alto * 0.022, alto * 0.06, alto * 0.55, 0x8a4a30, 7),
    ...[0, 1, 2, 3].map((i) => pintada(new THREE.ConeGeometry(alto * (0.15 - i * 0.028), alto * 0.27, 7, 1, true).rotateY(i * 0.7).translate(0, alto * (0.46 + i * 0.15), 0), i % 2 ? c2 : c)),
  ]);
/** An umbrella conifer (Araucaria): a bare pole and flat tiers of boughs at its top. */
export const araucaria = (alto: number) =>
  junta([tronco(alto * 0.025, alto * 0.045, alto * 0.86, 0x6a5444, 6), ...[0, 1, 2].map((i) => pintada(new THREE.CylinderGeometry(alto * (0.2 - i * 0.045), alto * (0.1 - i * 0.02), alto * 0.075, 8).rotateY(i).translate(0, alto * (0.72 + i * 0.1), 0), i % 2 ? 0x5f8a44 : 0x3f6a3a))]);
/** A magnolia in flower: a low forked tree, its dark leaves and its big pale flowers. */
export const magnolia = (alto: number, flor = 0xf9dfe8, flor2 = 0xe89ab8) =>
  junta([
    tronco(alto * 0.04, alto * 0.07, alto * 0.5, 0x6b5648, 5),
    ...[0, 1, 2].map((i) => mata(alto * 0.25, alto * (0.6 + i * 0.1), Math.sin(i * 2.1) * alto * 0.19, Math.cos(i * 2.1) * alto * 0.19, 0.72, i % 2 ? 0x4f8a3e : 0x3a7038)),
    ...Array.from({ length: 11 }, (_, i) => mata(alto * 0.065, alto * (0.6 + (i % 4) * 0.095), Math.sin(i * 2.4) * alto * (0.34 - (i % 4) * 0.045), Math.cos(i * 2.4) * alto * (0.34 - (i % 4) * 0.045), 0.7, i % 3 ? flor : flor2)),
  ]);
/** A cycad: a stout foot in scales and a crown of stiff fronds, with its cone. */
export const cicada = (alto: number) => junta([helechoArboreo(alto, 8, 0x3f7f34, 0x6faa40), tronco(alto * 0.13, alto * 0.17, alto * 0.72, 0x5a4634, 7), mata(alto * 0.07, alto * 0.98, 0, 0, 1.8, 0xd8943a)]);
/** A kapok (Ceiba pentandra): its pale trunk on buttresses and its wide flat crown over the others. */
export const ceiba = (alto: number) =>
  junta([
    tronco(alto * 0.035, alto * 0.05, alto * 0.8, 0xb8ae92, 7),
    ...Array.from({ length: 6 }, (_, i) => pintada(new THREE.ConeGeometry(alto * 0.1, alto * 0.24, 3, 1, true).scale(0.22, 1, 1).translate(0, alto * 0.12, alto * 0.04).rotateY(i * 1.047), i % 2 ? 0xa89c80 : 0xc4baa0)),
    mata(alto * 0.25, alto * 0.9, 0, 0, 0.34, 0x4f8a34),
    ...[0, 1, 2, 3].map((i) => mata(alto * 0.19, alto * (0.82 + (i % 2) * 0.05), Math.sin(i * 1.571) * alto * 0.24, Math.cos(i * 1.571) * alto * 0.24, 0.36, i % 2 ? 0x3a7030 : 0x62a03c)),
  ]);
/** A feather palm of several stems (açaí). */
export const acai = (alto: number) => junta([0, 1, 2].map((i) => helechoArboreo(alto * (1 - i * 0.16), 6, 0x3a8a34, 0x6fb044).rotateZ((i - 1) * 0.12).rotateY(i * 2.1)));
/** A heliconia: broad leaves straight from the ground and a hanging spike of orange bracts. */
export const heliconia = () =>
  junta([
    ...[0, 1, 2, 3, 4].map((i) => pintada(new THREE.ConeGeometry(0.42, 2.6, 4, 1, true).scale(1, 1, 0.25).translate(0, 1.3, 0).rotateX(0.5).rotateY(i * 1.257), i % 2 ? 0x3f9a34 : 0x63b544)),
    ...[0, 1, 2].map((i) => mata(0.24, 1.3 + i * 0.42, i % 2 ? 0.14 : -0.14, 0.2, 0.9, i % 2 ? 0xe8442a : 0xf5952c)),
  ]);
/** A pad of the giant waterlily (Victoria amazonica): its upturned red rim, and a flower now and then. */
export const victoriaRegia = () =>
  junta([pintada(new THREE.CylinderGeometry(1.5, 1.35, 0.26, 12).translate(0, 0.14, 0), 0xa8505a), pintada(new THREE.CylinderGeometry(1.4, 1.4, 0.04, 12).translate(0, 0.26, 0), 0x6fbf3e), mata(0.36, 0.42, 1.9, 0.5, 0.7, 0xfbeef2)]);

/** The brown cones of the meadow: spikes that come straight out of the ground. */
export const conosPardos = () => junta([0, 1, 2].flatMap((i) => [tronco(0.09, 0.13, 1 + i * 0.35, 0x8a9a4a).translate(Math.sin(i * 2.1) * 0.6, 0, Math.cos(i * 2.1) * 0.6), mata(0.26, 1.35 + i * 0.35, Math.sin(i * 2.1) * 0.6, Math.cos(i * 2.1) * 0.6, 2.1, i % 2 ? 0xa8703a : 0xc08a4a)]));
