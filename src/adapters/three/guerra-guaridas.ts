import * as THREE from "three";
import { arbolEscamas, ceiba, cicada, cristales, helechoArboreo, helechoBajo, junta, magnolia, mata, pintada, secuoya, seta, tronco, victoriaRegia } from "./guerra-formas";

/**
 * THE LANDMARK OF EACH ABOMINATION'S LAIR (Berón 2026-12-31: «se crean hábitats especiales para las abominaciones en los
 * mapas»; docs/design/macrocosmos.md §7.1b): what stands on its core, from the plants its abomination is made of
 * (data/abominaciones.ts). They fit in the core, 8 m round (what is above a person's head may go farther), and look to the
 * camera, which is at +z. Fiction, our proposal.
 */
const TAU = Math.PI * 2;
/** `n` pieces round a circle: each at (x, z), at its turn. */
const corro = (n: number, r: number, de: (a: number, x: number, z: number, i: number) => THREE.BufferGeometry[]): THREE.BufferGeometry[] =>
  Array.from({ length: n }, (_, i) => (i / n) * TAU).flatMap((a, i) => de(a, Math.sin(a) * r, Math.cos(a) * r, i));
/** A bar from one point to another. */
const barra = (a: readonly [number, number, number], b: readonly [number, number, number], r1: number, r2: number, c: number, lados = 5): THREE.BufferGeometry => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const g = new THREE.CylinderGeometry(r2, r1, p.distanceTo(q), lados, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
  return pintada(g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2), c);
};

/** A baobab, so tall: a bottle of a trunk and few leaves on thick boughs. */
export const baobab = (alto: number): THREE.BufferGeometry =>
  junta([
    tronco(alto * 0.17, alto * 0.3, alto * 0.75, 0x9a7f66, 8),
    ...corro(5, alto * 0.45, (_a, x, z, i) => [barra([x * 0.2, alto * 0.7, z * 0.2], [x, alto * (0.95 + (i % 2) * 0.1), z], alto * 0.07, alto * 0.03, 0x8a6f58), mata(alto * 0.2, alto * (1 + (i % 2) * 0.1), x, z, 0.5, i % 2 ? 0x7d8d3e : 0x6d8037)]),
  ]);

/** A sea lily, so tall: its stalk and its crown of feathered arms. */
export const lirio = (alto: number, tallo: number, brazos: number): THREE.BufferGeometry =>
  junta([
    tronco(alto * 0.025, alto * 0.045, alto * 0.72, tallo, 6),
    mata(alto * 0.07, alto * 0.74, 0, 0, 1, tallo),
    ...corro(9, 1, (_a, x, z, i) => {
      const [r1, r2] = [alto * 0.2, alto * 0.3];
      return [barra([0, alto * 0.74, 0], [x * r1, alto * 0.9, z * r1], alto * 0.02, alto * 0.026, brazos, 4), barra([x * r1, alto * 0.9, z * r1], [x * r2, alto * (1.02 + (i % 2) * 0.05), z * r2], alto * 0.03, alto * 0.004, i % 2 ? brazos : tallo, 4)];
    }),
  ]);

export const GUARIDAS: Readonly<Record<string, () => THREE.BufferGeometry>> = {
  // The hollow baobab: roots like claws, and its dark door to the camera with a glow inside.
  "baobab-hueco": () =>
    junta([
      tronco(4.4, 6.4, 13, 0x8f735c, 10),
      ...corro(9, 8, (_a, x, z, i) => (Math.abs(x) < 3 && z > 0 ? [] : [barra([x * 0.6, 3.4, z * 0.6], [x * 1.05, 0, z * 1.05], 1.3, 0.4, i % 2 ? 0x7d6450 : 0x8f735c)])),
      pintada(new THREE.SphereGeometry(3, 8, 6).scale(1, 1.5, 0.5).translate(0, 3, 5.4), 0x1c0f14),
      pintada(new THREE.SphereGeometry(1.3, 7, 5).scale(1, 1.5, 0.4).translate(0, 2.4, 6.7), 0xc06bff),
      ...corro(7, 8.5, (_a, x, z, i) => [barra([x * 0.4, 12.4, z * 0.4], [x, 16 + (i % 3), z], 1.5, 0.5, 0x7d6450), mata(3.4, 17 + (i % 3), x, z, 0.45, i % 2 ? 0x7d8d3e : 0x5f7a2c)]),
      mata(4, 18.4, 0, 0, 0.45, 0x8a9440),
    ]),
  // The summer garden: a ring of standing ice, open to the camera, with a mound of moss in flower inside.
  "jardin-verano": () =>
    junta([
      mata(6.4, 0.4, 0, 0, 0.5, 0x6fa04a),
      mata(3.8, 3, 0.4, -0.8, 0.6, 0x7fb35a),
      ...corro(11, 4.6, (_a, x, z, i) => [mata(0.9, 2.7, x, z, 0.6, i % 3 ? 0xb84fb0 : 0xffdf4a)]),
      ...corro(7, 2.6, (_a, x, z, i) => [mata(0.8, 4.9, x + 0.4, z - 0.8, 0.7, i % 2 ? 0xffdf4a : 0xfdfbe8)]),
      ...corro(11, 7.4, (a, x, z, i) => (z > 5 ? [] : [barra([x, -0.5, z], [x * 0.72, 11 + (i % 3) * 2.6 - z * 0.4, z * 0.72], 1.9, 0.15, i % 2 ? 0xbfe6f5 : 0x8fcbe6, 4), pintada(new THREE.BoxGeometry(2.2, 3.2, 1.8).rotateY(a).rotateZ(0.2).translate(x * 1.05, 1, z * 1.05), 0xe6f6fc)])),
    ]),
  // The giant nest: a pillar of rock with a nest of pine boughs on top, too big for any bird.
  "nido-gigante": () =>
    junta([
      tronco(4.2, 6.6, 6, 0x9a7a5c, 8),
      pintada(new THREE.CylinderGeometry(4.6, 4.2, 4.5, 8).translate(0, 8, 0), 0xb08c68),
      pintada(new THREE.CylinderGeometry(6.6, 3.6, 2.6, 12).translate(0, 11, 0), 0x5a4030),
      pintada(new THREE.CylinderGeometry(4.8, 4.8, 0.3, 12).translate(0, 12.4, 0), 0xb99c6c),
      ...corro(20, 6.3, (a, x, z, i) => [barra([x - Math.cos(a) * 3.6, 11 + (i % 3) * 0.8, z + Math.sin(a) * 3.6], [x * 1.12 + Math.cos(a) * 3.6, 12.4 + (i % 4) * 0.7, z * 1.12 - Math.sin(a) * 3.6], 0.42, 0.18, i % 2 ? 0x6b4a34 : 0x8a6446)]),
      ...corro(10, 7.4, (_a, x, z, i) => [barra([x * 0.8, 12, z * 0.8], [x * 1.3, 13.6 + (i % 2) * 1.6, z * 1.3], 1.4, 0.1, i % 2 ? 0x4f7a68 : 0x6a9a80, 5)]),
      ...[0, 1, 2].map((i) => mata(1.2, 13.2, Math.sin(i * 2.1) * 1.7, Math.cos(i * 2.1) * 1.7, 1.3, 0xf2e8d2)),
      ...corro(6, 7, (_a, x, z, i) => [mata(1.7, 0.5, x, z, 0.8, i % 2 ? 0xe08a2c : 0x8f9f78)]),
    ]),
  // The hollow stump of a giant scale tree: its bark in rows of diamonds, its broken edge, its dark door to the camera, and ferns that grow in it.
  "tronco-hueco": () =>
    junta([
      ...[0, 1, 2, 3, 4].map((i) => pintada(new THREE.CylinderGeometry(5.5 - i * 0.22, 5.8 - i * 0.22 + (i ? 0 : 1), 2.3, 12, 1, true).rotateY(i * 0.26).translate(0, 1.1 + i * 2.25, 0), i % 2 ? 0x7d7258 : 0x62583f)),
      ...corro(12, 4.7, (a, x, z, i) => [pintada(new THREE.ConeGeometry(1.4, 2.4 + (i % 4) * 1.1, 4).rotateY(a).translate(x, 12 + (i % 4) * 0.4, z), i % 2 ? 0x6f6450 : 0x8a7c60)]),
      pintada(new THREE.CylinderGeometry(4.6, 4.6, 0.3, 12).translate(0, 10.8, 0), 0x3a2c20),
      helechoArboreo(8, 9).translate(0.4, 10.2, 0),
      helechoArboreo(5, 7, 0x6fae3a, 0xa2cf5a).translate(-2.6, 10.4, 1.4),
      ...corro(8, 7.6, (_a, x, z, i) => (Math.abs(x) < 3 && z > 0 ? [] : [barra([x * 0.62, 2.6, z * 0.62], [x * 1.04, 0, z * 1.04], 1.3, 0.35, i % 2 ? 0x5a5038 : 0x7d7258)])),
      pintada(new THREE.SphereGeometry(2.8, 8, 6).scale(1, 1.5, 0.5).translate(0, 3, 5.1), 0x17100c),
      pintada(new THREE.SphereGeometry(1.1, 7, 5).scale(1, 1.4, 0.4).translate(0, 2.4, 6.3), 0xffa040),
      helechoBajo(3.2).translate(-6, 0, 3.4),
      helechoBajo(2.6).translate(5.8, 0, 4),
      arbolEscamas(17).rotateZ(0.05).translate(5.6, 0, -4),
    ]),
  // The mother redwood: a colossal red trunk broken by lightning, hollow, green again at its top, magnolias and cycads between its roots.
  "secuoya-madre": () =>
    junta([
      ...[0, 1, 2, 3, 4, 5].map((i) => pintada(new THREE.CylinderGeometry(5.1 - i * 0.42, 5.6 - i * 0.42 + (i ? 0 : 0.9), 3.1, 11, 1, true).rotateY(i * 0.29).translate(0, 1.5 + i * 3.05, 0), i % 2 ? 0x8f4f34 : 0x7a3f2a)),
      ...corro(10, 2.6, (a, x, z, i) => [pintada(new THREE.ConeGeometry(1, 3 + (i % 3) * 1.8, 4).rotateY(a).translate(x, 19.3 + (i % 3) * 0.7, z), i % 2 ? 0x6a3624 : 0xa8643f)]),
      secuoya(8.4).translate(1.2, 17, -0.8),
      secuoya(6, 0x3f7a3e, 0x6aa04c).translate(-1.5, 17.4, 0.6),
      ...corro(9, 7.8, (_a, x, z, i) => (Math.abs(x) < 3 && z > 0 ? [] : [barra([x * 0.6, 3.6, z * 0.6], [x * 1.04, 0, z * 1.04], 1.4, 0.4, i % 2 ? 0x6f3a28 : 0x8f4f34)])),
      pintada(new THREE.SphereGeometry(2.8, 8, 6).scale(1, 1.7, 0.5).translate(0, 3.4, 4.7), 0x170c0a),
      pintada(new THREE.SphereGeometry(1.1, 7, 5).scale(1, 1.5, 0.4).translate(0, 2.6, 5.9), 0xff8ab8),
      magnolia(6.5).translate(-6.2, 0, 2.6),
      magnolia(5).translate(6.2, 0, 3.2),
      cicada(3).translate(5, 0, 5.4),
      cicada(2.6).translate(-4.6, 0, 6),
    ]),
  // The mother kapok: buttresses like walls, its dark door between two of them, and lily pads in the pools at its foot.
  "ceiba-madre": () =>
    junta([
      pintada(new THREE.CylinderGeometry(3, 4.2, 17, 11, 1, true).translate(0, 8.5, 0), 0xb8ae92),
      ...corro(8, 8.4, (a, x, z, i) => (Math.abs(x) < 2.5 && z > 0 ? [] : [pintada(new THREE.ConeGeometry(4.6, 10 + (i % 3) * 1.6, 3, 1, true).scale(0.16, 1, 1).translate(0, 5, 3.2).rotateY(a), i % 2 ? 0xa89c80 : 0xc8bea4), barra([x * 0.5, 1.6, z * 0.5], [x, 0, z], 1, 0.3, 0xa89c80)])),
      ceiba(30).scale(0.9, 0.62, 0.9).translate(0, 7, 0),
      ...corro(9, 5.5, (_a, x, z, i) => [barra([x, 21 - (i % 3), z], [x * 1.05, 9 + (i % 4) * 2, z * 1.05], 0.12, 0.08, 0x5f8a34, 3)]),
      pintada(new THREE.SphereGeometry(2.4, 8, 6).scale(1, 1.7, 0.5).translate(0, 3.2, 3.5), 0x14120c),
      pintada(new THREE.SphereGeometry(1, 7, 5).scale(1, 1.5, 0.4).translate(0, 2.6, 4.6), 0xffb040),
      victoriaRegia().scale(1.3, 1.3, 1.3).translate(-5.4, 0, 5.2),
      victoriaRegia().translate(5.4, 0, 5.6),
    ]),
  // The giant sea lily, with others at its foot.
  "lirios-gigantes": () =>
    junta([
      lirio(21, 0xf0d9a0, 0xe07ab0),
      lirio(13, 0xe6dcc0, 0xb46ad0).rotateZ(0.16).translate(-3.6, 0, 1.6),
      lirio(11, 0xe6dcc0, 0xf0a0c0).rotateZ(-0.18).translate(3.8, 0, 2),
      ...corro(9, 5.6, (_a, x, z, i) => [mata(2.1, 0.6, x, z, 0.8, i % 2 ? 0xd2c49a : 0x8a6fb0)]),
    ]),
  // The mother mushroom: the violet one, as tall as a building, lit from under its cap.
  "hongo-madre": () =>
    junta([
      seta(15, 8, 0x7d3fd0, 0xe9b8ff),
      ...corro(12, 7, (_a, x, z, i) => [mata(0.9, 18.5 - (i % 2) * 1.5, x * (i % 2 ? 0.92 : 0.5), z * (i % 2 ? 0.92 : 0.5), 0.4, 0xf0c8ff)]),
      seta(7, 3.6, 0xa85af0, 0xffd0ff).translate(-5, 0, 2.6),
      seta(5, 2.8, 0x8a4fc0, 0xe9b8ff).translate(4.8, 0, 3.6),
      cristales(0xb06af0, 0xe6c8ff).scale(1.5, 1.5, 1.5).translate(1, 0, 6),
      cristales(0x9a5fe0, 0xd3b0ff).scale(1.3, 1.3, 1.3).translate(-6, 0, -2),
      ...corro(8, 4.4, (_a, x, z) => [barra([x * 0.4, 2, z * 0.4], [x * 1.5, 0, z * 1.5], 0.8, 0.2, 0xe6d3c0)]),
    ]),
};
