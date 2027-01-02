import { ruido, suave } from "@modules/oasis/domain/caverna";
import { ALTO_ISLA, CAUCES, COMANDANTE_TIERRA, CONTORNO, LAGUNAS, LOMAS, NODOS_TIERRA, TERRENO_TIERRA, nivelLaguna, valle, type HabitatTierra, type NodoTierra } from "../data/earth-medium";

/**
 * LA FORMA DEL TERRENO DE EARTH MEDIO (docs/design/earth-medium.md), pura: cuánto sube el suelo, dónde hay agua y qué hábitat
 * es cada punto. De la misma malla (`MallaTierra`) salen el dibujo y lo que se pisa.
 */
const TAU = Math.PI * 2;
const mezclar = (a: number, b: number, k: number): number => a + (b - a) * k;

// ── The edge ────────────────────────────────────────────────────────────────────────────────────────────────────────
const BORDE = CONTORNO.map(([x, z]) => ({ a: (Math.atan2(z, x) + TAU) % TAU, r: Math.hypot(x, z) })).sort((p, q) => p.a - q.a);
/** How far the edge is from the middle at an angle, m. */
export function radioBorde(a: number): number {
  const b = ((a % TAU) + TAU) % TAU;
  let i = BORDE.findIndex((p) => p.a > b);
  if (i < 0) i = 0;
  const [p, q] = [BORDE[(i + BORDE.length - 1) % BORDE.length]!, BORDE[i]!];
  const ancho = (q.a - p.a + TAU) % TAU;
  return mezclar(p.r, q.r, suave(0, 1, ((b - p.a + TAU) % TAU) / ancho));
}
/** 0 in the middle, 1 on the edge. */
export const hacia = (x: number, z: number): number => Math.hypot(x, z) / radioBorde(Math.atan2(z, x));

// ── The water ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** A watercourse's own points, its bends rounded, some 20 m apart. */
export function curso(p: readonly (readonly [number, number])[]): readonly (readonly [number, number])[] {
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)]!, p[i]!, p[i + 1]!, p[Math.min(p.length - 1, i + 2)]!];
    const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 20));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const e = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([e(0), e(1)]);
    }
  }
  out.push([...p[p.length - 1]!] as [number, number]);
  return out;
}
interface Tramo { readonly ax: number; readonly az: number; readonly bx: number; readonly bz: number; readonly medio: number }
/** From farther than this a watercourse does not count, m; and the squares they are found by. */
const ALCANCE = 170;
const CUADRO = 80;
const TRAMOS = new Map<string, Tramo[]>();
for (const c of CAUCES) {
  const ps = curso(c.p);
  for (let i = 1; i < ps.length; i++) {
    const [[ax, az], [bx, bz]] = [ps[i - 1]!, ps[i]!];
    const t = { ax, az, bx, bz, medio: c.medio };
    for (let u = Math.floor((Math.min(ax, bx) - ALCANCE) / CUADRO); u <= Math.floor((Math.max(ax, bx) + ALCANCE) / CUADRO); u++)
      for (let v = Math.floor((Math.min(az, bz) - ALCANCE) / CUADRO); v <= Math.floor((Math.max(az, bz) + ALCANCE) / CUADRO); v++) {
        const k = `${u},${v}`;
        const l = TRAMOS.get(k);
        if (l) l.push(t);
        else TRAMOS.set(k, [t]);
      }
  }
}
/** How far the nearest running water's bank is (under 0, in it) and where in its bed (0 its middle, 1 its bank). */
export function cauce(x: number, z: number): { readonly fuera: number; readonly k: number; readonly y: number } {
  let m = { fuera: Infinity, k: Infinity, y: 0 };
  for (const t of TRAMOS.get(`${Math.floor(x / CUADRO)},${Math.floor(z / CUADRO)}`) ?? []) {
    const [dx, dz] = [t.bx - t.ax, t.bz - t.az];
    const s = Math.max(0, Math.min(1, ((x - t.ax) * dx + (z - t.az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - t.ax - dx * s, z - t.az - dz * s);
    if (d - t.medio < m.fuera) m = { fuera: d - t.medio, k: d / t.medio, y: valle(t.az + dz * s) - 0.4 };
  }
  return m;
}
/** The nearest lagoon: under 1 in it, 1 on its shore; its level and its depth. */
export function laguna(x: number, z: number): { readonly e: number; readonly y: number; readonly hondo: number } {
  let m = { e: Infinity, y: 0, hondo: 0 };
  for (const l of LAGUNAS) {
    const e = Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz);
    if (e < m.e) m = { e, y: nivelLaguna(l), hondo: l.hondo };
  }
  return { ...m, e: m.e + 0.14 * (ruido(x / 38, z / 38) - 0.5) };
}

// ── The habitats ────────────────────────────────────────────────────────────────────────────────────────────────────
/** Where the western forest ends, by z: [z, x]. */
const LINDE = [[-800, 30], [-560, -10], [-330, -70], [-120, -190], [30, -520], [200, -560], [330, -470], [520, -330], [800, -290]] as const;
function linde(z: number): number {
  const i = Math.max(1, Math.min(LINDE.length - 1, LINDE.findIndex((p) => p[0] > z)));
  const [a, b] = [LINDE[i - 1]!, LINDE[i]!];
  return mezclar(a[1], b[1], suave(a[0], b[0], z));
}
/** How far along the badlands' ridge a point is (0–1) and how far from it, m. */
function enLomas(x: number, z: number): { readonly s: number; readonly d: number } {
  const [[ax, az], [bx, bz]] = [LOMAS.de, LOMAS.a];
  const [dx, dz] = [bx - ax, bz - az];
  const s = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return { s, d: Math.hypot(x - ax - dx * s, z - az - dz * s) };
}
/** How much of each habitat a point has, 0–1 each. */
export function mezcla(x: number, z: number): Readonly<Record<HabitatTierra, number>> {
  const n = 110 * (ruido(x / 130 + 3, z / 130 + 8) - 0.5);
  const lomas = 1 - suave(LOMAS.medio * 0.95, LOMAS.medio * 1.35, enLomas(x, z).d + n * 0.25);
  const humedal = Math.max(1 - suave(1.15, 1.7, laguna(x, z).e), 1 - suave(14, 62, cauce(x, z).fuera + n * 0.25)) * (1 - lomas);
  // The great forest of the west, and the belt of trees that goes along the whole edge and hides the buildings from afar.
  const oeste = suave(40, -60, x - linde(z) + n);
  const cinta = suave(0.78, 0.9, hacia(x, z) + n / 900) * 0.9;
  const bosque = Math.max(oeste, cinta) * (1 - lomas) * (1 - humedal);
  return { lomas, humedal, bosque, llanura: Math.max(0, 1 - lomas - humedal - bosque) };
}
export function habitatEn(x: number, z: number): HabitatTierra {
  const m = mezcla(x, z);
  return (Object.keys(m) as HabitatTierra[]).reduce((a, b) => (m[b] > m[a] ? b : a));
}

// ── The ground ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** Under an island the land is level, this much over the valley, m; and how far it is so. */
const CLARO = { sobre: 6, hasta: 92, acaba: 165 } as const;
export const sueloNodo = (n: NodoTierra): number => valle(n.z) + CLARO.sobre;
/** The level ground the colossal commander stands on, and its bosses before it (134 m round). */
export const sueloComandante = (): number => valle(COMANDANTE_TIERRA.z) + CLARO.sobre;
/** The height of an island's ground. */
export const alturaIsla = (n: NodoTierra): number => sueloNodo(n) + ALTO_ISLA;
const crestas = (x: number, z: number): number => 1 - Math.abs(2 * ruido(x, z) - 1);

/** The height of the land, m, before its water. */
function tierra(x: number, z: number): number {
  const m = mezcla(x, z);
  const e = hacia(x, z);
  let y = valle(z) + 2.2 + 3.4 * ruido(x / 190, z / 190) + 1.5 * ruido(x / 52 + 5, z / 52) + 0.35 * ruido(x / 10, z / 10);
  y += m.bosque * (2 + 15 * ruido(x / 160 + 11, z / 160 + 2));
  const l = enLomas(x, z);
  if (l.d < LOMAS.medio * 1.7) {
    // Badlands: a flat top cut by gullies, its walls in ledges.
    const surcos = 34 * (crestas(x / 46 + 1.7, z / 46) - 0.45) + 11 * (crestas(x / 15, z / 15 + 4) - 0.5);
    const k = 1 - suave(0.28, 1.05, (l.d + surcos) / LOMAS.medio);
    const alto = LOMAS.alto * (0.62 + 0.5 * ruido(l.s * 5 + 2, 3)) * suave(-0.02, 0.14, l.s + l.d / 900) * k;
    const q = alto / 8.5;
    const n = Math.floor(q);
    y += 8.5 * (n + suave(0.35, 0.95, q - n));
  }
  // The edge, a bank of living earth, and the hills of outside, higher and higher.
  y += 13 * Math.exp(-(((e - 1) / 0.022) ** 2)) * (0.8 + 0.4 * ruido(x / 40, z / 40));
  const fuera = Math.max(0, Math.hypot(x, z) - radioBorde(Math.atan2(z, x)));
  if (fuera > 20) y += suave(20, 420, fuera) * (10 + 34 * ruido(x / 260 + 7, z / 260)) + suave(300, 4200, fuera) * 190 * crestas(x / 1500 + 3, z / 1500) ** 1.5;
  for (const n of NODOS_TIERRA) {
    const d = Math.hypot(x - n.x, z - n.z);
    if (d < CLARO.acaba) y = mezclar(sueloNodo(n) + 0.5 * (ruido(x / 9, z / 9) - 0.5), y, suave(CLARO.hasta, CLARO.acaba, d));
  }
  const d = Math.hypot(x - COMANDANTE_TIERRA.x, z - COMANDANTE_TIERRA.z);
  if (d < 190) y = mezclar(sueloComandante() + 0.4 * (ruido(x / 9, z / 9) - 0.5), y, suave(134, 190, d));
  return y;
}

/** The ground's height at a point, m. */
export function altura(x: number, z: number): number {
  let y = tierra(x, z);
  const l = laguna(x, z);
  if (l.e < 1.5) y = l.e < 1 ? l.y - 0.25 - l.hondo * suave(0, 0.6, 1 - l.e) : l.y - 0.25 + 0.75 * suave(1, 1.08, l.e) + (Math.max(y, l.y + 0.5) - l.y - 0.5) * suave(1.05, 1.5, l.e);
  const c = cauce(x, z);
  if (c.fuera < 60) {
    if (c.fuera <= 0) y = Math.min(y, c.y + 0.3 - 3.2 * (1 - c.k ** 2));
    else if (l.e > 1.02) {
      const ribera = c.y + 0.3 + Math.min(1.1, c.fuera * 0.14);
      y = mezclar(ribera, Math.max(y, ribera), suave(3, 60, c.fuera));
    }
  }
  return y;
}
/** The top of the water over a point, if there is any over its ground. */
export function agua(x: number, z: number, suelo = altura(x, z)): number | undefined {
  const l = laguna(x, z);
  const c = cauce(x, z);
  const w = Math.max(l.e < 1.12 ? l.y : -Infinity, c.k < 1.15 ? c.y : -Infinity);
  return w > suelo ? w : undefined;
}

/** The land as a grid of squares: the points that are drawn, and the ground under anyone, on the same triangles. */
export class MallaTierra {
  readonly n: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  constructor(readonly lado: number = TERRENO_TIERRA.lado, readonly paso: number = TERRENO_TIERRA.paso) {
    const n = (this.n = Math.round((2 * lado) / paso));
    [this.x, this.y, this.z] = [new Float32Array((n + 1) ** 2), new Float32Array((n + 1) ** 2), new Float32Array((n + 1) ** 2)];
    for (let j = 0, k = 0; j <= n; j++)
      for (let i = 0; i <= n; i++, k++) {
        this.x[k] = i * paso - lado;
        this.z[k] = j * paso - lado;
        this.y[k] = altura(this.x[k]!, this.z[k]!);
      }
  }
  /** The ground's height on the grid's own triangles; undefined out of it. */
  suelo(x: number, z: number): number | undefined {
    const [p, q] = [(x + this.lado) / this.paso, (z + this.lado) / this.paso];
    const [i, j] = [Math.floor(p), Math.floor(q)];
    if (i < 0 || j < 0 || i >= this.n || j >= this.n) return undefined;
    const [s, t] = [p - i, q - j];
    const k = j * (this.n + 1) + i;
    const [A, B, C, D] = [this.y[k]!, this.y[k + 1]!, this.y[k + this.n + 1]!, this.y[k + this.n + 2]!];
    return s + t < 1 ? A + (B - A) * s + (C - A) * t : D + (C - D) * (1 - s) + (B - D) * (1 - t);
  }
}
