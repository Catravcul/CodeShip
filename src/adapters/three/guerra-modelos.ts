import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { ROPA_OFICIO } from "@modules/personajes/data/piezas";
import { BUCEO, prendaDe, type Outfit, type UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { maestroGuerra } from "@modules/macrocosmos/data/maestros-guerra";
import { descomprimir } from "./centro-entrenamiento";
import { descargar, montarGlb } from "./descarga";
import { bakeFigure } from "./figura-lejana";
import { CubeFigure, P } from "./interior/figure";
import { FiguraMorfologica } from "./morfologia";
import { vestirAnimal } from "./s1-maestros";
import { edificio, type Rol } from "@modules/macrocosmos/data/ejercito";
import { LARGO_POR_ALTO, LIBERADA, MEDIDAS, TALLA_UNIDAD, altoDe, medidaDe } from "@modules/macrocosmos/data/partida";
import { NIVEL_TITAN } from "@modules/macrocosmos/data/titanes";
import { islaHecha, obrasDe, flotaDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";

/**
 * WHAT THE WAR DRAWS (docs/design/macrocosmos.md §7): every building and everybody as ONE geometry in vertex colours, to be
 * drawn instanced. The buildings that exist in their scene, the guardians and the final boss, from their light models
 * (public/modelos/guerra, tools/guerra/ligeros.mjs); the buildings not yet built, a small tree-building made here with
 * what tells it apart from above; the people, boxes in a few poses. All face +z with their feet on y = 0.
 */
type P3 = readonly [number, number, number];

/** A shape painted one colour, moved, turned and scaled, ready to merge. */
export function pieza(g: THREE.BufferGeometry, color: number, en: P3 = [0, 0, 0], giro: P3 = [0, 0, 0], escala: P3 | number = 1): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  if (s !== g) g.dispose();
  for (const k of Object.keys(s.attributes)) if (k !== "position") s.deleteAttribute(k);
  const e = typeof escala === "number" ? ([escala, escala, escala] as const) : escala;
  s.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...en), new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)), new THREE.Vector3(...e)));
  return pinta(s, new THREE.Color(color));
}

function pinta(g: THREE.BufferGeometry, c: THREE.Color): THREE.BufferGeometry {
  const n = g.attributes.position!.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

export function une(ps: readonly THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries([...ps])!;
  for (const p of ps) p.dispose();
  g.computeVertexNormals();
  return g;
}

export const caja = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const tubo = (r1: number, r2: number, h: number, n = 9) => new THREE.CylinderGeometry(r1, r2, h, n);
export const bola = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const aro = (r: number, t: number, arco = Math.PI * 2) => new THREE.TorusGeometry(r, t, 6, 22, arco);
/** The same thing `n` times round, `r` from the middle: `f(angle, x, z)`. */
const ronda = (n: number, r: number, f: (a: number, x: number, z: number) => THREE.BufferGeometry[]): THREE.BufferGeometry[] =>
  Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2).flatMap((a) => f(a, Math.sin(a) * r, Math.cos(a) * r));

interface Tonos { readonly tronco: number; readonly copa: number; readonly copa2: number; readonly suelo: number }
/** Wood and leaves in the savanna; in the pole, trunks of water and crowns of snow; in the kingdom of clouds, pale wood and the green of high meadows. */
const TONOS: Readonly<Record<string, Tonos>> = {
  sabana: { tronco: 0x7a5636, copa: 0x86a23c, copa2: 0x5f8432, suelo: 0xb08c54 },
  reino: { tronco: 0xb08a58, copa: 0x9cc27a, copa2: 0x6fa08a, suelo: 0xe6dfcf },
  fondo: { tronco: 0xd9a08c, copa: 0x58c9c0, copa2: 0xe88aa0, suelo: 0xc9b9a0 },
  "polo-dragon": { tronco: 0x3f93b8, copa: 0xf2f8fc, copa2: 0xc4e2f0, suelo: 0xa9c4d2 },
  oasis: { tronco: 0xe6d8b8, copa: 0x9a62c4, copa2: 0x43b8b0, suelo: 0xc9a266 },
  "earth-medium": { tronco: 0x7a5030, copa: 0x4f8a3a, copa2: 0x86b048, suelo: 0xa08658 },
};

/** A living tree: a flared trunk, its boughs and a crown of clumps. */
function arbol(t: Tonos, x: number, z: number, alto: number, copa: number): THREE.BufferGeometry[] {
  return [
    pieza(tubo(0.5, 1.3, alto, 7), t.tronco, [x, alto / 2, z]),
    ...ronda(3, copa * 0.45, (a, cx, cz) => [
      pieza(tubo(0.22, 0.4, copa * 0.8, 5), t.tronco, [x + cx * 0.6, alto - copa * 0.15, z + cz * 0.6], [Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8]),
      pieza(bola(copa * 0.55), t.copa2, [x + cx, alto + copa * 0.15, z + cz], [a, a, 0], [1, 0.6, 1]),
    ]),
    pieza(bola(copa * 0.7), t.copa, [x, alto + copa * 0.4, z], [0.3, 0.7, 0], [1, 0.6, 1]),
  ];
}

/** What tells each building not yet modelled from the others, seen from above (Sabana master §16). About 18 m wide. */
const SENAS: Readonly<Record<string, (t: Tonos) => THREE.BufferGeometry[]>> = {
  // The solar orchard: leaves of dark glass turned to the sun.
  invernadero: (t) => [
    pieza(tubo(0.6, 1.4, 9, 7), t.tronco, [0, 4.5, 0]),
    ...ronda(7, 5, (a, x, z) => [pieza(caja(3.6, 0.25, 5), 0x1f3f7a, [x, 7.2, z], [0.55, a, 0]), pieza(caja(3.8, 0.12, 5.2), 0xe8c25a, [x, 7.02, z], [0.55, a, 0])]),
    pieza(bola(2), 0xffd257, [0, 10.6, 0]),
  ],
  // The workshop: kilns with their chimneys and a great cog.
  taller: (t) => [
    ...ronda(3, 4.6, (_a, x, z) => [pieza(bola(3), 0xb8683a, [x, 1.2, z], [0, 0, 0], [1, 0.9, 1]), pieza(tubo(0.5, 0.8, 7, 7), 0x5c4a42, [x, 5, z])]),
    pieza(aro(3, 0.8), 0xd9a441, [0, 7.4, 0], [Math.PI / 2, 0, 0]),
    ...ronda(8, 3.9, (a, x, z) => [pieza(caja(1.1, 0.9, 1.1), 0xd9a441, [x, 7.4, z], [0, a, 0])]),
    ...arbol(t, 0, 0, 7, 0.1).slice(0, 1),
  ],
  // The water works: a column of living water between its pools.
  depuradora: (t) => [
    pieza(tubo(8, 8, 0.7, 20), 0x2f8fd0, [0, 0.5, 0]),
    pieza(aro(8, 0.6), t.suelo, [0, 0.7, 0], [Math.PI / 2, 0, 0]),
    pieza(tubo(1.6, 2.6, 8, 9), 0x4fc3ec, [0, 4, 0]),
    ...ronda(4, 4.4, (a, x, z) => [pieza(aro(3, 0.45, Math.PI), 0x8fe0ff, [x * 0.7, 6, z * 0.7], [0, a + Math.PI / 2, 0]), pieza(bola(1.4), 0x6fd2f6, [x * 1.35, 1.6, z * 1.35])]),
    pieza(bola(2.8), 0x9fe9ff, [0, 9.4, 0]),
  ],
  // The living-together centre: an amphitheatre round its tree, and the round huts of its animal shelter.
  convivencia: (t) => [
    pieza(tubo(9, 9.4, 0.9, 18), 0xd8c49a, [0, 0.6, 0]),
    pieza(tubo(6.8, 7, 0.9, 18), 0xe6d5ae, [0, 1.4, 0]),
    ...ronda(3, 7.6, (_a, x, z) => [pieza(tubo(1.7, 1.7, 2.2, 9), 0xe9d8b4, [x, 2, z]), pieza(new THREE.ConeGeometry(2.4, 2, 9), 0xd9823b, [x, 4, z])]),
    ...arbol(t, 0, 0, 7.5, 4.6),
  ],
  // The colossal Commander of Water, where its plate's model is missing: a great tree over its pool.
  comandante: (t) => [
    pieza(tubo(8.8, 8.8, 0.7, 20), 0x0590d6, [0, 0.5, 0]),
    ...ronda(5, 4.6, (_a, x, z) => arbol(t, x, z, 12, 4)),
    ...arbol(t, 0, 0, 20, 8),
    ...ronda(6, 6.5, (_a, x, z) => [pieza(bola(1.1, 2), 0x4fc3ec, [x, 15, z])]),
  ],
  // The hall of advances: the shelves of its library and a telescope's dome.
  biblioteca: (t) => [
    ...ronda(8, 6.6, (a, x, z) => [pieza(caja(3, 6, 1.4), [0x9a4f3f, 0x3f6f9a, 0xc79a45, 0x4f8a5a][Math.round((a / Math.PI) * 4) % 4]!, [x, 3.4, z], [0, a, 0])]),
    pieza(tubo(4.6, 5, 7, 12), t.tronco, [0, 3.5, 0]),
    pieza(new THREE.SphereGeometry(4.8, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xdfe9f2, [0, 7, 0]),
    pieza(tubo(0.7, 1, 7, 8), 0xd9a441, [0, 11.4, 1.8], [0.7, 0, 0]),
  ],
  // The hospital: white domes and the green cross on the biggest.
  hospital: () => [
    pieza(new THREE.SphereGeometry(5.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xf6fbfa, [0, 0.6, 0]),
    ...ronda(5, 7, (_a, x, z) => [pieza(new THREE.SphereGeometry(2.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xdcefe9, [x, 0.5, z])]),
    pieza(caja(6, 0.9, 1.9), 0x1fae72, [0, 6.6, 0]),
    pieza(caja(1.9, 0.9, 6), 0x1fae72, [0, 6.6, 0]),
  ],
  // A gym not modelled: rings and bars.
  gimnasio: (t) => [
    pieza(tubo(8, 8.4, 0.8, 16), 0xc9573f, [0, 0.6, 0]),
    ...ronda(4, 5.6, (a, x, z) => [pieza(caja(0.5, 6, 0.5), t.tronco, [x, 3.6, z]), pieza(caja(6, 0.4, 0.4), 0xeadfca, [x * 0.8, 6.4, z * 0.8], [0, a, 0])]),
  ],
  // The flight terminal, without a plate yet (building 11): its hall of glass and, on top, the pad the craft comes down on, with its ring and its lights.
  terminal: (t) => [
    pieza(tubo(5.2, 5.8, 4.2, 14), 0x4f9fc0, [0, 2.3, 0]),
    ...ronda(7, 5.9, (_a, x, z) => [pieza(tubo(0.4, 0.6, 5, 6), t.tronco, [x, 2.7, z])]),
    pieza(tubo(9, 7.2, 1, 24), t.suelo, [0, 5.4, 0]),
    pieza(tubo(8.5, 8.5, 0.2, 24), 0x3d4650, [0, 6, 0]),
    pieza(aro(6.4, 0.22), 0xffd257, [0, 6.1, 0], [Math.PI / 2, 0, 0]),
    ...[1, -1].map((s) => pieza(caja(0.9, 0.12, 5.6), 0xf6f8f6, [s * 1.9, 6.14, 0])),
    pieza(caja(3, 0.12, 0.9), 0xf6f8f6, [0, 6.14, 0]),
    ...ronda(8, 8.5, (a, x, z) => [pieza(bola(0.4), a % 1.6 < 0.7 ? 0x6ee06a : 0xffe07a, [x, 6.2, z])]),
  ],
  campos: (t) => [
    ...[0, 1, 2].flatMap((i) => [pieza(tubo(8 - i * 2.2, 8 - i * 2.2, 0.8, 14), t.suelo, [0, 1 + i * 3, 0]), pieza(tubo(7.6 - i * 2.2, 7.6 - i * 2.2, 0.9, 14), i % 2 ? 0xe2c044 : 0x6fae3f, [0, 1.7 + i * 3, 0])]),
    pieza(tubo(0.8, 1.4, 9, 7), t.tronco, [0, 4.5, 0]),
  ],
};
/** For a sanctuary without a light model of these. */
const residencia = (t: Tonos) => [...ronda(5, 5.6, (_a, x, z) => [pieza(bola(2.6), 0xe6c48a, [x, 2, z], [0, 0, 0], [1, 0.9, 1])]), ...arbol(t, 0, 0, 7, 5)];
const nucleoSantuario = (t: Tonos) => [pieza(tubo(9, 10, 1.4, 18), t.suelo, [0, 0.7, 0]), ...ronda(4, 6, (_a, x, z) => arbol(t, x, z, 9, 4)), ...arbol(t, 0, 0, 14, 6)];

/** A round open pavilion of the kingdom of clouds: a white terrace, its columns and a dome of gold. */
const pabellon = (x: number, z: number, y: number, r: number, alto: number): THREE.BufferGeometry[] => [
  pieza(tubo(r * 1.15, r * 1.25, 0.6, 14), 0xf6f3ea, [x, y + 0.3, z]),
  pieza(tubo(r * 0.55, r * 0.6, alto, 10), 0x7f9fc4, [x, y + alto / 2, z]),
  ...ronda(7, r * 0.9, (_a, cx, cz) => [pieza(tubo(r * 0.08, r * 0.1, alto, 5), 0xfffdf6, [x + cx, y + alto / 2, z + cz])]),
  pieza(tubo(r * 1.08, r * 1.12, 0.5, 14), 0xe9dfc4, [x, y + alto, z]),
  pieza(new THREE.SphereGeometry(r * 0.98, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xe0ad45, [x, y + alto + 0.2, z], [0, 0, 0], [1, 0.8, 1]),
  pieza(new THREE.ConeGeometry(r * 0.12, r * 0.9, 5), 0xfff0c0, [x, y + alto + r * 1.15, z]),
];
/**
 * The trench's floor builds in bubbles (Berón 2026-12-27: «sus edificios son burbujas en sí»): each a chamber of glass on
 * a stalk of coral, held by three ribs, with what tells it apart inside. Where each building has its chambers: x, z, the
 * height of the middle and the radius; the first is the main one.
 */
type Camara = readonly [x: number, z: number, y: number, r: number];
const CAMARAS: Readonly<Record<string, readonly Camara[]>> = {
  principal: [[0, 0, 9.5, 6], ...[0, 1, 2, 3, 4].map((i): Camara => [Math.sin(i * 1.257 + 0.6) * 7, Math.cos(i * 1.257 + 0.6) * 7, 3.6 + (i % 2) * 1.4, 2.4])],
  residencias: [[0, 0, 9, 3.4], ...[0, 1, 2, 3, 4].map((i): Camara => [Math.sin(i * 1.257) * 5.6, Math.cos(i * 1.257) * 5.6, 3.4 + (i % 3) * 1.5, 2.6])],
  comandante: [[0, 0, 11, 7]],
};
const UNA: readonly Camara[] = [[0, 0, 7.4, 6.4]];
const camaras = (tipo: string): readonly Camara[] => CAMARAS[tipo] ?? UNA;
const CORAL = [0xe88aa0, 0xf0a878, 0xc77bd0] as const;
/** The coral of a chamber: its stalk, three ribs round the glass and the lamp of living light on top. */
const coral = ([x, z, y, r]: Camara, i: number): THREE.BufferGeometry[] => [
  pieza(tubo(r * 0.34, r * 0.62, Math.max(0.6, y - r * 0.8), 8), CORAL[i % 3]!, [x, (y - r * 0.8) / 2, z]),
  ...[0, 1, 2].map((k) => pieza(aro(r * 1.01, r * 0.05), CORAL[(i + k) % 3]!, [x, y, z], [0, (k * Math.PI) / 3 + i, 0])),
  pieza(tubo(r * 0.74, r * 0.6, r * 0.16, 12), 0xe9dcc4, [x, y - r * 0.6, z]),
  pieza(bola(r * 0.16), 0x9ffbf0, [x, y + r * 1.06, z]),
];
/** What each one keeps in its main chamber (the signs of `SENAS`, small enough to fit under the glass). */
const DENTRO: Readonly<Record<string, () => THREE.BufferGeometry[]>> = {
  principal: () => [pieza(tubo(1, 1.8, 6.4, 8), 0xf6d98a, [0, 9, 0]), ...ronda(5, 2.6, (_a, x, z) => [pieza(bola(1.1), 0x58c9c0, [x, 11, z])]), pieza(bola(1.6), 0xfff2b0, [0, 12.6, 0])],
  residencias: () => camaras("residencias").map(([x, z, y, r]) => pieza(bola(r * 0.42), 0xffd98a, [x, y - r * 0.15, z])),
  invernadero: () => [pieza(bola(2.6, 2), 0xffc83a, [0, 7.6, 0]), ...ronda(6, 3.9, (a, x, z) => [pieza(caja(1.8, 0.2, 2.4), 0x1f3f7a, [x, 5.6, z], [0.5, a, 0])])],
  taller: () => [pieza(aro(2.6, 0.7), 0xd9a441, [0, 7.8, 0], [0.5, 0, 0]), ...ronda(8, 3.3, (a, x, z) => [pieza(caja(0.9, 0.9, 0.9), 0xd9a441, [x, 7.8 - z * 0.5, z * 0.86], [0, a, 0])]), pieza(bola(1.2), 0xff8a3a, [0, 7.8, 0])],
  depuradora: () => [pieza(tubo(1, 1.8, 6, 9), 0x4fc3ec, [0, 7, 0]), pieza(bola(2), 0x9fe9ff, [0, 10, 0]), ...ronda(5, 3.4, (_a, x, z) => [pieza(bola(0.9), 0x6fd2f6, [x, 5, z])])],
  convivencia: () => [pieza(tubo(4.4, 4.6, 0.6, 16), 0xe6d5ae, [0, 4.4, 0]), ...ronda(6, 3, (a, x, z) => [pieza(tubo(0.5, 0.7, 1.7, 6), [0xd9823b, 0x58c9c0, 0xc77bd0][Math.round(a) % 3]!, [x, 5.4, z])]), pieza(tubo(0.4, 0.7, 4, 6), 0xd9a08c, [0, 6.4, 0]), pieza(bola(2), 0x58c9c0, [0, 9.4, 0], [0, 0, 0], [1, 0.6, 1])],
  biblioteca: () => [...ronda(6, 3.4, (a, x, z) => [pieza(caja(2.2, 3.6, 0.8), [0x9a4f3f, 0x3f6f9a, 0xc79a45][Math.round(a) % 3]!, [x, 6, z], [0, a, 0])]), pieza(tubo(0.5, 0.8, 5, 8), 0xd9a441, [0, 8.8, 0.6], [0.7, 0, 0])],
  hospital: () => [pieza(caja(5, 1.4, 1.4), 0x1fae72, [0, 8, 1.6]), pieza(caja(1.4, 5, 1.4), 0x1fae72, [0, 8, 1.6]), pieza(tubo(3.6, 3.8, 1, 14), 0xf6fbfa, [0, 4.4, 0])],
  gimnasio: () => [pieza(tubo(4.6, 4.8, 0.6, 16), 0xc9573f, [0, 4.4, 0]), ...ronda(4, 3, (a, x, z) => [pieza(caja(0.4, 4.4, 0.4), 0x6b4a3a, [x, 6.4, z]), pieza(caja(4, 0.35, 0.35), 0xeadfca, [x * 0.7, 8.6, z * 0.7], [0, a, 0])])],
  terminal: () => [pieza(tubo(4.4, 4.6, 0.7, 16), 0x3d4650, [0, 5, 0]), pieza(aro(3.2, 0.2), 0xffd257, [0, 5.4, 0], [Math.PI / 2, 0, 0]), pieza(bola(1, 2), 0xf6f8f6, [0, 7, 0], [0, 0.6, 0], [1.1, 1, 2.8]), ...ronda(6, 4, (_a, x, z) => [pieza(bola(0.35), 0x9ffbf0, [x, 5.6, z])])],
  campos: () => [...[0, 1, 2].map((i) => pieza(tubo(4.4 - i * 1.2, 4.4 - i * 1.2, 0.7, 14), i % 2 ? 0xe2c044 : 0x4fae6f, [0, 4.6 + i * 1.9, 0])), pieza(tubo(0.5, 0.8, 5, 7), 0xd9a08c, [0, 6.6, 0])],
};
const enBurbujas = (tipo: string): THREE.BufferGeometry[] => [...camaras(tipo).flatMap(coral), ...(DENTRO[tipo]?.() ?? [])];
/** The oasis's way of building, as in its plates: a vault of violet skin held by ribs of ivory, open below. */
const nido = (x: number, z: number, y: number, r: number, piel = 0x9a62c4): THREE.BufferGeometry[] => [
  pieza(new THREE.SphereGeometry(r * 0.94, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), piel, [x, y, z]),
  ...[0, 1, 2, 3].map((k) => pieza(aro(r, r * 0.07, Math.PI), 0xf0e4c8, [x, y, z], [0, (k * Math.PI) / 4, 0])),
  ...ronda(8, r, (_a, cx, cz) => [pieza(tubo(r * 0.07, r * 0.12, y, 5), 0xe6d8b8, [x + cx, y / 2, z + cz])]),
  pieza(bola(r * 0.16), 0xffd98a, [x, y + r * 1.05, z]),
];
/** What a sanctuary builds in its own way while it has no plates (`SENAS`' for the rest). */
const PROPIAS: Readonly<Record<string, Readonly<Record<string, (t: Tonos) => THREE.BufferGeometry[]>>>> = {
  reino: {
    // A flying island as its others, on the back of its gas manta (data/santuarios-guerra.ts `islaHecha`): the terminal's pad on its meadow.
    terminal: (t) => [
      pieza(bola(1, 2), 0x8fc4e6, [0, 1.9, 0], [0, 0, 0], [6.4, 1.7, 5.2]),
      ...[1, -1].flatMap((s) => [pieza(new THREE.ConeGeometry(3.6, 6, 4), 0xa9d4f0, [s * 6, 2.3, 0], [0, 0, -s * 1.45], [1, 1, 0.9]), pieza(bola(0.55), 0xfff2b0, [s * 4.6, 2.9, 2.4]), pieza(bola(0.45), 0xfff2b0, [s * 6.4, 2.7, 0.9])]),
      pieza(new THREE.ConeGeometry(8.4, 4.6, 11), 0xa79a94, [0, 4.6, 0], [Math.PI, 0, 0]),
      pieza(tubo(9.5, 8.6, 1, 18), t.copa, [0, 7.2, 0]),
      ...ronda(6, 8.2, (a, x, z) => [pieza(bola(1.1), a % 2 < 1 ? t.copa2 : 0xb78af0, [x, 8.3, z])]),
      ...SENAS.terminal!(t).map((g) => g.scale(0.8, 0.8, 0.8).translate(0, 7.4, 0)),
    ],
    principal: (t) => [...ronda(5, 6.6, (a, x, z) => (Math.round(a * 10) % 2 ? arbol(t, x, z, 2.6, 2.6) : pabellon(x, z, 0.4, 1.9, 3))), pieza(tubo(5, 5.6, 2.4, 16), 0xf6f3ea, [0, 1.2, 0]), ...pabellon(0, 0, 2.2, 3.7, 5)],
    residencias: (t) => [...ronda(5, 5.8, (_a, x, z) => pabellon(x, z, 0.3, 1.8, 2.2)), ...arbol(t, 0, 0, 4.5, 4)],
  },
  oasis: {
    // Its forge, in the heat of the rock; its springs, that climb and fall from basin to basin; its hospital, under the glow of the fungi.
    taller: () => [...nido(0, 0, 7, 6.2, 0x7a4a9a), pieza(tubo(2.4, 3.2, 4, 9), 0x6a4a44, [0, 2.2, 0]), pieza(bola(2.2, 2), 0xff8a2e, [0, 5, 0]), ...ronda(5, 7.6, (a, x, z) => [pieza(caja(1.8, 1.8, 1.8), 0xd9a441, [x, 1.4, z], [0, a, 0])])],
    depuradora: () => [...nido(0, 0, 9, 4.2, 0x43b8b0), ...[0, 1, 2].flatMap((i) => [pieza(tubo(8.4 - i * 2, 8.8 - i * 2, 1.2, 14), 0xe0bd7c, [0, 1 + i * 1.7, 0]), pieza(tubo(7.9 - i * 2, 7.9 - i * 2, 0.4, 14), 0x35c4d6, [0, 1.6 + i * 1.7, 0])]), pieza(tubo(0.9, 1.3, 7, 8), 0x8fe9f2, [0, 7, 0])],
    hospital: () => [...nido(0, 0, 6, 5.4, 0xe9dcf2), ...ronda(3, 7.4, (_a, x, z) => nido(x, z, 2.6, 2.2, 0xb58ad8)), pieza(caja(5, 1.4, 1), 0x1fae72, [0, 8.6, 5]), pieza(caja(1.4, 5, 1), 0x1fae72, [0, 8.6, 5])],
  },
};

/** What a low building made here stands on, to be as tall as the others: a great trunk with its roots, its boughs and leaves under the deck at `y`. */
const alzado = (t: Tonos, y: number): THREE.BufferGeometry[] => [
  pieza(tubo(2.6, 4, y, 9), t.tronco, [0, y / 2, 0]),
  ...ronda(6, 4.4, (a, x, z) => [pieza(new THREE.ConeGeometry(1.1, 5, 5), t.tronco, [x, 0.5, z], [Math.PI / 2 - 0.25, a, 0])]),
  ...ronda(6, 5, (a, x, z) => [
    pieza(tubo(0.7, 0.9, Math.min(7, y), 5), t.tronco, [x, y - Math.min(7, y) * 0.42, z], [Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75]),
    pieza(bola(2.1), t.copa2, [x * 1.6, y - 0.9, z * 1.6], [a, a, 0], [1, 0.55, 1]),
  ]),
];

/** A building made here: its plinth and its own signs, raised until it is `alto` (its width is about 19.2). */
export function edificioHecho(tipo: string, de: string, alto = 0): THREE.BufferGeometry {
  // (A land of before has its sanctuary's.)
  const santuario = obrasDe(de);
  const t = TONOS[santuario] ?? TONOS.sabana!;
  const senas = santuario === "fondo" ? () => enBurbujas(tipo) : PROPIAS[santuario]?.[tipo] ?? SENAS[tipo] ?? (tipo === "principal" ? nucleoSantuario : residencia);
  // (An island stands on nothing, nor is raised on a trunk.)
  if (santuario === "reino" && islaHecha(tipo)) return une(senas(t));
  const g = une([pieza(tubo(9.2, 9.6, 0.5, 18), t.suelo, [0, 0.25, 0]), ...senas(t)]);
  g.computeBoundingBox();
  const falta = alto - g.boundingBox!.max.y;
  if (falta < alto * MEDIDAS.margen) return g;
  g.deleteAttribute("normal");
  return une([g.translate(0, falta, 0), ...alzado(t, falta)]);
}
const ANCHO_HECHO = 19.2;

/** How big a building of this sanctuary is drawn (m). A floating one counts from the ground: its cloud is part of its height. */
export function tallaEdificio(tipo: string, santuario: string): { readonly ancho: number; readonly alto: number } {
  const m = medidaDe(edificio(tipo)!.papel);
  return { ancho: m.anchoM, alto: m.altoM - flotaDe(santuarioGuerra(santuario)!, tipo) };
}
/** The one made here, at its size. */
export function edificioPuesto(tipo: string, santuario: string): THREE.BufferGeometry {
  const t = tallaEdificio(tipo, santuario);
  return encaja(edificioHecho(tipo, santuario, (t.alto * ANCHO_HECHO) / t.ancho), t);
}

/** The glass of the one made here in bubbles (the trench's floor), in its place and at its size; none for the others. */
export function cristalPuesto(tipo: string, santuario: string): THREE.BufferGeometry | undefined {
  if (santuario !== "fondo") return undefined;
  const t = tallaEdificio(tipo, santuario);
  const [bajo, molde] = [0, (t.alto * ANCHO_HECHO) / t.ancho].map((alto) => edificioHecho(tipo, santuario, alto)) as [THREE.BufferGeometry, THREE.BufferGeometry];
  for (const g of [bajo, molde]) g.computeBoundingBox();
  // Raised with its chambers.
  const sube = molde.boundingBox!.max.y - bajo.boundingBox!.max.y;
  return encaja(une(camaras(tipo).map(([x, z, y, r]) => pieza(bola(r, 3), 0xbff2ff, [x, y + sube, z]))), t, true, molde);
}

/** What a floating building stands on: a bank of cloud 1 of radius, flat on top at y 0 and 1 deep. */
export const nubeSuelo = (): THREE.BufferGeometry =>
  une([
    pieza(tubo(0.98, 0.86, 0.3, 16), 0xf7fafd, [0, -0.15, 0]),
    ...ronda(9, 0.8, (a, x, z) => [pieza(bola(0.3), a % 1.4 < 0.7 ? 0xffffff : 0xdfe9f4, [x, -0.3, z], [a, a, 0], [1, 0.95, 1])]),
    ...ronda(5, 0.42, (a, x, z) => [pieza(bola(0.36), 0xc3d3e6, [x, -0.55, z], [a, 0, a], [1, 1.15, 1])]),
  ]);

/** The open water a building of the pole floats on: a pool 1 of radius, lit from the tower's water in its middle, the ice broken round it. */
export function pozaHielo(): THREE.BufferGeometry {
  const n = 26;
  const orilla = (i: number): number => 0.93 + 0.05 * Math.sin(i * 2.3) + 0.02 * Math.sin(i * 5.1);
  const anillo = (r0: (i: number) => number, r1: (i: number) => number, y0: number, y1: number, c0: number, c1: number): THREE.BufferGeometry => {
    const p: number[] = [];
    const c: number[] = [];
    const [a, b] = [new THREE.Color(c0), new THREE.Color(c1)];
    for (let i = 0; i < n; i++) {
      const q = (k: number, r: (i: number) => number, y: number): number[] => [Math.sin((k / n) * Math.PI * 2) * r(k % n), y, Math.cos((k / n) * Math.PI * 2) * r(k % n)];
      p.push(...q(i, r0, y0), ...q(i, r1, y1), ...q(i + 1, r1, y1), ...q(i, r0, y0), ...q(i + 1, r1, y1), ...q(i + 1, r0, y0));
      for (const k of [a, b, b, a, b, a]) c.push(k.r, k.g, k.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    return g;
  };
  return une([
    anillo(() => 0, () => 0.66, 0, 0, 0x4fe6e2, 0x1a8ea6),
    anillo(() => 0.66, orilla, 0, 0, 0x1a8ea6, 0x083a56),
    anillo(orilla, (i) => orilla(i) + 0.012, 0, 0.022, 0x9fd8ea, 0xeaf6fc),
    anillo((i) => orilla(i) + 0.012, (i) => orilla(i) + 0.05, 0.022, 0.01, 0xf6fbff, 0xdcebf5),
    ...ronda(9, 0.84, (a, x, z) => {
      const k = 0.9 + 0.12 * Math.sin(a * 7);
      return [pieza(tubo(0.03 + 0.022 * Math.abs(Math.sin(a * 3)), 0.045 + 0.022 * Math.abs(Math.sin(a * 3)), 0.02, 5), 0xf2f9fe, [x * k, 0.01, z * k], [0, a * 3, 0], [1, 1, 0.7])];
    }),
  ]);
}

export const urlLigero = (id: string): string => `${import.meta.env.BASE_URL}modelos/guerra/${id}.glb.gz`;
const cargas = new Map<string, Promise<ReadonlyMap<string, THREE.BufferGeometry>>>();
/** A light model's geometry (public/modelos/guerra/<id>.glb.gz), fetched once. */
export const ligero = async (id: string): Promise<THREE.BufferGeometry> => [...(await mallas(id)).values()].at(-1)!;

/** A creature with a mesh for each pose, standing still, in the metres it was made in (tools/blender/quimeras.py, abominaciones.py). */
export const quietoDe = async (id: string): Promise<THREE.BufferGeometry> => (await mallas(id)).get("quieto")!;

/** What a light model carries apart (rts_polo.py), if it does: the cloth of its banners, to be painted in its side's colour, its glass, the crag it grips in its own land (rts_oasis.py): over the ground, or under the sea, it floats without it, and the small Commanders that adorn it, those of its own land (`sitiosDe`). */
export const aparte = async (id: string, que: "tela" | "vidrio" | "roca" | "mini"): Promise<THREE.BufferGeometry | undefined> => (await mallas(id)).get(`${id}-${que}`);

/** Where a small Commander stands in a building: its foot, and how tall and how wide it may be. */
export interface SitioMini { readonly x: number; readonly y: number; readonly z: number; readonly alto: number; readonly ancho: number }
/** The places of a light model's small Commanders (rts_piezas.py `adorno`: «<id>-sitio-<i>»), in its own metres. */
export const sitiosDe = async (id: string): Promise<readonly SitioMini[]> => (await mallas(id), sitios.get(id) ?? []);
const sitios = new Map<string, readonly SitioMini[]>();
/** The same places once its building is fitted (`encaja`) `k` times its size. */
export function sitiosPuestos(ss: readonly SitioMini[], g: THREE.BufferGeometry, k: number): readonly SitioMini[] {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  return ss.map((s) => ({ x: (s.x - (min.x + max.x) / 2) * k, y: (s.y - min.y) * k, z: (s.z - (min.z + max.z) / 2) * k, alto: s.alto * k, ancho: s.ancho * k }));
}

/** The normals of a thin shape: where the two sides of a fold cancel out, upwards (with none, it would be drawn black). */
function normales(g: THREE.BufferGeometry): void {
  g.computeVertexNormals();
  const n = g.attributes.normal!;
  for (let i = 0; i < n.count; i++) if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) < 0.5) n.setXYZ(i, 0, 1, 0);
}

/** A light model's meshes, by their names. */
export function mallas(id: string): Promise<ReadonlyMap<string, THREE.BufferGeometry>> {
  let c = cargas.get(id);
  if (!c) {
    // (`descargar`: whoever waits for it on screen sees how far it is, and whether it failed.)
    c = descargar(urlLigero(id), async (datos, texturas) => {
      const { scene } = await montarGlb(await descomprimir(datos), texturas);
      const ms = new Map<string, THREE.BufferGeometry>();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        // (The people's wear their picture: tools/guerra/heroes-pagina.ts `retrata`.)
        const { map } = m.material as THREE.MeshStandardMaterial;
        if (map) (m.geometry.userData.mapa = map), normales(m.geometry);
        ms.set(o.name, m.geometry);
      });
      if (!ms.size) throw new Error(`${id}: sin malla`);
      const ss: SitioMini[] = [];
      scene.traverse(({ name, position: p, scale: e }) => void (name.startsWith(`${id}-sitio-`) && ss.push({ x: p.x, y: p.y, z: p.z, alto: e.y, ancho: e.x })));
      sitios.set(id, ss);
      return ms;
    });
    c.catch(() => cargas.delete(id));
    cargas.set(id, c);
  }
  return c;
}

/** Centres a geometry on its ground and fits it, in its own proportions: `ancho` its larger side seen from above and `alto` its height, at most (or one alone). */
export function encaja(g0: THREE.BufferGeometry, a: { readonly ancho?: number; readonly alto?: number }, suelo = true, molde = g0): THREE.BufferGeometry {
  const g = g0.clone();
  molde.computeBoundingBox();
  const b = molde.boundingBox!;
  const t = b.getSize(new THREE.Vector3());
  const k = Math.min(a.ancho ? a.ancho / Math.max(t.x, t.z) : Infinity, a.alto ? a.alto / t.y : Infinity);
  g.translate(-(b.min.x + b.max.x) / 2, suelo ? -b.min.y : -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2);
  g.scale(k, k, k);
  return g;
}

/** How big each kind of unit is drawn (m), the light models and the whole ones (guerra-completos.ts) alike: data/partida.ts. */
export { TALLA_UNIDAD };

// ── The people ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const POSES_GENTE = ["quieto", "paso1", "paso2", "hechizo"] as const;
export type PoseGente = (typeof POSES_GENTE)[number];
/** And under water (Berón 2026-12-28: «sería ideal que las unidades dentro del agua se muevan nadando»): treading, two strokes of the crawl, lying along +z with the middle on y = 0, and casting. */
export const POSES_AGUA = ["flota", "nado1", "nado2", "conjura"] as const;
export type PoseAgua = (typeof POSES_AGUA)[number];
/** The wetsuit of the sanctuaries (sanctuary-one/domain/ropa.ts `BUCEO`), its fins and its bottle. */
const NEOPRENO = BUCEO.top!;
const ALETA = 0x3fd0e0;
const BOTELLA = 0xf2c23a;

/** How tall `gente` and `genteAgua` are made (m); then they take their size on the field. */
const GENTE_HECHA_M = 3.45;
function aSuTalla<T extends Readonly<Record<string, THREE.BufferGeometry>>>(partes: T): T {
  const k = TALLA_UNIDAD.gente / GENTE_HECHA_M;
  for (const g of Object.values(partes)) g.scale(k, k, k);
  return partes;
}

/** A warrior of level 1 under water, in the wetsuit (the others go in a bubble, in their uniform): `ropa` still takes the side's colour. */
export function genteAgua(p: PoseAgua): ReturnType<typeof gente> {
  const nada = p === "nado1" ? 1 : p === "nado2" ? -1 : 0;
  const pierna = (s: number) => {
    const a = nada ? 0.32 * nada * s : s * 0.3;
    const pie = (d: number): P3 => [s * 0.28, 1.45 - Math.cos(a) * d, -Math.sin(a) * d];
    return [pieza(caja(0.4, 1.45, 0.42), NEOPRENO, pie(0.7), [a, 0, 0]), pieza(caja(0.5, 0.8, 0.12), ALETA, pie(1.75), [a, 0, 0])];
  };
  // One arm ahead (over the head) and the other back; treading, both open; casting, both forward.
  const brazo = (s: number) => {
    const alza = nada * s > 0;
    if (nada) return pieza(caja(0.28, 1.25, 0.3), NEOPRENO, alza ? [s * 0.5, 3.15, 0.1] : [s * 0.66, 1.95, 0.1], [0, 0, alza ? -s * 0.08 : s * 0.12]);
    return p === "conjura" ? pieza(caja(0.28, 1.15, 0.3), NEOPRENO, [s * 0.5, 2.35, 0.65], [-1.35, 0, 0]) : pieza(caja(0.28, 1.15, 0.3), NEOPRENO, [s * 0.95, 2.15, 0.15], [0, 0, s * 0.95]);
  };
  const partes = {
    cuerpo: une([
      ...pierna(1), ...pierna(-1), brazo(1), brazo(-1),
      pieza(caja(0.6, 0.62, 0.6), 0xb98058, [0, 3, 0]),
      pieza(caja(0.52, 0.24, 0.12), 0x9fe8ff, [0, 3.06, 0.32]),
      ...[1, -1].map((s) => pieza(tubo(0.17, 0.17, 0.95, 7), BOTELLA, [s * 0.19, 2.05, -0.46])),
    ]),
    ropa: une([pieza(caja(1.02, 1.2, 0.6), 0xffffff, [0, 2.05, 0]), pieza(caja(0.7, 0.62, 0.42), 0xffffff, [0, 3.1, -0.16])]),
  };
  if (nada) for (const g of Object.values(partes)) acuesta(g, 1.8);
  return aSuTalla(partes);
}
/** Lays a shape made standing along +z, face down, with the point `medio` up it on the origin. */
const acuesta = (g: THREE.BufferGeometry, medio: number): THREE.BufferGeometry => g.translate(0, -medio, 0).rotateX(Math.PI / 2);

/** What each role wears, in colours and pieces: the uniform of its trade (personajes/data/piezas.ts `ROPA_OFICIO`). */
export const uniformeDe = (rol: Rol): Outfit => prendaDe(ROPA_OFICIO[rol]!)!;
/** What tells each uniform from up there, as its sheet has it (PER-001.x): the colour of its trims. */
const VIVO: Readonly<Record<Rol, number>> = { guerrero: 0xf2ead8, adepto: 0x7a4fc0, medico: 0x35b8a6, estratega: 0xd9c9a0, explorador: 0xd9b54a };
const PELO = 0x3a2a1e;

/**
 * A level 1 person in one pose and the uniform of their role, as tall as `TALLA_UNIDAD` says (over life, to be seen from up
 * here): `cuerpo`, and `ropa` (white: the side's colour is laid on it), the cape and the shoulders that tell whose they are.
 */
export function gente(p: PoseGente, rol: Rol = "guerrero"): { readonly cuerpo: THREE.BufferGeometry; readonly ropa: THREE.BufferGeometry } {
  const paso = p === "paso1" ? 0.6 : p === "paso2" ? -0.6 : 0;
  const PIEL = 0xb98058;
  const o = uniformeDe(rol);
  const vivo = VIVO[rol];
  const manga = o.coat ?? o.sleeves ?? (o.sleeveless ? PIEL : o.top);
  const pierna = (s: number) => {
    // Hung from the hip: `d` down the leg, in front of it by `z`.
    const de = (d: number, z = 0): P3 => [s * 0.28, 1.5 - d * Math.cos(paso) + z * Math.sin(paso * s), Math.sin(paso * s) * d + z * Math.cos(paso)];
    const giro: P3 = [-paso * s, 0, 0];
    return [
      pieza(caja(0.42, 0.75, 0.46), o.pants, de(0.38), giro),
      pieza(caja(0.4, 0.6, 0.42), o.shorts ? PIEL : o.pants, de(1), giro),
      pieza(caja(0.44, 0.24, 0.6), o.shoes, de(1.36, 0.06), giro),
      ...(o.coat ? [] : [pieza(caja(0.46, 0.14, 0.5), vivo, de(0.72), giro)]),
    ];
  };
  const alza = p === "hechizo";
  const brazo = (s: number) => {
    const giro: P3 = alza ? [-1.35, 0, 0] : [paso * s, 0, 0];
    // From the shoulder: the sleeve, then the forearm (bare, or in the glove).
    const de = (d: number): P3 => (alza ? [s * 0.55, 2.42 - d * 0.22, 0.12 + d * 0.98] : [s * 0.68, 2.5 - d * Math.cos(paso), Math.sin(-paso * s) * d]);
    return [pieza(caja(0.3, 0.7, 0.32), manga, de(0.32), giro), pieza(caja(0.28, 0.5, 0.3), o.gloves ?? PIEL, de(0.9), giro)];
  };
  // The coat to the knee, open in front over the shirt and the trousers.
  const bata = o.coat !== undefined
    ? [
        pieza(caja(1.1, 1.24, 0.5), o.coat, [0, 2.04, -0.08]),
        ...[1, -1].flatMap((s) => [pieza(caja(0.32, 2, 0.2), o.coat!, [s * 0.4, 1.68, 0.28]), pieza(caja(0.07, 2, 0.22), vivo, [s * 0.23, 1.68, 0.29])]),
        pieza(caja(1.14, 0.9, 0.16), o.coat, [0, 1.12, -0.32]),
        pieza(caja(0.4, 1.2, 0.5), o.top, [0, 2.04, 0.1]),
      ]
    : [pieza(caja(1.06, 1.2, 0.62), o.top, [0, 2.05, 0]), pieza(caja(1.1, 0.16, 0.66), vivo, [0, 1.52, 0]), pieza(caja(0.2, 0.9, 0.66), vivo, [0, 2.1, 0.01])];
  const cabeza = [
    pieza(caja(0.62, 0.66, 0.62), PIEL, [0, 3, 0]),
    ...(o.hat
      ? [pieza(tubo(0.72, 0.72, 0.1, 8), o.hat.color, [0, 3.34, 0]), pieza(tubo(0.3, 0.4, 0.34, 8), o.hat.color, [0, 3.52, 0])]
      : [pieza(caja(0.68, 0.34, 0.68), PELO, [0, 3.3, -0.03]), pieza(caja(0.66, 0.4, 0.2), PELO, [0, 3.05, -0.26])]),
    // (the warrior's band, the strategist's cap)
    ...(rol === "guerrero" ? [pieza(caja(0.72, 0.14, 0.72), 0xc8453b, [0, 3.2, 0])] : []),
    ...(rol === "estratega" ? [pieza(caja(0.76, 0.24, 0.76), o.top, [0, 3.44, 0]), pieza(caja(0.6, 0.08, 0.3), vivo, [0, 3.34, 0.46])] : []),
  ];
  return aSuTalla({
    cuerpo: une([...pierna(1), ...pierna(-1), ...brazo(1), ...brazo(-1), ...bata, ...cabeza]),
    ropa: une([
      pieza(caja(0.8, 1.3, 0.1), 0xffffff, [0, 1.85, -0.46], [0.12, 0, 0]),
      ...[1, -1].map((s) => pieza(caja(0.44, 0.16, 0.6), 0xffffff, [s * 0.58, 2.68, 0], [0, 0, -s * 0.2])),
    ]),
  });
}

/** How tall one is on the field at level 1, with their hat, if any. */
export const GENTE_ALTO = (TALLA_UNIDAD.gente * 3.7) / GENTE_HECHA_M;
/** A final boss as a man or a woman, by the same measure (with it they are as tall as a hero of their level: Berón 2026-12-30 14:51). */
export const JEFE_HUMANO_ALTO = (TALLA_UNIDAD.jefeHumano * GENTE_ALTO) / TALLA_UNIDAD.gente;
/** A hero as themself, in each pose (public/modelos/guerra/heroe-<id>.glb.gz, tools/guerra/heroes.mjs), as tall as the others. */
export const heroe = (id: string): Promise<EnPoses<PoseGente>> => enPoses(`heroe-${id}`, GENTE_ALTO, POSES_GENTE);
/** The same at work, in a uniform (`heroe-<id>-<uniform>`), to the scale of their own clothes: a hard hat makes nobody shorter. */
export async function heroeVestido(id: string, ropa: UniformeId): Promise<EnPoses<PoseGente>> {
  const [suya, ms] = await Promise.all([mallas(`heroe-${id}`), mallas(`heroe-${id}-${ropa}`)]);
  const quieto = suya.get("quieto")!;
  quieto.computeBoundingBox();
  const k = GENTE_ALTO / quieto.boundingBox!.max.y;
  return Object.fromEntries(POSES_GENTE.map((p) => [p, ms.get(p)!.clone().scale(k, k, k)])) as unknown as EnPoses<PoseGente>;
}
/** A final boss in its human form, in each pose (public/modelos/guerra/<modelo>-humano.glb.gz, tools/guerra/heroes.mjs jefes). */
export const jefeHumano = (modelo: string): Promise<EnPoses<PoseGente>> => enPoses(`${modelo}-humano`, JEFE_HUMANO_ALTO, POSES_GENTE);
/** The same two under water, in the wetsuit (the same files, `-agua`; tools/guerra/heroes.mjs agua). */
export const heroeAgua = (id: string): Promise<EnPoses<PoseAgua>> => enPoses(`heroe-${id}-agua`, GENTE_ALTO, POSES_AGUA);
export const jefeHumanoAgua = (modelo: string): Promise<EnPoses<PoseAgua>> => enPoses(`${modelo}-humano-agua`, JEFE_HUMANO_ALTO, POSES_AGUA);

/** A chimera in each pose (tools/blender/quimeras.py), one unit from its snout to its tail: like `animalCampo`, its length is its scale. */
export async function quimeraCampo(id: string): Promise<Readonly<Record<PoseGente, THREE.BufferGeometry>>> {
  const ms = await mallas(id);
  const quieto = ms.get("quieto")!;
  quieto.computeBoundingBox();
  // (By its length, not by its larger side: one with its wings open would come out small.)
  const { min, max } = quieto.boundingBox!;
  const k = 1 / (max.z - min.z);
  return Object.fromEntries(POSES_GENTE.map((p) => [p, ms.get(p)!.clone().translate(0, -min.y, -(min.z + max.z) / 2).scale(k, k, k)])) as unknown as Record<PoseGente, THREE.BufferGeometry>;
}

/** An abomination in each pose (tools/blender/abominaciones.py), one unit from its feet to the top of what grows on it: its height is its scale. */
export const abominacionCampo = (id: string): Promise<EnPoses<PoseGente>> => enPoses(id, 1, POSES_GENTE);

/** A titan in each pose (tools/blender/titanes.py), one unit from its feet to the top of what it wears: its height is its scale. */
export const titanCampo = (id: string): Promise<EnPoses<PoseGente>> => enPoses(id, 1, POSES_GENTE);
/** How tall one stands on the field: as anyone of its level would. */
export const TITAN_ALTO = altoDe(NIVEL_TITAN);
/** How much taller whoever frees itself is than as a person: a Wendigo, a titan. */
export const CRECE_LIBRE = LIBERADA;

type EnPoses<K extends string> = Readonly<Record<K, THREE.BufferGeometry>>;
/** `alto`: how tall they are standing (the pose «quieto», that every file has). */
async function enPoses<K extends string>(archivo: string, alto: number, poses: readonly K[]): Promise<EnPoses<K>> {
  const ms = await mallas(archivo);
  const quieto = ms.get("quieto")!;
  quieto.computeBoundingBox();
  const k = alto / quieto.boundingBox!.max.y;
  return Object.fromEntries(poses.map((p) => [p, ms.get(p)!.clone().scale(k, k, k)])) as unknown as EnPoses<K>;
}

/**
 * A chimera, an abomination or a titan as the person it is until it frees itself (criatura-humana.ts), its body one unit
 * tall: what it wears stands over that. `agua`: swimming, for the trench's.
 */
export async function criaturaHumana<K extends PoseGente | PoseAgua>(id: string, poses: readonly K[], agua = false): Promise<EnPoses<K>> {
  const ms = await mallas(`${id}-humano${agua ? "-agua" : ""}`);
  const k = 1 / PERSONA_M;
  return Object.fromEntries(poses.map((p) => [p, ms.get(p)!.clone().scale(k, k, k)])) as unknown as EnPoses<K>;
}
/** The game's figure, as it was modelled. */
const PERSONA_M = 1.78;

/** The masters who carry something of their trade; the others are told by their uniform. */
export type OficioMaestro = "guerrero" | "adepto";
export const avioDe = (rol?: Rol): OficioMaestro | undefined => (rol === "guerrero" || rol === "adepto" ? rol : undefined);
/**
 * The animal a master is drawn as: the one it was born of (domain/partida.ts `especieDeMaestro`: one its side beat on the
 * map); with none, one of its sanctuary's own, always the same for it.
 */
export function especieMaestro(u: { readonly id: number; readonly especie?: string }, santuario: string): string {
  const suyos = santuarioGuerra(santuario)!.maestros;
  return u.especie ?? suyos[u.id % suyos.length]!;
}
/** A master in their human form (their species' head and tail), in what `lleva` says; without it, as their sanctuary's scene draws them. */
export function figuraMaestro(id: string, ancho = 0.15, lleva?: Outfit): CubeFigure {
  const f = humanoMaestro(id, ancho, lleva);
  vestirAnimal(f, id);
  f.pose("stand");
  return f;
}
/** Their human body, before their animal's head goes on it. */
function humanoMaestro(id: string, ancho: number, lleva?: Outfit): CubeFigure {
  const { piel, ropa, pantalon } = maestroGuerra(id).humana;
  const f = new CubeFigure(piel, ropa, piel);
  f.dress({ hairStyle: "rapado", hair: piel, skin: piel, eyes: 0x1a120c, beard: "ninguna", build: ancho, top: ropa, pants: pantalon, shoes: 0x2a2420, jaw: 0.8 });
  // (no hat: their animal's head goes there)
  if (lleva) f.wear({ ...lleva, hat: undefined });
  return f;
}
const CUERPOS = new Map<number, { readonly alto: number; readonly brazo: number }>();
/**
 * A master's human body alone, as the figure stands before it is scaled: how tall it is and how far its arms reach from
 * its middle. Their size on the field and what their trade carries go by it, not by their animal's head: a master may
 * be born of any animal of the map (Berón 2026-12-30 11:24), and the markhor's horns or the reindeer's antlers stand
 * over the body instead of shrinking who wears them, as the shrimp's feelers do not widen its cape.
 */
export function cuerpoMaestro(oficio?: OficioMaestro): { readonly alto: number; readonly brazo: number } {
  const ancho = anchoMaestro(oficio);
  let c = CUERPOS.get(ancho);
  if (!c) {
    const f = humanoMaestro("", ancho);
    f.pose("stand");
    const b = new THREE.Box3().setFromObject(f.root);
    CUERPOS.set(ancho, (c = { alto: b.max.y, brazo: b.max.x }));
  }
  return c;
}
/** How stout each master is: the warrior, broad. */
export const anchoMaestro = (oficio?: OficioMaestro): number => (oficio === "guerrero" ? 0.75 : 0.15);
/**
 * What tells the masters apart from up there, for a figure `H` tall whose arms reach `a` from its middle: the
 * warrior's shoulder plates and round shield, the sorcerer's staff with the sphere of their
 * sanctuary on top, and a collar of its colour (no cape: it would hide their coat). All of it goes with the chest: in a hand, the arm that casts would lay the
 * staff flat.
 */
export function aviosMaestro(id: string, oficio: OficioMaestro, esfera: number, a: number, H: number): readonly THREE.BufferGeometry[] {
  const { ropa } = maestroGuerra(id).humana;
  const ACERO = 0xc3c8d2;
  const hombro = (s: number) => pieza(caja(a * 0.62, H * 0.075, H * 0.17), ACERO, [s * a * 0.74, H * 0.775, 0], [0, 0, -s * 0.22]);
  return oficio === "guerrero"
    ? [
        hombro(1),
        hombro(-1),
        pieza(tubo(H * 0.17, H * 0.17, H * 0.03, 10), ACERO, [-a * 1.02, H * 0.52, H * 0.07], [Math.PI / 2, 0, 0]),
        pieza(tubo(H * 0.07, H * 0.07, H * 0.05, 8), ropa, [-a * 1.02, H * 0.52, H * 0.085], [Math.PI / 2, 0, 0]),
      ]
    : [
        pieza(tubo(H * 0.014, H * 0.018, H * 1.02, 6), 0x6b4a2c, [a * 1.1, H * 0.51, H * 0.05]),
        pieza(bola(H * 0.085), esfera, [a * 1.1, H * 1.09, H * 0.05]),
        pieza(tubo(a * 0.6, a * 0.8, H * 0.045, 8), esfera, [0, H * 0.785, 0]),
      ];
}
/** A master on the field, in the uniform of their role; the warrior and the sorcerer, with what they carry too. */
export function maestro(id: string, rol?: Rol, esfera = 0xffffff): THREE.BufferGeometry {
  const oficio = avioDe(rol);
  const H = TALLA_UNIDAD.maestro;
  const c = cuerpoMaestro(oficio);
  // Its body, `H` tall: whatever its animal's head adds stands over that (`cuerpoMaestro`).
  const todo = bakeFigure(figuraMaestro(id, anchoMaestro(oficio), rol && uniformeDe(rol)).root)!;
  todo.computeBoundingBox();
  const g = encaja(todo, { alto: (H * (todo.boundingBox!.max.y - todo.boundingBox!.min.y)) / c.alto });
  if (!oficio) return g;
  const cuerpo = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(cuerpo.attributes)) if (k !== "position" && k !== "color") cuerpo.deleteAttribute(k);
  return une([cuerpo, ...aviosMaestro(id, oficio, esfera, (c.brazo * H) / c.alto, H)]);
}

/** How wide an insignia of this box is drawn: those taller than wide (the corals), only as wide as keeps them under their height. */
export function anchoInsignia(b: THREE.Box3): number {
  const t = b.getSize(new THREE.Vector3());
  return Math.min(TALLA_UNIDAD.insigniaAncho, (TALLA_UNIDAD.insigniaAlto * Math.max(t.x, t.z)) / t.y);
}
/**
 * A master under water, in the wetsuit, in one of its poses. What tells their trade was made for one who stands: it goes
 * on before laying them down.
 */
export function maestroAgua(id: string, pose: PoseAgua, oficio?: OficioMaestro, esfera = 0xffffff): THREE.BufferGeometry {
  const H = TALLA_UNIDAD.maestro;
  const f = figuraMaestro(id, anchoMaestro(oficio), BUCEO);
  const { alto } = cuerpoMaestro(oficio);
  const nada = pose === "nado1" || pose === "nado2";
  const s = pose === "nado2" ? 1 : -1;
  f.poseAngles(P(
    nada ? { headX: -0.35, shoulderX: s < 0 ? [-2.95, -0.1] : [-0.1, -2.95], shoulderZ: [0.15, -0.15], elbow: [-0.15, -0.15], hip: [0.3 * s, -0.3 * s], knee: [0.3, 0.3] }
      : pose === "conjura" ? { torso: 0.12, shoulderX: [-1.65, -1.35], shoulderZ: [0.1, -0.22], elbow: [-0.1, -0.5], hip: [-0.35, 0.3], knee: [0.3, 0.1] }
        : { torso: 0.1, shoulderX: [-0.6, -0.6], shoulderZ: [0.9, -0.9], elbow: [-0.5, -0.5], hip: [-0.6, 0.1], knee: [0.8, 0.5] },
  ));
  for (let i = 0; i < 40; i++) f.update(1 / 30, 14);
  f.root.updateMatrixWorld(true);
  // (baked from its hips: put back on its feet)
  const g0 = bakeFigure(f.root)!.applyMatrix4(f.root.matrixWorld).scale(H / alto, H / alto, H / alto);
  const g = g0.index ? g0.toNonIndexed() : g0;
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "color") g.deleteAttribute(k);
  const todo = une([g, ...(oficio ? aviosMaestro(id, oficio, esfera, H * 0.21, H) : [])]);
  return nada ? acuesta(todo, H * 0.5) : todo;
}
/** An insignia, in its animal's form. */
export function insignia(especie: string): THREE.BufferGeometry {
  const m = figuraDeEspecie(especie)!;
  // (With the bees' see-through wings, solid here.)
  const { root } = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
  const g = bakeFigure(root, root, true)!;
  g.computeBoundingBox();
  return encaja(g, { ancho: anchoInsignia(g.boundingBox!) });
}

/** The material everything wears: its corners' colours, both faces (leaves and wings are open shells). */
/** The glass of the buildings that have it: what is behind it, a little paler and bluer (it writes no depth: the order of its panes does not show). */
export const materialVidrio = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.2, depthWrite: false });
export const materialGuerra = (): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });

/** The picture a light shape wears, if it does (`mallas`). */
export const mapaDe = (g: THREE.BufferGeometry): THREE.Texture | undefined => g.userData.mapa as THREE.Texture | undefined;
/** The material of those who wear a picture: smooth, as the whole ones. */
export const materialConMapa = (map: THREE.Texture): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ vertexColors: true, map, side: THREE.DoubleSide });

/** An animal of the field, in a box one unit long and as tall as one of its level stands for that length: its length on the field (`Animal.campoM`) is its scale. */
export function animalCampo(especie: string): THREE.BufferGeometry {
  const m = figuraDeEspecie(especie)!;
  // (An insect's wings are see-through: here, solid, or it would have none.)
  return encaja(bakeFigure(new FiguraMorfologica(m, { escala: 1 / m.largo.valor }).root, undefined, m.plan === "insecto")!, { ancho: 1, alto: 1 / LARGO_POR_ALTO });
}
