import * as THREE from "three";
import { PISTA, PLANTA, SALA, SITIOS_VEHICULO } from "@modules/transporte/data/terminal";
import { ANDEN, type Base } from "@modules/transporte/data/santuarios";
import { aro, bola, caja, pieza, tubo, une } from "./guerra-modelos";

/**
 * LA TERMINAL DE VUELO PROVISIONAL (docs/design/turismo-abierto.md), la de earth medio y la de los demás mundos abiertos: los
 * documentos de Berón dejan su forma abierta y no hay lámina. La sala de llegadas bajo una bóveda de costillas, la pista
 * delante, la torre de control y los sitios de los tres vehículos (transporte/data/terminal.ts), con los tonos de sus
 * vecinos. Mira a +z. Se anda por dentro.
 */
export interface TonosTerminal {
  readonly claro: number;
  readonly madera: number;
  readonly vidrio: number;
  readonly piedra: number;
}
/** Earth medio's: the wood, the glass and the white petals of its neighbours. */
const TIERRA: TonosTerminal = { claro: 0xf1ece0, madera: 0xa27546, vidrio: 0x8fc4cf, piedra: 0xd8cbb0 };
const [ASFALTO, ORO, LUZ] = [0x3d4650, 0xffd257, 0x9ffbf0];
const TORRE = { x: 58, z: -24, alto: 40 } as const;

/** The vault, glass between white ribs, open in front between x = −9 and 9 (from its middle). */
function sala({ claro: BLANCO, madera: MADERA, vidrio: VIDRIO, piedra: PIEDRA }: TonosTerminal): THREE.BufferGeometry[] {
  const { x, z, largo, rz, alto } = SALA;
  const n = 12;
  const en = (a: number): readonly [number, number] => [z + Math.cos(a) * rz, Math.sin(a) * alto];
  const out: THREE.BufferGeometry[] = [pieza(caja(largo * 2 + 3, 0.5, rz * 2 + 4), PIEDRA, [x, 0.05, z])];
  for (let i = 0; i < n; i++) {
    const [a, b] = [en((i / n) * Math.PI), en(((i + 1) / n) * Math.PI)];
    const medio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const giro = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    // The lowest panes before the door are left out; every third is of white petal.
    const tramos = i < 4 ? ([[-largo, -9], [9, largo]] as const) : ([[-largo, largo]] as const);
    for (const [p, q] of tramos) out.push(pieza(caja(q - p, 0.2, l + 0.1), i % 3 === 2 ? BLANCO : VIDRIO, [x + (p + q) / 2, medio[1], medio[0]], [giro, 0, 0]));
    for (let k = -4; k <= 4; k++) if (i >= 4 || Math.abs(k) > 0) out.push(pieza(caja(0.9, 0.6, l + 0.3), k % 2 ? MADERA : BLANCO, [x + k * 9, medio[1] + 0.05, medio[0]], [giro, 0, 0]));
  }
  // Its two ends, and the petals that open over them and over the door.
  for (const s of [1, -1]) {
    out.push(pieza(new THREE.CircleGeometry(1, 20, 0, Math.PI), VIDRIO, [x + s * largo, 0, z], [0, (s * Math.PI) / 2, 0], [rz, alto, 1]), pieza(new THREE.CircleGeometry(1, 20, 0, Math.PI), VIDRIO, [x + s * (largo - 0.05), 0, z], [0, (-s * Math.PI) / 2, 0], [rz, alto, 1]));
    for (const k of [-1, 0, 1]) out.push(pieza(bola(1, 2), BLANCO, [x + s * (largo + 1.5), 9 - Math.abs(k) * 3, z + k * 9], [0, 0, s * -0.5], [0.7, 9, 4]));
  }
  for (const k of [-1, 0, 1]) out.push(pieza(bola(1, 2), 0xffffff, [x + k * 8, 12.6 - Math.abs(k), z + rz + 1.6], [0.7, 0, k * -0.35], [4.6, 0.5, 7]));
  // Inside: the desks where they are looked over, and the benches of those who wait.
  for (const k of [-24, -16, 16, 24]) out.push(pieza(caja(4.5, 1.1, 1.2), MADERA, [x + k, 0.85, z - 6]), pieza(caja(4.7, 0.12, 1.5), BLANCO, [x + k, 1.45, z - 6]), pieza(caja(5, 0.5, 1), MADERA, [x + k, 0.55, z + 3]), pieza(caja(5, 0.7, 0.16), MADERA, [x + k, 1.1, z + 3.5]));
  return out;
}
/** The pad: dark, its ring, its H and its lights. */
function pista({ claro: BLANCO }: TonosTerminal): THREE.BufferGeometry[] {
  const { x, y, z, r } = PISTA;
  const q = y + 0.02;
  return [
    pieza(tubo(r, r + 0.8, 1, 40), ASFALTO, [x, y - 0.5, z]),
    pieza(new THREE.RingGeometry(r * 0.78, r * 0.83, 40), ORO, [x, q, z], [-Math.PI / 2, 0, 0]),
    ...[-3.2, 3.2].map((k) => pieza(new THREE.PlaneGeometry(1.5, 10), BLANCO, [x + k, q, z], [-Math.PI / 2, 0, 0])),
    pieza(new THREE.PlaneGeometry(5, 1.5), BLANCO, [x, q, z], [-Math.PI / 2, 0, 0]),
    ...Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2).map((a) => pieza(bola(0.28), LUZ, [x + Math.cos(a) * (r - 0.7), y + 0.1, z + Math.sin(a) * (r - 0.7)])),
    // Its windsock.
    pieza(tubo(0.12, 0.16, 7, 6), BLANCO, [x - r - 2, 3.5, z - 8]),
    pieza(tubo(0.28, 0.7, 3.6, 8), 0xe2763a, [x - r - 0.2, 6.8, z - 8], [0, 0, Math.PI / 2 - 0.15]),
  ];
}
/** Where the bus, the ambulance and the fire engine stand, each with its colour. */
function sitios(): THREE.BufferGeometry[] {
  return ([["bus", 0x2f6a46], ["ambulancia", 0x1fae72], ["bomberos", 0xc8281e]] as const).flatMap(([id, color]) => {
    const { x, z } = SITIOS_VEHICULO[id];
    return [pieza(caja(7.5, 0.2, 12.5), ASFALTO, [x, -0.06, z]), ...[1, -1].map((s) => pieza(new THREE.PlaneGeometry(0.4, 12.5), color, [x + s * 3.5, 0.07, z], [-Math.PI / 2, 0, 0])), pieza(new THREE.PlaneGeometry(7.4, 0.5), color, [x, 0.07, z - 6], [-Math.PI / 2, 0, 0])];
  });
}
/** The control tower: a trunk that opens, its ring of glass and its petals. */
function torre({ claro: BLANCO, madera: MADERA, vidrio: VIDRIO }: TonosTerminal): THREE.BufferGeometry[] {
  const { x, z, alto } = TORRE;
  return [
    pieza(tubo(2.6, 5, alto, 12), MADERA, [x, alto / 2 - 0.5, z]),
    ...Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2).map((a) => pieza(tubo(0.35, 1.3, 11, 6), MADERA, [x + Math.cos(a) * 5, 4.2, z + Math.sin(a) * 5], [-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45])),
    pieza(tubo(7, 3, 4, 16), BLANCO, [x, alto + 1, z]),
    pieza(tubo(7.6, 6.6, 4, 16), VIDRIO, [x, alto + 5, z]),
    pieza(tubo(5, 8.4, 1.6, 16), BLANCO, [x, alto + 7.8, z]),
    ...Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2).map((a) => pieza(bola(1, 1), BLANCO, [x + Math.cos(a) * 7.2, alto + 0.6, z + Math.sin(a) * 7.2], [0, -a, 0.6], [0.5, 4.2, 2.2])),
    pieza(aro(3, 0.18), ORO, [x, alto + 9.4, z], [Math.PI / 2, 0, 0]),
    pieza(tubo(0.1, 0.2, 7, 5), BLANCO, [x, alto + 12, z]),
    pieza(bola(0.5), 0xff5a4a, [x, alto + 15.6, z]),
  ];
}
const edificio = (t: TonosTerminal): THREE.BufferGeometry[] => [...sala(t), ...pista(t), ...sitios(), ...torre(t)];
export const terminalTierra = (t: TonosTerminal = TIERRA): THREE.BufferGeometry => une(edificio(t));

/** What holds the terminal up where it has no island of its own, its top on y = 0: an apron that slopes to the ground, a pontoon, a cloud or a rock that floats. */
function base(b: Base, { piedra, claro }: TonosTerminal): THREE.BufferGeometry[] {
  const { x, z, r } = PLANTA;
  // (Just under the pad, the places and the hall, that have their own floor.)
  const Y = -0.02;
  if (b === "tierra") return [pieza(tubo(r, r + 14, 4, 40), piedra, [x, Y - 2, z])];
  if (b === "agua")
    return [
      pieza(tubo(r, r + 2, 1.5, 40), piedra, [x, Y - 0.75, z]),
      pieza(aro(r, 0.5), claro, [x, Y - 0.35, z], [Math.PI / 2, 0, 0]),
      ...Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2).map((a) => pieza(tubo(4, 4, 3.5, 10), claro, [x + Math.cos(a) * (r - 5), Y - 3, z + Math.sin(a) * (r - 5)])),
    ];
  const losa = pieza(tubo(r, r, 1.6, 40), piedra, [x, Y - 0.8, z]);
  const n = 11;
  const vuelta = Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2);
  if (b === "nube")
    return [
      losa,
      pieza(bola(1, 2), 0xffffff, [x, -15, z], [0, 0, 0], [r * 0.95, 14, r * 0.95]),
      ...vuelta.map((a, i) => pieza(bola(1, 2), i % 2 ? 0xffffff : 0xeef3fb, [x + Math.cos(a) * r * 0.82, -13 - (i % 3) * 4, z + Math.sin(a) * r * 0.82], [0, a, 0], [20 + (i % 3) * 5, 11, 18 + (i % 4) * 3])),
    ];
  return [
    losa,
    pieza(tubo(r, r * 0.72, 12, 15), 0x9a7350, [x, -7.5, z]),
    pieza(tubo(r * 0.72, r * 0.3, 20, 11), 0x84706a, [x, -23.5, z], [0, 0.3, 0]),
    pieza(tubo(r * 0.3, 2, 22, 7), 0x84706a, [x, -44.5, z], [0, 0.7, 0]),
  ];
}
/** The terminal with its own ground, `k` times its plan: in its own metres, its floor on y = 0. */
export const terminalEn = (k: number, b: Base, t: TonosTerminal = TIERRA): THREE.BufferGeometry => une([...edificio(t), ...base(b, t)]).scale(k, k, k);

let suelto: THREE.BufferGeometry | undefined;
/** A stop of the lines: a low deck with its ring, its sign and its lights, over whatever is under it. */
export function anden(p: { readonly x: number; readonly y: number; readonly z: number }, mat: THREE.Material): THREE.Mesh {
  const { r } = ANDEN;
  suelto ??= une([
    pieza(tubo(r, r + 2.5, 1.2, 28), 0xcfc4ad, [0, -0.6, 0]),
    pieza(new THREE.RingGeometry(r * 0.9, r * 0.96, 28), 0x2f6a46, [0, 0.02, 0], [-Math.PI / 2, 0, 0]),
    ...Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2 + 0.5).map((a) => pieza(bola(0.16), LUZ, [Math.cos(a) * (r - 0.4), 0.1, Math.sin(a) * (r - 0.4)])),
    pieza(tubo(0.08, 0.1, 3.4, 6), 0xf1ece0, [r - 0.8, 1.7, 0]),
    pieza(caja(1.3, 0.9, 0.1), 0x2f6a46, [r - 0.8, 3.3, 0]),
    pieza(caja(0.9, 0.4, 0.13), 0xf1ece0, [r - 0.8, 3.35, 0]),
  ]);
  const m = new THREE.Mesh(suelto, mat);
  m.name = "parada";
  m.position.set(p.x, p.y, p.z);
  return m;
}
