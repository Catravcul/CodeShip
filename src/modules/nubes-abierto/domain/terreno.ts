import { ruido, suave } from "@modules/oasis/domain/caverna";
import { LAGUNA, RIOS, TERRITORIO, type HabitatId, type Rio } from "../data/nubes-abierto";

/**
 * LA FORMA DEL TERRITORIO (docs/design/nubes-abierto.md), pura: cuánto sube el suelo en cada punto, dónde hay agua, hasta
 * dónde baja la roca y qué hábitat es. De la misma malla (`Malla`) salen el dibujo y lo que se pisa.
 */
const TAU = Math.PI * 2;

/** How far out a point is: 0 at the middle, 1 on the edge, whose line is lobed as in the plate. */
export function radioBorde(a: number): number {
  const c = Math.cos(a) / TERRITORIO.rx;
  const s = Math.sin(a) / TERRITORIO.rz;
  return (1 / Math.hypot(c, s)) * (1 + 0.035 * Math.sin(5 * a + 0.6) + 0.022 * Math.sin(11 * a + 2) + 0.012 * Math.sin(23 * a));
}
export const hacia = (x: number, z: number): number => Math.hypot(x, z) / radioBorde(Math.atan2(z, x));
export const dentro = (x: number, z: number): boolean => hacia(x, z) < 1;

/** The lagoon: under 1 in it, 1 on its shore. */
export function orilla(x: number, z: number): number {
  let e = Infinity;
  for (const l of LAGUNA.partes) e = Math.min(e, Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz));
  return e + 0.07 * (ruido(x / 34, z / 34) - 0.5);
}

/** The nearest point of a river: how far it is, the height of its water there and how far down the river, m. */
export function enRio(r: Rio, x: number, z: number): { readonly d: number; readonly y: number; readonly s: number } {
  let mejor = { d: Infinity, y: 0, s: 0 };
  let s = 0;
  for (let i = 1; i < r.p.length; i++) {
    const [ax, az, ay] = r.p[i - 1]!;
    const [bx, bz, by] = r.p[i]!;
    const largo = Math.hypot(bx - ax, bz - az);
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (largo * largo)));
    const d = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
    if (d < mejor.d) mejor = { d, y: ay + (by - ay) * t, s: s + largo * t };
    s += largo;
  }
  return mejor;
}

/** The plateau's three steps: where each begins (z, before its ragged line) and how much it climbs, m. */
const ESCALONES = [{ z: -296, sube: 33 }, { z: -434, sube: 34 }, { z: -580, sube: 36 }] as const;

const crestas = (x: number, z: number): number => 1 - Math.abs(2 * ruido(x, z) - 1);

/** How much of each habitat a point has, 0–1 each. */
export function mezcla(x: number, z: number): Readonly<Record<HabitatId, number>> {
  const n = 70 * (ruido(x / 120 + 3, z / 120) - 0.5);
  const meseta = suave(-250, -330, z + n * 0.6) * suave(-330, -190, x + n);
  const farallones = (1 - suave(0.72, 1.08, Math.hypot((x - 690) / 250, (z + 70) / 300) + n / 300)) * (1 - meseta);
  const humedal = (1 - suave(1.15, 1.75, orilla(x, z))) * (1 - farallones);
  const bosque = suave(-190, -330, x + n * 1.4 - 0.1 * z) * (1 - meseta) * (1 - humedal);
  return { meseta, farallones, humedal, bosque, pradera: Math.max(0, 1 - meseta - farallones - humedal - bosque) };
}
export function habitatEn(x: number, z: number): HabitatId {
  const m = mezcla(x, z);
  return (Object.keys(m) as HabitatId[]).reduce((a, b) => (m[b] > m[a] ? b : a));
}

/** The ground before its water. */
function tierra(x: number, z: number): number {
  const m = mezcla(x, z);
  let y = 6 + 7 * ruido(x / 170, z / 170) + 2.4 * ruido(x / 48 + 5, z / 48) + 0.5 * ruido(x / 11, z / 11);
  y += m.bosque * (9 + 30 * ruido(x / 150 + 11, z / 150 + 2));
  const raja = 46 * (ruido(x / 62, z / 62 + 7) - 0.5) + 14 * (ruido(x / 17, z / 17) - 0.5);
  const ancho = suave(-330, -215, x + raja * 1.5);
  for (const e of ESCALONES) y += e.sube * ancho * suave(0, 13, e.z - z + raja);
  // The peaks at the back of the plateau.
  y += ancho * 62 * suave(-610, -760, z) * crestas(x / 120, z / 120) ** 2;
  // The crags: ledges of rock climbing to a ridge.
  if (m.farallones > 0) {
    const alto = 128 * m.farallones * (0.4 + 0.75 * crestas(x / 155 + 2.3, z / 130) ** 1.6);
    const q = alto / 19;
    const n = Math.floor(q);
    y += 19 * (n + suave(0.55, 0.98, q - n)) + 3 * m.farallones * ruido(x / 9, z / 9);
  }
  // The rim comes down a little to its edge.
  return y - 5 * suave(0.93, 1, hacia(x, z));
}

/** The ground's height at a point of the territory, m. */
export function altura(x: number, z: number): number {
  let y = tierra(x, z);
  const e = orilla(x, z);
  if (e < 1.5) y = e < 1 ? -0.3 - LAGUNA.hondo * suave(0, 0.55, 1 - e) : 0.5 * suave(1, 1.06, e) - 0.3 * (1 - suave(1, 1.06, e)) + (y - 0.5) * suave(1.03, 1.5, e);
  for (const i of LAGUNA.islotes) {
    const d = Math.hypot(x - i.x, z - i.z) / i.r;
    if (d < 2) y = Math.max(y, i.alto - (i.alto + 0.6) * d * d);
  }
  for (const r of RIOS) {
    const q = enRio(r, x, z);
    const fuera = q.d - r.medio;
    if (fuera > 46) continue;
    // (Where it runs into the lagoon, the lagoon's bed is deeper.)
    if (fuera <= 0) y = Math.min(y, q.y + 0.35 - 1.9 * (1 - (q.d / r.medio) ** 2));
    else {
      const libre = suave(2, 46, fuera);
      const ribera = q.y + 0.35 + Math.min(1.2, fuera * 0.12);
      if (e > 1.02) y = ribera + (y - ribera) * libre;
    }
  }
  return y;
}

/** The top of the water over a point, if there is any over its ground. */
export function agua(x: number, z: number, suelo = altura(x, z)): number | undefined {
  let w: number | undefined;
  if (orilla(x, z) < 1.12 && suelo < 0) w = 0;
  for (const r of RIOS) {
    const q = enRio(r, x, z);
    if (q.d < r.medio * 1.15 && q.y > suelo && (w === undefined || q.y > w)) w = q.y;
  }
  return w;
}

/** The underside of the rock: thin at the edge, hanging in points towards the middle. */
export function vientre(x: number, z: number): number {
  const k = Math.max(0, 1 - hacia(x, z));
  const puas = crestas(x / 95, z / 95) ** 2 * 0.6 + crestas(x / 34 + 4, z / 34) ** 2 * 0.22;
  return -9 - TERRITORIO.hondo * suave(0, 0.9, k ** 0.62) * (0.5 + puas) - 16 * suave(0, 0.05, k) * ruido(x / 15, z / 15);
}

/** A square of side 2 to the disc, ring by ring, and back: the mesh's rings follow the edge. `a` is the angle, `e` how far out. */
export function aDisco(u: number, v: number): { readonly e: number; readonly a: number } {
  if (u === 0 && v === 0) return { e: 0, a: 0 };
  if (Math.abs(u) > Math.abs(v)) return { e: Math.abs(u), a: (TAU / 8) * (v / u) + (u < 0 ? TAU / 2 : 0) };
  return { e: Math.abs(v), a: TAU / 4 - (TAU / 8) * (u / v) + (v < 0 ? TAU / 2 : 0) };
}
export function aCuadro(e: number, a: number): { readonly u: number; readonly v: number } {
  let b = a % TAU;
  if (b < -TAU / 8) b += TAU;
  if (b >= TAU * (7 / 8)) b -= TAU;
  const q = TAU / 8;
  if (b < q) return { u: e, v: (b / q) * e };
  if (b < 3 * q) return { u: -((b - 2 * q) / q) * e, v: e };
  if (b < 5 * q) return { u: -e, v: -((b - 4 * q) / q) * e };
  return { u: ((b - 6 * q) / q) * e, v: -e };
}

/** The territory as a mesh of `n` × `n` squares: the points that are drawn, and the ground under anyone, on the same triangles. */
export class Malla {
  readonly n: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  constructor(n = 288) {
    this.n = n;
    const m = (n + 1) ** 2;
    [this.x, this.y, this.z] = [new Float32Array(m), new Float32Array(m), new Float32Array(m)];
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const { e, a } = aDisco((i / n) * 2 - 1, (j / n) * 2 - 1);
        const r = e * radioBorde(a);
        const k = j * (n + 1) + i;
        // (Just inside the edge, where the height is asked: on it there is no ground.)
        this.x[k] = Math.cos(a) * r;
        this.z[k] = Math.sin(a) * r;
        this.y[k] = altura(this.x[k]!, this.z[k]!);
      }
  }
  /** The ground's height on the mesh's own triangles; undefined out of the territory. */
  suelo(x: number, z: number): number | undefined {
    const a = Math.atan2(z, x);
    const e = Math.hypot(x, z) / radioBorde(a);
    if (e >= 1) return undefined;
    const { u, v } = aCuadro(e, a);
    const n = this.n;
    const p = Math.min(n - 1e-6, Math.max(0, ((u + 1) / 2) * n));
    const q = Math.min(n - 1e-6, Math.max(0, ((v + 1) / 2) * n));
    const [i, j] = [Math.floor(p), Math.floor(q)];
    const [s, t] = [p - i, q - j];
    const k = j * (n + 1) + i;
    const [A, B, C, D] = [this.y[k]!, this.y[k + 1]!, this.y[k + n + 1]!, this.y[k + n + 2]!];
    return s + t < 1 ? A + (B - A) * s + (C - A) * t : D + (C - D) * (1 - s) + (B - D) * (1 - t);
  }
}
