import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Carga } from "@modules/macrocosmos/data/jornada-guerra";

/**
 * WHAT THE PEOPLE CARRY in a war while they go about their day (docs/design/macrocosmos.md §7.16): beams for the works, a
 * basket of food for the animals, the medic's box, samples for the laboratory and the strategist's roll. For someone of
 * the first level (5.6 m drawn), held before them at y 0; big enough to be told from the war's camera.
 */
export const CARGAS: readonly Carga[] = ["material", "comida", "botiquin", "muestras", "plano"];

const pieza = (g: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0): THREE.BufferGeometry => {
  const s = g.index ? g.toNonIndexed() : g;
  s.deleteAttribute("uv");
  s.translate(x, y, z);
  const c = new THREE.Color(color);
  s.setAttribute("color", new THREE.BufferAttribute(new Float32Array(Array.from({ length: s.getAttribute("position").count }, () => [c.r, c.g, c.b]).flat()), 3));
  return s;
};
const caja = (x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(x, y, z);

const HAZ: Readonly<Record<Carga, () => readonly THREE.BufferGeometry[]>> = {
  material: () => [pieza(caja(3.6, 0.42, 0.5), 0xc98a4b, 0, 0, -0.3), pieza(caja(3.4, 0.42, 0.5), 0xe0a866, 0.1, 0, 0.28), pieza(caja(3.5, 0.42, 0.5), 0xb87a3e, -0.05, 0.44, 0), pieza(caja(0.3, 1, 1.2), 0x5b6b73, 0.9, 0.2, 0), pieza(caja(0.3, 1, 1.2), 0x5b6b73, -0.9, 0.2, 0)],
  comida: () => [pieza(new THREE.CylinderGeometry(0.95, 0.68, 0.85, 10), 0xb98549), pieza(new THREE.IcosahedronGeometry(0.46), 0xe2553f, 0.32, 0.55, 0.2), pieza(new THREE.IcosahedronGeometry(0.46), 0xf2b134, -0.36, 0.55, 0.22), pieza(new THREE.IcosahedronGeometry(0.5), 0x5fae4a, 0, 0.6, -0.34)],
  botiquin: () => [pieza(caja(1.7, 1.15, 0.8), 0xf6f7f5), pieza(caja(0.3, 0.8, 0.9), 0xd93a36), pieza(caja(0.8, 0.3, 0.9), 0xd93a36), pieza(caja(1.04, 0.28, 0.3), 0xf6f7f5, 0, 0.72, 0), pieza(caja(0.3, 0.12, 0.7), 0xd93a36, 0, 0.6, 0)],
  muestras: () => [pieza(caja(1.7, 0.3, 0.9), 0x6b7b85, 0, -0.3, 0), ...[0x58c7e8, 0x9be05a, 0xd884e8].map((c, i) => pieza(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 8), c, (i - 1) * 0.52, 0.3, 0))],
  plano: () => [pieza(new THREE.CylinderGeometry(0.32, 0.32, 2.3, 9).rotateZ(Math.PI / 2), 0xf3e6c0), pieza(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 9).rotateZ(Math.PI / 2), 0x7a4fd0)],
};

export const formaCarga = (c: Carga): THREE.BufferGeometry => mergeGeometries([...HAZ[c]()])!.scale(1.45, 1.45, 1.45);
/** Where it is held, for someone of the first level: how high (and swimming, lying down) and how far before them (m). */
export const EN_MANOS = { alto: 3, nadando: 0.8, delante: 2 } as const;
