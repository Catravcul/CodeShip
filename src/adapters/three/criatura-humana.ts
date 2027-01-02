import * as THREE from "three";
import type { JointId } from "@modules/body/domain/skeleton";
import { formaHumana, type Distintivo, type FormaHumana, type TipoDistintivo } from "@modules/macrocosmos/data/formas-humanas";
import { normaliza } from "@modules/personajes/domain/receta";
import { aro, bola, caja, pieza, tubo, une } from "./guerra-modelos";
import { rigida } from "./multitud";
import type { Cargado, Parte } from "./persona-modelo";
import { esPiel, partesDe } from "./personaje";

/**
 * THE HUMAN FORM OF A CHIMERA, AN ABOMINATION OR A TITAN (docs/design/macrocosmos.md §7.8d): a person from their recipe
 * (personaje.ts), in the training clothes dyed in their colours, and what their land lends them (formas-humanas.ts) made here in
 * vertex colours, each piece fixed to one joint. In the figure's own place at rest: feet on y = 0, facing +z, the eyes
 * at 1.66, the neck at 1.5, the shoulders ±0.25 at 1.47, the hips at 0.95.
 */
type P3 = readonly [number, number, number];
type Piezas = readonly (readonly [JointId, readonly THREE.BufferGeometry[]])[];
const AMBOS = [1, -1] as const;
const lado = (s: number) => (s > 0 ? "Left" : "Right");

/** A tapered stem through these points. */
function tallo(puntos: readonly P3[], r0: number, r1: number, color: number, otro = color, caras = 5, tramos = 7): THREE.BufferGeometry[] {
  const c = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)));
  const Y = new THREE.Vector3(0, 1, 0);
  return Array.from({ length: tramos }, (_, i) => {
    const a = c.getPoint(i / tramos), b = c.getPoint((i + 1) / tramos);
    const r = (k: number) => r0 + ((r1 - r0) * k) / tramos;
    const giro = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize()));
    // (each stretch a little longer, so that no gap shows at a bend)
    return pieza(tubo(r(i + 1), r(i), a.distanceTo(b) * 1.12, caras), i % 2 ? otro : color, [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], [giro.x, giro.y, giro.z]);
  });
}
/** A feather, a leaf or a plate: a flat diamond from its root, `largo` long, turned round its root. */
function hoja(color: number, en: P3, giro: P3, largo: number, ancho: number, grueso = 0.12): THREE.BufferGeometry {
  const g = new THREE.OctahedronGeometry(0.5);
  g.scale(ancho, largo, ancho * grueso).translate(0, largo * 0.45, 0);
  return pieza(g, color, en, giro);
}
/** Round the neck or the head: `f(angle from the front, x, z)`. */
const corro = (n: number, r: number, f: (a: number, x: number, z: number, i: number) => THREE.BufferGeometry[], desde = 0, hasta = Math.PI * 2): THREE.BufferGeometry[] =>
  Array.from({ length: n }, (_, i) => desde + ((hasta - desde) * (i + 0.5)) / n).flatMap((a, i) => f(a, Math.sin(a) * r, Math.cos(a) * r, i));
/** Leaning out from the middle by `k`, at that angle from the front. */
const fuera = (a: number, k: number): P3 => {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), k));
  return [e.x, e.y, e.z];
};
/** The same on both shoulders. */
const hombros = (f: (s: 1 | -1) => THREE.BufferGeometry[]): Piezas => AMBOS.map((s) => [`Shoulder${lado(s)}`, f(s)] as const);

const HAZ: Readonly<Record<TipoDistintivo, (d: Required<Pick<Distintivo, "color" | "otro">>) => Piezas>> = {
  melena: ({ color, otro }) => [["Head", [
    ...corro(19, 0.1, (a, x, z, i) => [hoja(i % 2 ? color : otro, [x, 1.56, z - 0.02], fuera(a, 1.5 + (i % 3) * 0.22), 0.24, 0.13, 0.45)], 0.42, 5.86),
    ...[1.62, 1.69, 1.75].flatMap((y, n) => corro(11, 0.085, (a, x, z, i) => [hoja((i + n) % 2 ? otro : color, [x, y, z - 0.03], fuera(a, 1.55 - n * 0.35), 0.17, 0.1, 0.55)], 1.45, 4.83)),
  ]]],
  osiconos: ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [pieza(tubo(0.014, 0.02, 0.13, 6), color, [s * 0.05, 1.83, 0.03], [0, 0, -s * 0.22]), pieza(bola(0.024), otro, [s * 0.064, 1.9, 0.03])])]],
  colmillos: ({ color }) => [["Chest", [...corro(9, 0.1, (_a, x, z) => [pieza(bola(0.013, 0), 0x6a4a30, [x * 1.1, 1.43 - z * 0.25, z + 0.045])], -1.5, 1.5), ...AMBOS.flatMap((s) => tallo([[s * 0.02, 1.395, 0.155], [s * 0.065, 1.31, 0.18], [s * 0.075, 1.22, 0.205]], 0.017, 0.003, color, color, 5, 4))]]],
  rayas: ({ color, otro }) => AMBOS.flatMap((s): Piezas => [
    [`Forearm${lado(s)}`, [0, 1, 2, 3, 4].map((i) => pieza(tubo(0.075 - i * 0.002, 0.073 - i * 0.002, 0.03, 10), i % 2 ? otro : color, [s * 0.25, 1.12 - i * 0.03, 0.02 + i * 0.008]))],
    [`Shin${lado(s)}`, [0, 1, 2, 3, 4, 5].map((i) => pieza(tubo(0.098 - i * 0.002, 0.096 - i * 0.002, 0.042, 11), i % 2 ? otro : color, [s * 0.105, 0.42 - i * 0.042, -0.032 - i * 0.004]))],
  ]),
  penacho: ({ color, otro }) => [["Hips", corro(9, 0.06, (a, x, _z, i) => [hoja(i % 2 ? otro : color, [x, 0.98, -0.12], [-1.1 - (i % 3) * 0.28, 0, -Math.sin(a) * 0.75], 0.42, 0.13, 0.3)], Math.PI * 0.55, Math.PI * 1.45)]],
  astas: ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [
    ...tallo([[s * 0.05, 1.77, 0.01], [s * 0.16, 1.88, -0.07], [s * 0.25, 2.03, -0.05], [s * 0.2, 2.2, 0.04]], 0.019, 0.007, color),
    ...tallo([[s * 0.07, 1.79, 0], [s * 0.09, 1.87, 0.1], [s * 0.07, 1.93, 0.16]], 0.013, 0.005, color, otro, 4, 4),
    ...tallo([[s * 0.2, 1.94, -0.06], [s * 0.3, 2.01, -0.02], [s * 0.34, 2.1, 0.02]], 0.011, 0.004, color, otro, 4, 4),
    ...tallo([[s * 0.24, 2.05, -0.04], [s * 0.31, 2.14, -0.06], [s * 0.3, 2.23, -0.04]], 0.01, 0.004, color, otro, 4, 3),
  ])]],
  "orejas-zorro": ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [hoja(color, [s * 0.075, 1.76, -0.005], [0, 0, -s * 0.28], 0.14, 0.1, 0.5), hoja(otro, [s * 0.077, 1.765, 0.015], [0, 0, -s * 0.28], 0.1, 0.06, 0.4)])]],
  "orejas-murcielago": ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [hoja(color, [s * 0.085, 1.68, -0.005], [0, 0, -s * 0.55], 0.27, 0.17, 0.3), hoja(otro, [s * 0.09, 1.69, 0.018], [0, 0, -s * 0.55], 0.21, 0.11, 0.25)])]],
  aletas: ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [0, 1, 2, 3].map((i) => hoja(i % 2 ? otro : color, [s * 0.085, 1.66, -0.01], [-0.2, 0, -s * (0.75 + i * 0.36)], 0.2 - i * 0.025, 0.065, 0.3)))]],
  cola: ({ color, otro }) => [["Hips", tallo([[0, 0.98, -0.1], [0.05, 0.82, -0.3], [0.14, 0.5, -0.42], [0.2, 0.28, -0.55], [0.16, 0.34, -0.74]], 0.05, 0.022, color, otro, 7, 13)]],
  piel: ({ color, otro }) => [
    ["Chest", corro(15, 0.12, (a, x, z, i) => [hoja(i % 2 ? color : otro, [x * 1.3, 1.49, z * 0.9 - 0.01], fuera(a, 1.9), 0.2, 0.13, 0.5)], 0.35, 5.93)],
    ...hombros((s) => [pieza(bola(0.1), color, [s * 0.265, 1.465, 0], [0, 0, -s * 0.3], [1.1, 0.75, 1.1]), ...corro(6, 0.07, (a, x, z, i) => [hoja(i % 2 ? otro : color, [s * 0.28 + x, 1.45, z], fuera(a, 2.5), 0.16, 0.09, 0.6)])]),
  ],
  cuernos: ({ color, otro }) => [["Head", AMBOS.flatMap((s) => tallo([[s * 0.045, 1.77, 0.035], [s * 0.075, 1.94, 0.01], [s * 0.11, 2.04, -0.12], [s * 0.14, 2.02, -0.28], [s * 0.15, 1.9, -0.38]], 0.028, 0.008, color, otro, 6, 11))]],
  gorguera: ({ color, otro }) => [["Chest", [...corro(18, 0.085, (a, x, z, i) => [hoja(i % 2 ? color : otro, [x, 1.47, z], fuera(a, 1.55), 0.22, 0.08, 0.35)]), ...corro(13, 0.075, (a, x, z) => [hoja(color, [x, 1.5, z], fuera(a, 1.05), 0.14, 0.07, 0.4)], 0.7, 5.58)]]],
  alas: ({ color, otro }) => [["Chest", AMBOS.flatMap((s) => [
    ...tallo([[s * 0.06, 1.36, -0.13], [s * 0.2, 1.56, -0.22], [s * 0.3, 1.5, -0.25]], 0.03, 0.02, otro, otro, 5, 4),
    ...[0, 1, 2, 3, 4, 5].map((i) => hoja(i % 2 ? otro : color, [s * (0.11 + i * 0.04), 1.5 + Math.sin(i * 0.6) * 0.03, -0.2 - i * 0.008], [0.1, 0, Math.PI - s * (0.05 + i * 0.07)], 0.55 + i * 0.07, 0.13, 0.14)),
  ])]],
  barras: ({ color, otro }) => [["Head", [pieza(new THREE.TorusGeometry(0.108, 0.013, 5, 14, Math.PI), otro, [0, 1.69, -0.012], [Math.PI / 2, Math.PI, 0]), ...[0, 1].map((i) => pieza(new THREE.TorusGeometry(0.112 - i * 0.004, 0.012, 5, 14, Math.PI), color, [0, 1.72 - i * 0.06, -0.012], [Math.PI / 2, Math.PI, 0]))]]],
  barba: ({ color }) => [["Head", [-2, -1, 0, 1, 2].map((i) => hoja(color, [i * 0.018, 1.575, 0.085 - Math.abs(i) * 0.008], [Math.PI - 0.25, 0, i * 0.1], 0.27 - Math.abs(i) * 0.05, 0.045, 0.6))]],
  brazos: ({ color, otro }) => [["Chest", [-2, -1, 0, 1, 2].flatMap((i) => tallo([[i * 0.03, 1.38, -0.13], [i * 0.14, 1.5 + (2 - Math.abs(i)) * 0.06, -0.3], [i * 0.24, 1.62 + (2 - Math.abs(i)) * 0.16, -0.26], [i * 0.3 + 0.03, 1.8 + (2 - Math.abs(i)) * 0.15, -0.4]], 0.026, 0.006, color, otro, 5, 10))]],
  velo: ({ color, otro }) => [["Head", corro(11, 0.1, (a, x, z, i) => [hoja(i % 2 ? otro : color, [x, 1.76, z - 0.02], fuera(a, Math.PI - 0.24), 0.72 - Math.abs(a - Math.PI) * 0.12, 0.13, 0.2)], 1.75, 4.53)]],
  placas: ({ color, otro }) => [
    ["Chest", [0, 1, 2].map((i) => pieza(bola(0.1), i % 2 ? otro : color, [0, 1.39 - i * 0.085, 0.115], [0.15, 0, 0], [1.55 - i * 0.2, 0.55, 0.75]))],
    ...hombros((s) => [0, 1, 2].map((i) => pieza(bola(0.1), i % 2 ? otro : color, [s * (0.265 + i * 0.018), 1.485 - i * 0.06, 0], [0, 0, -s * (0.4 + i * 0.25)], [1.15 - i * 0.12, 0.5, 1.2 - i * 0.12]))),
  ],
  branquias: ({ color, otro }) => [["Head", AMBOS.flatMap((s) => [0, 1, 2].flatMap((i) => [
    ...tallo([[s * 0.075, 1.6 - i * 0.02, -0.03], [s * (0.19 - i * 0.01), 1.68 - i * 0.07, -0.08], [s * (0.27 - i * 0.02), 1.72 - i * 0.12, -0.1]], 0.014, 0.006, color, color, 4, 3),
    ...[0, 1, 2, 3].map((k) => hoja(k % 2 ? color : otro, [s * (0.15 + k * 0.03), 1.67 - i * 0.08 + k * 0.006, -0.07], [-0.5, 0, s * (k % 2 ? 0.3 : 2.6)], 0.09, 0.032, 0.5)),
  ]))]],
  antenas: ({ color }) => [["Head", AMBOS.flatMap((s) => tallo([[s * 0.035, 1.76, 0.07], [s * 0.1, 1.98, 0.16], [s * 0.2, 2.1, 0], [s * 0.3, 2.02, -0.3]], 0.012, 0.005, color, color, 4, 9))]],
  copa: ({ color, otro }) => [["Chest", [
    ...tallo([[0, 1.15, -0.13], [0.02, 1.5, -0.27], [-0.02, 1.95, -0.25]], 0.05, 0.028, otro, otro, 6, 5),
    ...AMBOS.flatMap((s) => tallo([[0, 1.68, -0.26], [s * 0.16, 1.9, -0.26], [s * 0.3, 2.03, -0.24]], 0.024, 0.012, otro, otro, 5, 3)),
    ...([[0, 2.08, -0.26, 0.36], [0.3, 2.06, -0.2, 0.24], [-0.31, 2.07, -0.24, 0.25], [0.06, 2.06, -0.5, 0.22], [-0.05, 2.1, 0, 0.2]] as const).map(([x, y, z, r], i) => pieza(bola(r), i % 2 ? 0x5f7f2c : color, [x, y, z], [0, i, 0], [1, 0.3, 1])),
  ]]],
  raices: ({ color }) => AMBOS.flatMap((s): Piezas => [
    [`Shin${lado(s)}`, [0, 1, 2, 3].flatMap((i) => { const a = i * 1.57 + 0.5; return tallo([[s * 0.1 + Math.sin(a) * 0.075, 0.07, Math.cos(a) * 0.075 - 0.03], [s * 0.1 + Math.sin(a + 0.8) * 0.095, 0.25, Math.cos(a + 0.8) * 0.095 - 0.045], [s * 0.1 + Math.sin(a + 1.5) * 0.09, 0.47, Math.cos(a + 1.5) * 0.1 - 0.01]], 0.03, 0.012, color, color, 5, 4); })],
    [`Foot${lado(s)}`, [0, 1, 2].map((i) => hoja(color, [s * 0.1, 0.05, 0.1], [1.75, 0, (i - 1) * 0.5], 0.17, 0.055, 0.9))],
  ]),
  flores: ({ color, otro }) => [["Head", [pieza(aro(0.113, 0.014), otro, [0, 1.735, -0.01], [Math.PI / 2 - 0.12, 0, 0]), ...corro(9, 0.118, (a, x, z, i) => [...[0, 1, 2, 3].map((k) => hoja(color, [x, 1.75 - Math.cos(a) * 0.012, z - 0.01], [0.9 * Math.cos(k * 1.57 + i), a, 0.9 * Math.sin(k * 1.57 + i)], 0.06, 0.06, 0.3)), pieza(bola(0.014, 0), otro, [x * 1.04, 1.77, z * 1.04 - 0.01])])]]],
  manto: ({ color, otro }) => [["Chest", AMBOS.flatMap((s) => [-1, 0, 1].flatMap((k) => [0, 1, 2, 3, 4].filter(() => s > 0 || k >= 0).map((j) => pieza(bola(0.12), (j + k) % 2 ? otro : color, [s * k * 0.13 + (j % 2) * 0.03, 1.42 - j * 0.17, -0.16 - j * 0.03], [0, j, 0], [1.05, 1, 0.42]))))]],
  cojines: ({ color, otro }) => hombros((s) => [pieza(bola(0.1), otro, [s * 0.265, 1.475, 0], [0, 0, 0], [1.15, 0.6, 1.15]), ...corro(8, 0.06, (_a, x, z, i) => [pieza(bola(0.032, 0), color, [s * 0.265 + x * (i % 2 ? 1.3 : 0.6), 1.525 - (i % 2) * 0.03, z * (i % 2 ? 1.3 : 0.6)])])]),
  ramas: ({ color, otro }) => [["Chest", AMBOS.flatMap((s) => [0, 1, 2].flatMap((i) => {
    const [ax, ay] = [s * (0.3 + i * 0.14), 0.44 - i * 0.24];
    return [
      ...tallo([[s * 0.06, 1.36, -0.13], [s * 0.06 + ax * 0.5, 1.36 + ay * 0.6, -0.22], [s * 0.06 + ax, 1.36 + ay, -0.26]], 0.02, 0.008, 0x6a4a34, 0x6a4a34, 4, 3),
      ...[0.35, 0.55, 0.75, 0.95].flatMap((k) => AMBOS.map((q) => hoja(k > 0.6 ? color : 0x2f6456, [s * 0.06 + ax * k, 1.36 + ay * k, -0.22], [0, 0, Math.atan2(-ax, ay) + q * 0.6], 0.2, 0.07, 0.5))),
      pieza(bola(0.035), otro, [s * 0.06 + ax * 0.8, 1.3 + ay * 0.8, -0.2], [0, 0, 0], [0.8, 1.3, 0.8]),
    ];
  }))]],
  faldon: ({ color, otro }) => [["Hips", [pieza(aro(0.165, 0.016), color, [0, 0.99, 0], [Math.PI / 2, 0, 0], [1, 0.75, 1]), ...corro(17, 0.16, (a, x, z, i) => [hoja(color, [x, 0.99, z * 0.75], fuera(a, Math.PI - 0.32), 0.36 - (i % 2) * 0.13, 0.11, 0.25), pieza(bola(0.02, 0), otro, [x * 1.15, 0.96 - (i % 3) * 0.06, z * 0.95])], 0.5, 5.78)]]],
  lirios: ({ color, otro }) => [["Head", corro(8, 0.085, (a, x, z, i) => [
    ...tallo([[x, 1.75, z - 0.015], [x * 1.35, 1.86, z * 1.35 - 0.015], [x * 1.5, 1.93 + (i % 2) * 0.07, z * 1.5 - 0.015]], 0.01, 0.007, otro, otro, 4, 3),
    ...[0, 1, 2, 3, 4].map((k) => hoja(color, [x * 1.5, 1.93 + (i % 2) * 0.07, z * 1.5 - 0.015], fuera(a + k * 1.257, 0.6), 0.11, 0.028, 0.6)),
  ])]],
  encaje: ({ color, otro }) => hombros((s) => [0, 1, 2].map((i) => pieza(new THREE.TorusKnotGeometry(0.075 - i * 0.012, 0.014, 26, 4, 3, 4), i % 2 ? otro : color, [s * (0.25 + i * 0.035), 1.5 - i * 0.045, 0], [0.5 * i, 0.3, -s * 0.3], [1.15, 0.7, 1.15]))),
  "plumas-luz": ({ color, otro }) => [["Chest", [-1.5, -0.5, 0.5, 1.5].flatMap((i) => [
    ...tallo([[i * 0.05, 1.3, -0.13], [i * 0.13, 1.6, -0.28], [i * 0.19, 1.95 - Math.abs(i) * 0.1, -0.26]], 0.013, 0.008, otro, otro, 4, 4),
    ...[0, 1, 2, 3, 4, 5].map((k) => hoja(color, [i * 0.19, 1.94 - Math.abs(i) * 0.1, -0.26], fuera(k * 1.047, 0.85), 0.14, 0.045, 0.6)),
  ])]],
  setas: ({ color, otro }) => hombros((s) => ([[0, 0.07, 0.06], [0.05, 0.04, -0.04], [-0.05, 0.05, -0.03], [0.03, 0.02, 0.07]] as const).flatMap(([x, y, z], i) => [pieza(tubo(0.01, 0.014, 0.07 + y, 5), otro, [s * (0.26 + x), 1.52 + y / 2, z]), pieza(new THREE.SphereGeometry(0.045 - i * 0.005, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), color, [s * (0.26 + x), 1.55 + y, z])])),
  hongo: ({ color, otro }) => [["Head", [
    pieza(new THREE.SphereGeometry(0.34, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2), color, [0, 1.76, -0.02], [-0.08, 0, 0], [1, 0.62, 1]),
    pieza(new THREE.ConeGeometry(0.335, 0.07, 18), otro, [0, 1.735, -0.02], [Math.PI - 0.08, 0, 0]),
    ...corro(7, 0.2, (_a, x, z, i) => [pieza(bola(0.032 - (i % 2) * 0.01), otro, [x, 1.925 - (i % 2) * 0.015, z - 0.02], [0, 0, 0], [1, 0.5, 1])]),
  ]]],
  cristales: ({ color, otro }) => [["Chest", ([[0, 1.5, 0.5, 0], [0.11, 1.4, 0.4, -0.5], [-0.11, 1.42, 0.42, 0.5], [0.16, 1.25, 0.3, -1], [-0.16, 1.26, 0.3, 1], [0.04, 1.28, 0.3, -0.25]] as const).map(([x, y, l, g], i) => hoja(i % 2 ? otro : color, [x, y - 0.06, -0.12], [-0.5, 0, g], l, 0.11, 0.9))]],
  volcanes: ({ color, otro }) => hombros((s) => [
    pieza(tubo(0.09, 0.16, 0.08, 9), color, [s * 0.275, 1.51, 0]), pieza(tubo(0.045, 0.09, 0.11, 9), 0x6a2a1c, [s * 0.275, 1.6, 0]), pieza(bola(0.045), otro, [s * 0.275, 1.655, 0], [0, 0, 0], [1, 0.6, 1]),
    ...[0.4, 1.9, 3.5, 5].map((a, i) => hoja(otro, [s * 0.275 + Math.sin(a) * 0.045, 1.655, Math.cos(a) * 0.045], fuera(a, 2.62), 0.13 + (i % 2) * 0.06, 0.035, 0.6)),
  ]),
  grieta: ({ color, otro }) => [["Chest", [[otro, 0.026, 0], [color, 0.014, 0.018]].flatMap(([c, r, z]) => tallo([[-0.14, 1.42, 0.125 + z!], [-0.06, 1.36, 0.155 + z!], [0.01, 1.34, 0.16 + z!], [0.08, 1.27, 0.16 + z!], [0.13, 1.19, 0.125 + z!]], r!, r! * 0.6, c!, c, 5, 6))]],
  grietas: ({ color }) => [["Chest", [0, 1, 2, 3].flatMap((i) => tallo([[-0.12, 1.42 - i * 0.06, 0.13 + Math.min(i, 2) * 0.022], [-0.05, 1.395 - i * 0.06, 0.148 + i * 0.012], [0.05, 1.405 - i * 0.06, 0.148 + i * 0.012], [0.12, 1.39 - i * 0.06, 0.13 + Math.min(i, 2) * 0.022]], 0.014, 0.01, color, color, 4, 5))]],
  lunas: ({ color, otro }) => [["Chest", [pieza(bola(0.085, 1), color, [0.5, 1.78, -0.05], [0.4, 0, 0], [1.15, 0.9, 1]), ...(otro === color ? [] : [pieza(bola(0.055, 1), otro, [-0.47, 1.9, 0.05], [0, 0.6, 0], [1.2, 0.9, 1])])]]],
  chorros: ({ color, otro }) => [["Chest", AMBOS.flatMap((s) => [0, 1, 2].flatMap((i) => {
    const [x, y] = [s * (0.27 + i * 0.185), 2.04 - i * 0.18];
    return [
      ...tallo([[s * 0.07, 1.34, -0.13], [s * (0.18 + i * 0.1), 1.62 - i * 0.05, -0.26], [x, y, -0.34]], 0.014, 0.05, color, color, 6, 5),
      ...tallo([[s * 0.07, 1.34, -0.13], [s * (0.13 + i * 0.05), 1.48 - i * 0.02, -0.2]], 0.03, 0.032, otro, otro, 6, 2),
      ...[[0, 0, 0.08], [0.08, 0.02, 0.06], [-0.07, 0.03, 0.055], [0.01, 0.09, 0.05]].map(([dx, dy, r]) => pieza(bola(r! - i * 0.008), color, [x + dx!, y + dy!, -0.35 + dx! * 0.5])),
    ];
  }))]],
  anillo: ({ color, otro }) => [["Hips", [pieza(new THREE.TorusGeometry(0.33, 0.022, 4, 24), otro, [0, 0.97, 0], [Math.PI / 2 - 0.16, 0, 0], [1, 1, 0.5]), ...corro(13, 0.35, (_a, x, z, i) => [pieza(bola(0.03 - (i % 3) * 0.007, 0), color, [x, 0.97 - z * 0.16, z], [i, i, 0])])]]],
  halo: ({ color, otro }) => [["Head", [[0.2, 0.018, otro], [0.255, 0.026, color], [0.315, 0.014, otro]].map(([r, t, c]) => pieza(new THREE.TorusGeometry(r!, t!, 4, 26), c!, [0, 1.72, -0.12], [-0.25, 0, 0], [1, 1, 0.45]))]],
  hexagono: ({ color, otro }) => [["Head", [pieza(new THREE.CylinderGeometry(0.128, 0.122, 0.045, 6, 1, true), color, [0, 1.745, -0.008], [-0.1, 0, 0]), ...corro(6, 0.122, (_a, x, z) => [pieza(bola(0.017, 0), otro, [x, 1.755 - z * 0.08, z - 0.008])])]]],
  capa: ({ color, otro }) => [["Chest", [-3, -2, -1, 0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((j) => pieza(caja(0.095, 0.36, 0.035), (i + j) % 2 ? otro : color, [i * (0.072 + j * 0.014), 1.3 - j * 0.33, -0.15 - j * 0.06 - Math.abs(i % 2) * 0.014], [0.18, 0, i * 0.045]))).concat(pieza(tubo(0.1, 0.22, 0.06, 10), otro, [0, 1.485, -0.01], [0, 0, 0], [1, 1, 0.7]))]],
  mancha: ({ color, otro }) => [["Chest", [pieza(bola(0.1), color, [0, 1.33, 0.13], [0, 0, 0.3], [1.15, 0.75, 0.6]), ...[0.1, 0.065, 0.03].map((r, i) => pieza(new THREE.TorusGeometry(r, 0.01, 4, 14, Math.PI * 1.6), otro, [0, 1.33, 0.175 + i * 0.01], [0, 0, i * 2], [1.1, 0.75, 1]))]]],
  lago: ({ color, otro }) => [["Chest", [pieza(bola(0.105), otro, [0, 1.33, 0.115], [0, 0, 0], [1.15, 0.9, 0.7]), pieza(bola(0.08), color, [0, 1.33, 0.14], [0, 0, 0], [1.1, 0.85, 0.72])]]],
  cintas: ({ color, otro }) => [["Chest", [-2, -1, 0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((j) => hoja((i + j) % 2 ? otro : color, [i * (0.07 + j * 0.03), 1.45 - j * 0.28, -0.14 - j * 0.05], [Math.PI + 0.28 * (j % 2 ? -1 : 1) + 0.15, 0, -i * 0.1], 0.38, 0.1, 0.15)))]],
  diamantes: ({ color, otro }) => [["Head", corro(9, 0.112, (a, x, z, i) => [hoja(i % 2 ? otro : color, [x, 1.72 - Math.cos(a) * 0.01, z - 0.01], fuera(a, 0.28), i % 2 ? 0.15 : 0.24, 0.06, 0.9)])]],
  penachos: ({ color, otro }) => hombros((s) => [pieza(tubo(0.06, 0.11, 0.07, 8), 0x1c1214, [s * 0.27, 1.515, 0]), pieza(tubo(0.03, 0.045, 0.17, 7), otro, [s * 0.275, 1.62, 0]), pieza(new THREE.SphereGeometry(0.13, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), color, [s * 0.28, 1.69, 0], [0, 0, 0], [1, 0.75, 1]), ...corro(6, 0.11, (_a, x, z) => [pieza(bola(0.03, 0), otro, [s * 0.28 + x, 1.68, z])])]),
};

/** The parts of a distinctive: one for each joint it hangs from, called `distintivo-…` (the light model keeps them whole). */
function distintivo(d: Distintivo, material: THREE.Material): Cargado {
  return HAZ[d.tipo]({ color: d.color, otro: d.otro ?? d.color }).map(([hueso, gs]) => rigida(`distintivo-${d.tipo}-${hueso}`, une(gs), material, hueso));
}
export const esDistintivo = (nombre: string): boolean => nombre.startsWith("distintivo-");
export const distintivosDe = (f: FormaHumana): Cargado => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  return f.distintivos.flatMap((d) => distintivo(d, m));
};

const ABAJO = /pantalon|rodillera/;
const ARRIBA = /camiseta|cuello$/;
const LUZ = /luces|luz/;
/** Their clothes, dyed: each garment of one colour. */
function tenida(p: Parte, ropa: FormaHumana["ropa"]): Parte {
  if (esPiel(p) || /^(piel|pelo|ojo)/.test(p.nombre)) return p;
  const luz = LUZ.test(p.nombre);
  const color = luz ? ropa.luz : ABAJO.test(p.nombre) ? ropa.abajo : ARRIBA.test(p.nombre) ? ropa.arriba : ropa.cuero;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...(luz ? { emissive: color, emissiveIntensity: 0.6 } : {}) });
  return { ...p, material: m };
}

/** Who it is as a person, ready for `montarPartes` on a figure's joints. */
export async function partesHumanas(id: string): Promise<Cargado> {
  const f = formaHumana(id);
  if (!f) throw new Error(`${id}: sin forma humana`);
  const persona = await partesDe(normaliza({ ...f.receta, ropa: "entrenamiento" }));
  return [...persona.map((p) => tenida(p, f.ropa)), ...distintivosDe(f)];
}
