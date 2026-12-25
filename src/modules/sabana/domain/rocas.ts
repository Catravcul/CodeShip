import { CANAL, alturaEn, pendienteEn, type Horneado } from "./horneado";
import { KOPJES } from "./relieve";

/**
 * LAS ROCAS SUELTAS DE LA SABANA NUEVA: los bloques de granito de los kopjes (grandes y redondeados arriba, menores por
 * las laderas y sueltos al pie; Wikipedia: Kopje / Inselberg: los del Serengeti son de granito meteorizado) y el pedregal
 * caído al pie de los cantiles de las mesetas y de la cordillera. Puro y siempre igual: de aquí salen lo que se dibuja
 * (adapters/three/sabana-detalle.ts) y lo que se pisa: un bloque bajo se sube de un paso, uno alto es una pared, y desde
 * el aire se posa encima.
 */
export interface Bloque {
  readonly x: number;
  readonly z: number;
  /** Its size, m (its half-width, more or less). */
  readonly s: number;
  /** Its three stretches (east, up, south) before it is turned. */
  readonly ex: number;
  readonly ey: number;
  readonly ez: number;
  /** Tilt, turn, tilt, radians. */
  readonly rx: number;
  readonly ry: number;
  readonly rz: number;
  /** How much of its size its centre stands over the ground (it is half buried). */
  readonly sobre: number;
  /** Which of the shapes (0 … 2). */
  readonly forma: number;
  /** Lighter or darker, about 1. */
  readonly tono: number;
  readonly de: "kopje" | "pedregal";
}

/** A cheap hash, 0 … 1. */
const h01 = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The kopjes' granite: two in three on the hill, the bigger the higher; the rest loose round its foot. */
export function bloquesKopjes(): Bloque[] {
  const out: Bloque[] = [];
  KOPJES.forEach((k, ki) => {
    const n = Math.round(34 + k.r * 0.7);
    for (let i = 0; i < n; i++) {
      const u = h01(i, ki * 7 + 1);
      const v = h01(i * 3 + 2, ki * 5 + 3);
      const suelta = i % 3 === 2;
      const d = suelta ? k.r * (0.85 + 0.6 * u) : k.r * 0.8 * Math.sqrt(u);
      const a = v * Math.PI * 2;
      const alto = 1 - Math.min(1, d / k.r);
      const s = suelta ? 0.5 + 1.6 * h01(i, ki + 40) : 1.6 + (2.2 + 5.5 * alto) * h01(i + 9, ki + 20);
      out.push({
        x: k.x + Math.cos(a) * d,
        z: k.z + Math.sin(a) * d,
        s,
        ex: 0.85 + 0.5 * h01(i, ki + 70),
        ey: 0.7 + 0.45 * h01(i, ki + 71),
        ez: 0.85 + 0.5 * h01(i, ki + 72),
        rx: (h01(i, ki + 60) - 0.5) * 0.7,
        ry: h01(i, ki + 61) * Math.PI * 2,
        rz: (h01(i, ki + 62) - 0.5) * 0.7,
        sobre: suelta ? 0.15 : 0.22,
        forma: (i + ki) % 3,
        tono: 0.85 + 0.25 * h01(i, ki + 80),
        de: "kopje",
      });
    }
  });
  return out;
}

/** One in this many of the cliffs' points drops its stones (a texel of the masks is 7,8 m). */
const UNO_DE = 9;

/**
 * The scree: from points of the cliffs (the baked rock), down the slope to where it eases: there its fallen stones lie,
 * a few together, mostly small, now and then a block as big as a hut. `libre`: where a stone may lie (not in the water,
 * not in a building's clearing).
 */
export function pedregal(h: Horneado, libre: (x: number, z: number) => boolean): Bloque[] {
  const out: Bloque[] = [];
  const n = h.nMasc;
  const paso = (2 * h.medio) / (n - 1);
  for (let j = 2; j < n - 2; j++)
    for (let i = 2; i < n - 2; i++) {
      if (h.masc[(j * n + i) * 4 + CANAL.roca]! < 128 || h01(i, j) * UNO_DE > 1) continue;
      let x = -h.medio + (i + h01(i, j + 7) - 0.5) * paso;
      let z = -h.medio + (j + h01(i + 7, j) - 0.5) * paso;
      // Only from a real wall (the baked rock is also the bare tops and the kopjes).
      if (pendienteEn(h, x, z, 4) < 0.7) continue;
      // Down the slope, 5 m at a time, to its foot.
      let pie = false;
      for (let k = 0; k < 16 && !pie; k++) {
        const gx = alturaEn(h, x + 3, z) - alturaEn(h, x - 3, z);
        const gz = alturaEn(h, x, z + 3) - alturaEn(h, x, z - 3);
        const g = Math.hypot(gx, gz);
        if (g < 1e-4) break;
        x -= (gx / g) * 5;
        z -= (gz / g) * 5;
        pie = pendienteEn(h, x, z, 3) < 0.4;
      }
      if (!pie) continue;
      const cuantas = 1 + Math.floor(h01(i + 3, j + 5) * 3);
      for (let q = 0; q < cuantas; q++) {
        const a = h01(i + q, j + 11) * Math.PI * 2;
        const d = h01(i + 13, j + q) * 7;
        const px = x + Math.cos(a) * d;
        const pz = z + Math.sin(a) * d;
        // Not past the map's edge either (out there the relief is only a far backdrop).
        if (Math.max(Math.abs(px), Math.abs(pz)) > h.medio - 40 || !libre(px, pz) || pendienteEn(h, px, pz, 3) > 0.55) continue;
        const u = h01(i * 3 + q, j * 5 + 1);
        out.push({
          x: px,
          z: pz,
          s: 0.3 + 2.3 * u * u * u,
          ex: 0.85 + 0.5 * h01(i + q, j + 70),
          ey: 0.6 + 0.45 * h01(i + q, j + 71),
          ez: 0.85 + 0.5 * h01(i + q, j + 72),
          rx: (h01(i + q, j + 60) - 0.5) * 0.9,
          ry: h01(i + q, j + 61) * Math.PI * 2,
          rz: (h01(i + q, j + 62) - 0.5) * 0.9,
          sobre: 0.2,
          forma: (i + j + q) % 3,
          tono: 0.8 + 0.3 * h01(i + q, j + 80),
          de: "pedregal",
        });
      }
    }
  return out;
}

/** What of a block stands in the way: an upright ellipsoid a little inside its drawn shape (which is not smooth). */
export const radioBloque = (b: Bloque): number => 0.9 * b.s * ((b.ex + b.ez) / 2);
export const medioAltoBloque = (b: Bloque): number => 0.75 * b.s * b.ey;

/** The rocks laid on the ground: each one's centre height, and which lie over each cell of the map. */
export interface Rocas {
  readonly lista: readonly Bloque[];
  /** Each block's centre, m. */
  readonly y: Float32Array;
  readonly celdas: ReadonlyMap<number, readonly number[]>;
}

const CELDA = 8;
const clave = (cx: number, cz: number): number => (cx + 4096) * 8192 + (cz + 4096);

export function ponerRocas(lista: readonly Bloque[], suelo: (x: number, z: number) => number): Rocas {
  const y = new Float32Array(lista.length);
  const celdas = new Map<number, number[]>();
  lista.forEach((b, i) => {
    y[i] = suelo(b.x, b.z) + b.s * b.sobre;
    const r = radioBloque(b);
    for (let cz = Math.floor((b.z - r) / CELDA); cz <= Math.floor((b.z + r) / CELDA); cz++)
      for (let cx = Math.floor((b.x - r) / CELDA); cx <= Math.floor((b.x + r) / CELDA); cx++) {
        const k = clave(cx, cz);
        const l = celdas.get(k);
        if (l) l.push(i);
        else celdas.set(k, [i]);
      }
  });
  return { lista, y, celdas };
}

/** The top of the rock over a point, m (the highest, if they pile); undefined: bare ground there. */
export function altoRoca(r: Rocas, x: number, z: number): number | undefined {
  const l = r.celdas.get(clave(Math.floor(x / CELDA), Math.floor(z / CELDA)));
  if (!l) return undefined;
  let top: number | undefined;
  for (const i of l) {
    const b = r.lista[i]!;
    const a = radioBloque(b);
    const q = ((x - b.x) * (x - b.x) + (z - b.z) * (z - b.z)) / (a * a);
    if (q >= 1) continue;
    const t = r.y[i]! + medioAltoBloque(b) * Math.sqrt(1 - q);
    if (top === undefined || t > top) top = t;
  }
  return top;
}
