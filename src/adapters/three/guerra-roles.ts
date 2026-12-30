import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Rol } from "@modules/macrocosmos/data/ejercito";

/**
 * THE ROLES' MARKS in a war (docs/design/macrocosmos.md §7.6): one flat sign over each head, told by its shape and not only
 * by its colour: a shield, a star, a cross, a flag, a compass needle and a double arrow. The war's camera never turns, so
 * they are made leaning to it once.
 */
const FONDO = 0x14201c;
const TINTA: Readonly<Record<Rol, number>> = { guerrero: 0xff6a55, adepto: 0x6fd0ff, medico: 0x5ff0b4, estratega: 0xb79bff, explorador: 0xffb066, piloto: 0xffd84a };
/** Each sign's outlines, within a unit circle. */
const SIGNO: Readonly<Record<Rol, readonly (readonly (readonly [number, number])[])[]>> = {
  guerrero: [[[-0.55, 0.55], [0.55, 0.55], [0.55, 0], [0, -0.68], [-0.55, 0]]],
  adepto: [Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.3 : 0.74; return [Math.cos(a) * r, Math.sin(a) * r] as const; })],
  medico: [[[-0.2, 0.62], [0.2, 0.62], [0.2, 0.2], [0.62, 0.2], [0.62, -0.2], [0.2, -0.2], [0.2, -0.62], [-0.2, -0.62], [-0.2, -0.2], [-0.62, -0.2], [-0.62, 0.2], [-0.2, 0.2]]],
  estratega: [[[-0.45, 0.68], [-0.28, 0.68], [-0.28, -0.7], [-0.45, -0.7]], [[-0.2, 0.66], [0.62, 0.32], [-0.2, -0.02]]],
  explorador: [[[0, 0.74], [0.26, 0], [-0.26, 0]], [[-0.17, -0.1], [0.17, -0.1], [0, -0.66]]],
  piloto: [[[-0.6, 0.5], [-0.05, 0], [-0.6, -0.5]], [[0.02, 0.5], [0.6, 0], [0.02, -0.5]]],
};

const tinte = (g: THREE.BufferGeometry, color: number): THREE.BufferGeometry => {
  const c = new THREE.Color(color);
  const n = g.getAttribute("position").count;
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat()), 3));
  return g;
};

/** A role's mark, a unit across from its middle, facing a camera that looks down at `picado` (radians). */
export function marcaRol(rol: Rol, picado: number): THREE.BufferGeometry {
  const signos = SIGNO[rol].map((ps) => tinte(new THREE.ShapeGeometry(new THREE.Shape(ps.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, 0.06), TINTA[rol]));
  const aro = tinte(new THREE.RingGeometry(0.92, 1.06, 24).translate(0, 0, 0.04), TINTA[rol]);
  return mergeGeometries([tinte(new THREE.CircleGeometry(1, 24), FONDO), aro, ...signos])!.rotateX(-picado);
}
