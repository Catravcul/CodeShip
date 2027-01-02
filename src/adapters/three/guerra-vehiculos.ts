import * as THREE from "three";
import type { TipoVehiculo } from "@modules/macrocosmos/data/turismo";
import { bola, caja, aro, pieza, tubo, une } from "./guerra-modelos";

/**
 * WHAT BRINGS THE TOURISTS AND TAKES THEM ABOUT (macrocosmos/data/turismo.ts; docs/design/macrocosmos.md §3.3): the craft of
 * the terminal, the bus of the Residencias, the hospital's ambulance and the fire engine of the water building. Made here, provisional: there is no plate of them
 * yet. In the scale of the field, where people stand 5.6 m tall. All face +z, the vehicles with their feet on y = 0.
 * `tela` is white: its side's colour is laid on it.
 */
export interface FormaVehiculo { readonly cuerpo: THREE.BufferGeometry; readonly tela: THREE.BufferGeometry }
/** What a vehicle goes on, by the land it is in: wheels; tracks, on the snow; a cushion of air, over the clouds; under the sea, its floats and a screw; and in the open world, where his documents have them all fly, drive and swim, wheels, floats and four rings that lift it. */
export const MARCHAS = ["ruedas", "orugas", "colchon", "submarino", "todo"] as const;
export type Marcha = (typeof MARCHAS)[number];

const VIDRIO = 0x24485c;
const BLANCO = 0xf6f8f6;
const LUZ = 0xfff2b0;
/** How high the body is over the ground. */
const BAJOS = 1;

/** What carries a body so wide and so long. */
function marcha(m: Marcha, w: number, l: number): THREE.BufferGeometry[] {
  const lados = [1, -1] as const;
  switch (m) {
    case "ruedas":
      return lados.flatMap((s) => [0.32, -0.32].flatMap((k) => [pieza(tubo(0.95, 0.95, 0.7, 12), 0x23262a, [s * (w / 2 - 0.2), 0.95, k * l], [0, 0, Math.PI / 2]), pieza(tubo(0.42, 0.42, 0.76, 8), 0xc9ced2, [s * (w / 2 - 0.2), 0.95, k * l], [0, 0, Math.PI / 2])]));
    case "orugas":
      return lados.flatMap((s) => [
        pieza(caja(1, 1.3, l * 0.72), 0x2b2f34, [s * (w / 2 - 0.3), 0.85, 0]),
        ...[1, -1].map((k) => pieza(tubo(0.65, 0.65, 1, 10), 0x2b2f34, [s * (w / 2 - 0.3), 0.85, k * l * 0.36], [0, 0, Math.PI / 2])),
        ...[-0.24, 0, 0.24].map((k) => pieza(tubo(0.4, 0.4, 1.08, 8), 0x9aa4ac, [s * (w / 2 - 0.3), 0.75, k * l], [0, 0, Math.PI / 2])),
      ]);
    case "colchon":
      return [pieza(tubo(1, 0.86, 0.7, 16), 0xdfe9f4, [0, 0.95, 0], [0, 0, 0], [w * 0.55, 1, l * 0.54]), pieza(tubo(0.8, 0.5, 0.35, 16), 0x8fe0ff, [0, 0.45, 0], [0, 0, 0], [w * 0.55, 1, l * 0.54])];
    case "todo":
      return [
        ...marcha("ruedas", w, l),
        ...lados.map((s) => pieza(tubo(0.5, 0.5, l * 0.4, 8), 0xe9e2d0, [s * (w / 2 + 0.1), 1.1, 0], [Math.PI / 2, 0, 0])),
        ...lados.flatMap((s) => [1, -1].flatMap((k) => [pieza(aro(0.95, 0.2), 0xa27546, [s * (w / 2 - 0.1), 5.5, k * l * 0.36], [Math.PI / 2, 0, 0]), pieza(tubo(0.85, 0.85, 0.08, 10), 0xbfe6f5, [s * (w / 2 - 0.1), 5.5, k * l * 0.36]), pieza(caja(0.25, 1.2, 0.25), 0xa27546, [s * (w / 2 - 0.7), 4.9, k * l * 0.36])])),
      ];
    case "submarino":
      return [
        ...lados.flatMap((s) => [pieza(tubo(0.65, 0.65, l * 0.7, 10), 0xf0a878, [s * (w / 2 - 0.45), 0.8, 0], [Math.PI / 2, 0, 0]), ...[1, -1].map((k) => pieza(bola(0.65), 0xf0a878, [s * (w / 2 - 0.45), 0.8, k * l * 0.35]))]),
        pieza(aro(1.1, 0.2), 0xd9a441, [0, 2.6, -l / 2 - 0.5]),
        pieza(caja(0.3, 1.9, 0.2), 0xd9a441, [0, 2.6, -l / 2 - 0.5], [0, 0, 0.7]),
        pieza(caja(0.3, 1.9, 0.2), 0xd9a441, [0, 2.6, -l / 2 - 0.5], [0, 0, -0.7]),
      ];
  }
}
/** The tourists' bus: its long windows, its roof of leaf with the sun's panels and its band in its side's colour. */
function bus(m: Marcha): FormaVehiculo {
  const [w, l] = [4.4, 11.6];
  return {
    cuerpo: une([
      ...marcha(m, w, l),
      pieza(caja(w, 1.5, l), BLANCO, [0, BAJOS + 0.85, 0]),
      pieza(caja(w - 0.1, 1.7, l - 0.2), VIDRIO, [0, BAJOS + 2.45, 0]),
      ...[-0.3, -0.1, 0.1, 0.3].flatMap((k) => [1, -1].map((s) => pieza(caja(0.12, 1.7, 0.35), BLANCO, [(s * w) / 2, BAJOS + 2.45, k * l]))),
      pieza(caja(w, 0.45, l), BLANCO, [0, BAJOS + 3.5, 0]),
      ...[-0.27, 0, 0.27].map((k) => pieza(caja(w * 0.34, 0.14, l * 0.2), 0x1f3f7a, [0, BAJOS + 3.98, k * l])),
      ...[1, -1].map((s) => pieza(caja(0.8, 0.5, 0.2), LUZ, [s * 1.5, BAJOS + 0.7, l / 2 + 0.05])),
    ]),
    tela: une([pieza(caja(w + 0.12, 0.55, l + 0.12), 0xffffff, [0, BAJOS + 1.35, 0]), ...[1, -1].map((s) => pieza(caja(w * 0.2, 0.2, l * 0.94), 0xffffff, [s * w * 0.34, BAJOS + 3.8, 0]))]),
  };
}
/** The hospital's: white, its green cross as the hospital's, and its blue light. */
function ambulancia(m: Marcha): FormaVehiculo {
  const [w, l] = [4, 8.4];
  const CRUZ = 0x1fae72;
  return {
    cuerpo: une([
      ...marcha(m, w, l),
      pieza(caja(w, 3.5, l * 0.64), BLANCO, [0, BAJOS + 1.85, -l * 0.18]),
      pieza(caja(w, 1.5, l * 0.36), BLANCO, [0, BAJOS + 0.85, l * 0.32]),
      pieza(caja(w - 0.3, 1.5, l * 0.24), VIDRIO, [0, BAJOS + 2.25, l * 0.24], [0.12, 0, 0]),
      pieza(caja(2.6, 0.16, 0.85), CRUZ, [0, BAJOS + 3.68, -l * 0.18]),
      pieza(caja(0.85, 0.16, 2.6), CRUZ, [0, BAJOS + 3.68, -l * 0.18]),
      ...[1, -1].flatMap((s) => [pieza(caja(0.14, 0.6, 1.8), CRUZ, [(s * w) / 2, BAJOS + 2.5, -l * 0.18]), pieza(caja(0.14, 1.8, 0.6), CRUZ, [(s * w) / 2, BAJOS + 2.5, -l * 0.18]), pieza(caja(0.7, 0.45, 0.2), LUZ, [s * 1.4, BAJOS + 0.7, l / 2 + 0.05])]),
      pieza(caja(w * 0.7, 0.45, 0.6), 0x3f8cff, [0, BAJOS + 3.8, l * 0.1]),
    ]),
    tela: une([pieza(caja(w + 0.12, 0.5, l + 0.1), 0xffffff, [0, BAJOS + 1.1, 0])]),
  };
}
/** The water building's fire engine: red, its tank, its ladder and the cannon over its cab. */
function bomberos(m: Marcha): FormaVehiculo {
  const [w, l] = [4.2, 10];
  const ROJO = 0xc8281e;
  const METAL = 0xc9ced2;
  return {
    cuerpo: une([
      ...marcha(m, w, l),
      pieza(caja(w, 1.4, l), ROJO, [0, BAJOS + 0.8, 0]),
      pieza(caja(w, 2.1, l * 0.3), ROJO, [0, BAJOS + 2.5, l * 0.33]),
      pieza(caja(w + 0.06, 1, l * 0.22), VIDRIO, [0, BAJOS + 2.7, l * 0.37]),
      pieza(tubo(1.45, 1.45, l * 0.58, 10), 0x3f9cc4, [0, BAJOS + 2.3, -l * 0.17], [Math.PI / 2, 0, 0]),
      ...[1, -1].map((s) => pieza(caja(0.16, 0.16, l * 0.72), METAL, [s * 0.65, BAJOS + 3.95, -l * 0.1])),
      ...[-0.4, -0.25, -0.1, 0.05, 0.2].map((k) => pieza(caja(1.3, 0.12, 0.16), METAL, [0, BAJOS + 3.95, k * l])),
      pieza(tubo(0.22, 0.3, 1.9, 7), METAL, [0, BAJOS + 4, l * 0.42], [1.1, 0, 0]),
      pieza(caja(w * 0.7, 0.4, 0.6), 0x3f8cff, [0, BAJOS + 3.7, l * 0.28]),
      ...[1, -1].map((s) => pieza(caja(0.7, 0.45, 0.2), LUZ, [s * 1.5, BAJOS + 0.7, l / 2 + 0.05])),
    ]),
    tela: une([pieza(caja(w + 0.12, 0.45, l + 0.12), 0xffffff, [0, BAJOS + 1.1, 0])]),
  };
}
const FORMAS: Readonly<Record<TipoVehiculo, (m: Marcha) => FormaVehiculo>> = { bus, ambulancia, bomberos };
export const vehiculo = (t: TipoVehiculo, m: Marcha): FormaVehiculo => FORMAS[t](m);

/** The craft that brings them, its skids on y = 0: it comes down straight, held by four rings; under the sea, by its fins and two screws. */
export function nave(agua: boolean): FormaVehiculo {
  const esquinas = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
  return {
    cuerpo: une([
      pieza(bola(1, 2), BLANCO, [0, 2.9, 0], [0, 0, 0], [2.1, 1.7, 5.4]),
      pieza(bola(1, 2), VIDRIO, [0, 3.35, 2.6], [0, 0, 0], [1.6, 1.25, 2.4]),
      pieza(caja(0.3, 2.2, 1.7), BLANCO, [0, 4.5, -4.5], [-0.35, 0, 0]),
      ...[1, -1].map((s) => pieza(caja(0.3, 0.3, 5.4), 0x8f9bb0, [s * 1.6, 0.2, 0])),
      ...[1, -1].flatMap((s) => [1.5, -1.5].map((z) => pieza(tubo(0.14, 0.14, 1.7, 5), 0x8f9bb0, [s * 1.5, 0.95, z]))),
      ...(agua
        ? [...[1, -1].flatMap((s) => [pieza(caja(3.2, 0.25, 1.9), 0xf0a878, [s * 3, 2.8, 0.4], [0, s * 0.35, 0]), pieza(aro(0.95, 0.24), 0xd9a441, [s * 2.3, 2.8, -3.9]), pieza(caja(0.25, 1.6, 0.2), 0xd9a441, [s * 2.3, 2.8, -3.9], [0, 0, 0.7])])]
        : esquinas.flatMap(([x, z]) => [
            pieza(caja(2.6, 0.3, 0.55), 0xd9a441, [x * 2.5, 3.5, z * 2.3]),
            pieza(aro(1.75, 0.28), 0xd9a441, [x * 4, 3.6, z * 2.5], [Math.PI / 2, 0, 0]),
            pieza(tubo(1.55, 1.55, 0.1, 14), 0xbfe6f5, [x * 4, 3.6, z * 2.5]),
          ])),
    ]),
    tela: une([pieza(bola(1, 2), 0xffffff, [0, 2.55, -0.3], [0, 0, 0], [2.2, 0.75, 5.2]), pieza(caja(0.4, 0.8, 1.5), 0xffffff, [0, 5.3, -4.85], [-0.35, 0, 0])]),
  };
}
