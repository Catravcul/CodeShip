/**
 * Someone's build, height by height: tools/blender/figura.py measures it on their bare body, the same way for the
 * mannequins the uniforms are made on and for everyone the game has a model of (public/modelos/uniformes/figuras.json).
 * Each row is a height of the base body; a garment made on one build is taken to another row by row, so that a uniform
 * keeps to the body of whoever wears it, with no rule of their own.
 */
export interface Figura {
  /** The base body's height at which the legs part: the legs count below it, the trunk above. */
  readonly entrepierna: number;
  /** The rows' heights on the base body, evenly spaced, and where each one is on this build (metres). */
  readonly y: readonly number[];
  readonly y1: readonly number[];
  /** The trunk: its half width, and its depth in front of and behind the axis. */
  readonly w: readonly number[];
  readonly f: readonly number[];
  readonly b: readonly number[];
  /** One leg: its middle, its half width, and its depth in front of and behind the axis. */
  readonly px: readonly number[];
  readonly pw: readonly number[];
  readonly pf: readonly number[];
  readonly pb: readonly number[];
  /** One arm, hanging: between which heights it was measured, its middle and its half size, across (x) and in depth (z). */
  readonly brazo: readonly [number, number];
  readonly ax: readonly number[];
  readonly aw: readonly number[];
  readonly az: readonly number[];
  readonly ad: readonly number[];
}

/** figuras.json: the mannequin of each base body, and each person by their model's id. */
export interface Figuras {
  readonly maniquies: Readonly<Record<string, Figura>>;
  readonly personas: Readonly<Record<string, Figura>>;
}

/** How much a garment may give at one place: beyond it, a thin measure (an ankle's back, a neck) would tear it. */
const CEDE_MIN = 0.5;
const CEDE_MAX = 1.6;
/** Around the crotch the legs' rule gives way to the trunk's over this height (metres). */
const PASO = 0.06;

const entre = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), b);

/** What a row's measure is at the height `y` (between two rows, in proportion). */
function fila(de: Figura, y: number): (v: readonly number[]) => number {
  const y0 = de.y[0]!;
  const n = de.y.length;
  const t = entre((y - y0) / (de.y[1]! - y0), 0, n - 1);
  const i = Math.min(Math.floor(t), n - 2);
  const u = t - i;
  return (v) => v[i]! + (v[i + 1]! - v[i]!) * u;
}

/**
 * Where a point of a garment made on the build `de` goes on the build `a` (model space at rest: x to their left, y up,
 * z forwards). Widths and depths keep their share of the body's at that height; heights move with the body's.
 */
export function aFigura(de: Figura, a: Figura, x: number, y: number, z: number): [number, number, number] {
  const en = fila(de, y);
  const cede = (k: "w" | "f" | "b" | "pw" | "pf" | "pb"): number => entre(en(a[k]) / en(de[k]), CEDE_MIN, CEDE_MAX);
  const lado = Math.sign(x) || 1;
  // the trunk's rule and one leg's: each about its own middle
  const xTronco = x * cede("w");
  const zTronco = z * cede(z > 0 ? "f" : "b");
  const xPierna = lado * en(a.px) + (x - lado * en(de.px)) * cede("pw");
  const zPierna = z * cede(z > 0 ? "pf" : "pb");
  const k = entre((y - (de.entrepierna - PASO / 2)) / PASO, 0, 1);
  return [xPierna + (xTronco - xPierna) * k, y + en(a.y1) - en(de.y1), zPierna + (zTronco - zPierna) * k];
}

/**
 * Where a point of a sleeve or a glove made on the build `de` goes on the build `a`: [x, z]. The arm keeps its height;
 * across and in depth it keeps its share of the arm's size about the arm's own middle, which goes where theirs hangs.
 */
export function aBrazo(de: Figura, a: Figura, x: number, y: number, z: number): [number, number] {
  // (only where both arms were measured: beyond, the nearest measured height's rule holds)
  const en = fila(de, entre(y, Math.max(de.brazo[0], a.brazo[0]), Math.min(de.brazo[1], a.brazo[1])));
  const lado = Math.sign(x) || 1;
  const kx = entre(en(a.aw) / en(de.aw), CEDE_MIN, CEDE_MAX);
  const kz = entre(en(a.ad) / en(de.ad), CEDE_MIN, CEDE_MAX);
  return [lado * en(a.ax) + (x - lado * en(de.ax)) * kx, en(a.az) + (z - en(de.az)) * kz];
}
