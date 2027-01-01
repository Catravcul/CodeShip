/**
 * LO QUE SE PISA DE UN MODELO (docs/design/nubes-abierto.md «Caminarlo»), puro: sus triángulos se guardan en columnas de
 * `paso` m, cada una con los tramos de altura que ocupan. De ahí salen el suelo bajo unos pies (el piso más alto al que
 * llegan, con sitio para el cuerpo), las paredes y el techo: los edificios, sus terrazas y su isla se andan tal como se ven,
 * sin una lista de pisos escrita a mano.
 */
export interface Tramo {
  readonly de: number;
  readonly a: number;
}
export const CUERPO_M = 1.7;

/** Leaves and blossom, by their colour (linear, 0–1): one goes through them. What is lower than a step is ground, whatever its green. */
export const esHoja = (r: number, g: number, b: number, y: number): boolean => y > 0.6 && ((g > r * 1.15 && g > b * 1.5) || (r > g * 1.3 && b > g * 1.4));

export class Solidos {
  private readonly col = new Map<number, number[]>();
  private readonly lado: number;
  /**
   * @param pos xyz of the corners, three to a triangle (or by `indice`), in the model's own metres
   */
  constructor(
    pos: ArrayLike<number>,
    indice: ArrayLike<number> | undefined,
    readonly radio: number,
    readonly paso = 1,
  ) {
    this.lado = Math.ceil((radio * 2) / paso) + 2;
    const n = indice ? indice.length : pos.length / 3;
    const v = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let t = 0; t + 2 < n; t += 3) {
      for (let k = 0; k < 3; k++) {
        const q = (indice ? indice[t + k]! : t + k) * 3;
        for (let c = 0; c < 3; c++) v[k * 3 + c] = pos[q + c]!;
      }
      this.triangulo(v);
    }
    for (const [k, c] of this.col) this.col.set(k, junta(c));
  }

  private triangulo(v: readonly number[]): void {
    const p = this.paso;
    const i0 = Math.floor(Math.min(v[0]!, v[3]!, v[6]!) / p);
    const i1 = Math.floor(Math.max(v[0]!, v[3]!, v[6]!) / p);
    const j0 = Math.floor(Math.min(v[2]!, v[5]!, v[8]!) / p);
    const j1 = Math.floor(Math.max(v[2]!, v[5]!, v[8]!) / p);
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const t = i0 === i1 && j0 === j1 ? { de: Math.min(v[1]!, v[4]!, v[7]!), a: Math.max(v[1]!, v[4]!, v[7]!) } : recorte(v, i * p, (i + 1) * p, j * p, (j + 1) * p);
        if (!t) continue;
        const k = this.clave(i, j);
        let c = this.col.get(k);
        if (!c) this.col.set(k, (c = []));
        c.push(t.de, t.a);
      }
  }
  private clave(i: number, j: number): number {
    return (i + this.lado) * 4 * this.lado + (j + this.lado);
  }
  /** The stretches of height taken at a point, from the lowest up: [from, to, from, to…]. */
  tramos(x: number, z: number): readonly number[] {
    if (Math.abs(x) > this.radio + this.paso || Math.abs(z) > this.radio + this.paso) return [];
    return this.col.get(this.clave(Math.floor(x / this.paso), Math.floor(z / this.paso))) ?? [];
  }
  /** What holds feet that are at `y` and can climb `sube`: undefined, nothing under them; "pared", something where her body would be. */
  suelo(x: number, z: number, y: number, sube = 0.45): number | "pared" | undefined {
    const t = this.tramos(x, z);
    let g: number | undefined;
    let sobre = Infinity;
    for (let k = 0; k < t.length; k += 2) {
      if (t[k + 1]! <= y + sube) g = t[k + 1]!;
      else {
        sobre = t[k]!;
        break;
      }
    }
    return sobre < Math.max(g ?? -Infinity, y) + CUERPO_M ? "pared" : g;
  }
  /** What is over her head at `y`. */
  techo(x: number, z: number, y: number): number | undefined {
    const t = this.tramos(x, z);
    for (let k = 0; k < t.length; k += 2) if (t[k]! > y + 1) return t[k]!;
    return undefined;
  }
}

/** Stretches in order, those that touch (or leave less than a hand between them) made one. */
function junta(c: readonly number[]): number[] {
  const ts: Tramo[] = [];
  for (let k = 0; k < c.length; k += 2) ts.push({ de: c[k]!, a: c[k + 1]! });
  ts.sort((p, q) => p.de - q.de);
  const out: number[] = [];
  for (const t of ts) {
    const n = out.length;
    if (n && t.de <= out[n - 1]! + 0.25) out[n - 1] = Math.max(out[n - 1]!, t.a);
    else out.push(t.de, t.a);
  }
  return out;
}

/** The heights a triangle takes inside a cell: cut by its four sides. */
function recorte(v: readonly number[], x0: number, x1: number, z0: number, z1: number): Tramo | undefined {
  let p: number[] = [...v];
  for (const [eje, lim, signo] of [[0, x0, 1], [0, x1, -1], [2, z0, 1], [2, z1, -1]] as const) {
    const q: number[] = [];
    for (let i = 0; i < p.length; i += 3) {
      const j = (i + 3) % p.length;
      const a = (p[i + eje]! - lim) * signo;
      const b = (p[j + eje]! - lim) * signo;
      if (a >= 0) q.push(p[i]!, p[i + 1]!, p[i + 2]!);
      if (a >= 0 !== b >= 0) {
        const t = a / (a - b);
        for (let c = 0; c < 3; c++) q.push(p[i + c]! + (p[j + c]! - p[i + c]!) * t);
      }
    }
    if (!q.length) return undefined;
    p = q;
  }
  let [de, a] = [Infinity, -Infinity];
  for (let i = 1; i < p.length; i += 3) {
    de = Math.min(de, p[i]!);
    a = Math.max(a, p[i]!);
  }
  return { de, a };
}
