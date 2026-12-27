import { COMANDANTE, MAPA } from "../data/mapa";

/**
 * THE FIELD OF A WAR (docs/design/macrocosmos.md §7.1): a grid that says where one can walk. Mountains and woods close the
 * straight way between two bases; what is left open are roads, key places (a water commander each) and some meadows. The
 * same turned round for every side, so nobody is luckier; the same every time (no chance). And the ways over it: a field
 * of distances to each place asked for, shared by all who go there.
 */
export interface Punto { readonly x: number; readonly z: number }
export const LIBRE = 0;
export const MONTANA = 1;
export const BOSQUE = 2;
export const COMANDANTE_AGUA = 3;

const TAU = Math.PI * 2;
/** How far the main buildings stand from the middle. */
const radioBases = (n: number): number => (n <= 3 ? MAPA.entreBasesM.pocos : MAPA.entreBasesM.muchos) / 2 / Math.sin(Math.PI / Math.max(2, n));

/** The main buildings' places: in a ring; the first one towards the camera (+z). */
export function basesDe(n: number): readonly Punto[] {
  const r = radioBases(n);
  return Array.from({ length: n }, (_, i) => polar(r, Math.PI / 2 + (i / n) * TAU));
}
/** How far the field reaches from its middle (m). */
export const radioCampo = (n: number): number => radioBases(n) + MAPA.detrasM;
const polar = (r: number, a: number): Punto => ({ x: Math.cos(a) * r, z: Math.sin(a) * r });

/** The key places: the middle; one near each side; one between each two neighbours. */
export function puntosClave(n: number): readonly Punto[] {
  const r = radioBases(n);
  const cerca = n <= 2 ? { r: r * 0.88, a: Math.PI / 4 } : { r: Math.max(130, r - 150), a: Math.PI / n / 2 };
  const base = (i: number) => Math.PI / 2 + (i / n) * TAU;
  return [
    { x: 0, z: 0 },
    ...Array.from({ length: n }, (_, i) => polar(cerca.r, base(i) - cerca.a)),
    ...Array.from({ length: n }, (_, i) => polar(r, base(i) - Math.PI / n)),
  ];
}

/** The plots round a key place. */
export function solaresPunto(p: Punto): readonly Punto[] {
  const frente = Math.atan2(-p.z, -p.x);
  return Array.from({ length: COMANDANTE.solares }, (_, i) => {
    const q = polar(COMANDANTE.solaresM, frente + ((i + 0.5) / COMANDANTE.solares) * TAU);
    return { x: p.x + q.x, z: p.z + q.z };
  });
}

/** A repeatable 0–1 for a pair of whole numbers, and smooth noise made of it. */
export const azar = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function ruido(x: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = (x - i) ** 2 * (3 - 2 * (x - i));
  const v = (z - j) ** 2 * (3 - 2 * (z - j));
  return (azar(i, j) * (1 - u) + azar(i + 1, j) * u) * (1 - v) + (azar(i, j + 1) * (1 - u) + azar(i + 1, j + 1) * u) * v;
}

/** A road that winds from one place to another (`onda`: how far it strays, and to which side first). */
function camino(a: Punto, b: Punto, onda: number): Punto[] {
  const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const s = Math.sin(t * TAU) * onda;
    return { x: a.x + (b.x - a.x) * t - ((b.z - a.z) / d) * s, z: a.z + (b.z - a.z) * t + ((b.x - a.x) / d) * s };
  });
}

/** The ways to one place: at each cell, how far it is still (fifths of a cell; −1: no way). */
export type Campo = Int32Array;
const VECINOS = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]] as const;
const CAMPOS_GUARDADOS = 48;

export class Terreno {
  readonly radio: number;
  /** Cells on a side, and what each one is. */
  readonly lado: number;
  readonly celdas: Uint8Array;
  readonly bases: readonly Punto[];
  readonly puntos: readonly Punto[];
  private readonly campos = new Map<number, Campo>();

  constructor(readonly n: number) {
    this.radio = radioCampo(n);
    this.bases = basesDe(n);
    this.puntos = puntosClave(n);
    this.lado = Math.ceil((this.radio * 2) / MAPA.celdaM) + 2;
    this.celdas = new Uint8Array(this.lado * this.lado);
    this.dibuja();
    this.cierraSueltos();
  }

  /** The column or row of a coordinate, and the middle of one. */
  indice(v: number): number {
    return Math.floor(v / MAPA.celdaM + this.lado / 2);
  }
  medio(i: number): number {
    return (i + 0.5 - this.lado / 2) * MAPA.celdaM;
  }
  celda(x: number, z: number): number {
    const i = this.indice(x);
    const j = this.indice(z);
    return i < 0 || j < 0 || i >= this.lado || j >= this.lado ? -1 : j * this.lado + i;
  }
  /** Whose land a point is: the nearest base's, the border between two crooked. */
  dueno(x: number, z: number): number {
    const dx = x + (ruido(x / 26, z / 26) - 0.5) * 60;
    const dz = z + (ruido(x / 26 + 40, z / 26) - 0.5) * 60;
    let mejor = 0;
    let dm = Infinity;
    this.bases.forEach((b, i) => {
      const d = Math.hypot(dx - b.x, dz - b.z);
      if (d < dm) (dm = d), (mejor = i);
    });
    return mejor;
  }
  /** What there is at a point (outside the field, mountain). */
  tipo(x: number, z: number): number {
    const k = this.celda(x, z);
    return k < 0 ? MONTANA : this.celdas[k]!;
  }
  libre(x: number, z: number): boolean {
    return this.tipo(x, z) === LIBRE;
  }

  private dibuja(): void {
    const { n, bases, puntos } = this;
    const [centro, ...otros] = puntos as [Punto, ...Punto[]];
    const cerca = otros.slice(0, n);
    const entre = otros.slice(n);
    const caminos: { readonly c: readonly Punto[]; readonly m: number }[] = [];
    bases.forEach((b, i) => {
      const frente = Math.atan2(-b.z, -b.x);
      const puerta = (s: number): Punto => {
        const q = polar(MAPA.claroBaseM + MAPA.muroBaseM + 14, frente + s * (n <= 3 ? MAPA.salida.pocos : MAPA.salida.muchos));
        return { x: b.x + q.x, z: b.z + q.z };
      };
      // Which side of its own way to the middle a place lies on.
      const lado = (p: Punto) => Math.sign((-b.x) * (p.z - b.z) - (-b.z) * (p.x - b.x)) || 1;
      const suyo = cerca[i]!;
      const ida = entre[i]!;
      const vuelta = entre[(i + 1) % n]!;
      const [s1, s2] = [puerta(lado(suyo)), puerta(-lado(suyo))];
      const pon = (a: Punto, c: Punto, onda: number, m: number = MAPA.caminoM) => caminos.push({ c: camino(a, c, onda), m });
      caminos.push({ c: [b, s1], m: MAPA.caminoM }, { c: [b, s2], m: MAPA.caminoM });
      pon(s1, suyo, 6);
      pon(suyo, ida, 10);
      pon(suyo, centro, 14, MAPA.pasoM);
      pon(s2, vuelta, 16);
      if (n > 2) pon(ida, centro, 24, MAPA.pasoM);
    });
    // The same noise seen from every side: the field turned is itself.
    const giros = Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU), Math.sin((i / n) * TAU)] as const);
    const igual = (x: number, z: number, m: number, o: number): number =>
      0.5 + giros.reduce((s, [c, d]) => s + ruido((x * c - z * d) / m + o, (x * d + z * c) / m + o) - 0.5, 0) / Math.sqrt(n);
    const sobra = this.traza(caminos);
    for (let j = 0; j < this.lado; j++) for (let i = 0; i < this.lado; i++) {
      const x = this.medio(i);
      const z = this.medio(j);
      const k = j * this.lado + i;
      const d = Math.hypot(x, z);
      if (d > this.radio) {
        this.celdas[k] = MONTANA;
        continue;
      }
      // What grows wild: mountains, woods round them and meadows between.
      const alto = igual(x, z, 46, 3) * 0.7 + igual(x, z, 17, 11) * 0.3;
      let t = alto > 0.6 ? MONTANA : alto > 0.5 ? BOSQUE : LIBRE;
      const mella = (igual(x, z, 9, 0) - 0.5) * 7;
      if (d > this.radio - 12 + mella) t = MONTANA;
      // The walls: round each base (wood behind it), thickest in front; round the middle.
      const db = Math.min(...bases.map((b) => Math.hypot(x - b.x, z - b.z)));
      if (db < MAPA.claroBaseM + MAPA.muroBaseM + mella) t = MONTANA;
      if (d < COMANDANTE.claroM + MAPA.muroCentroM + mella) t = MONTANA;
      // What is open: bases, key places and roads.
      const dp = Math.min(...puntos.map((p) => Math.hypot(x - p.x, z - p.z)));
      if (db < MAPA.claroBaseM || dp < COMANDANTE.claroM || sobra[k]! > -mella * 0.35) t = LIBRE;
      if (dp < COMANDANTE.radioM) t = COMANDANTE_AGUA;
      this.celdas[k] = t;
    }
  }

  /** At each cell, how far inside the nearest road's edge it is (m; −99: far from any). */
  private traza(caminos: readonly { readonly c: readonly Punto[]; readonly m: number }[]): Float32Array {
    const s = new Float32Array(this.lado * this.lado).fill(-99);
    for (const { c, m } of caminos) for (let q = 1; q < c.length; q++) {
      const a = c[q - 1]!;
      const b = c[q]!;
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const r = m + 6;
      for (let j = Math.max(0, this.indice(Math.min(a.z, b.z) - r)); j <= Math.min(this.lado - 1, this.indice(Math.max(a.z, b.z) + r)); j++)
        for (let i = Math.max(0, this.indice(Math.min(a.x, b.x) - r)); i <= Math.min(this.lado - 1, this.indice(Math.max(a.x, b.x) + r)); i++) {
          const [x, z] = [this.medio(i) - a.x, this.medio(j) - a.z];
          const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)));
          const k = j * this.lado + i;
          s[k] = Math.max(s[k]!, m - Math.hypot(x - dx * t, z - dz * t));
        }
    }
    return s;
  }

  /** A meadow no road reaches is wood: whatever looks open can be walked to. */
  private cierraSueltos(): void {
    const b = this.bases[0]!;
    // Away from the building: any cell of the base's ground does.
    const c = this.campoA(b.x, b.z);
    this.campos.clear();
    for (let k = 0; k < c.length; k++) if (this.celdas[k] === LIBRE && c[k]! < 0) this.celdas[k] = BOSQUE;
  }

  /** The nearest point one can stand on. */
  pisable(x: number, z: number): Punto {
    if (this.libre(x, z)) return { x, z };
    const i0 = this.indice(x);
    const j0 = this.indice(z);
    let mejor: Punto = this.bases[0]!;
    let dm = Infinity;
    for (let r = 1; r < this.lado; r++) {
      // One ring more once found: a corner of this one may be farther than the next one's side.
      if ((r - 1) * MAPA.celdaM > dm) break;
      for (let a = -r; a <= r; a++) for (const [i, j] of [[i0 + a, j0 - r], [i0 + a, j0 + r], [i0 - r, j0 + a], [i0 + r, j0 + a]] as const) {
        if (i < 0 || j < 0 || i >= this.lado || j >= this.lado || this.celdas[j * this.lado + i] !== LIBRE) continue;
        const q = { x: this.medio(i), z: this.medio(j) };
        const d = Math.hypot(q.x - x, q.z - z);
        if (d < dm) (dm = d), (mejor = q);
      }
    }
    return mejor;
  }

  /** Whether one goes straight from a point to another (`ver`: whether one sees it, over the water commanders). */
  recto(x0: number, z0: number, x1: number, z1: number, ver = false): boolean {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const pasos = Math.ceil(d / (MAPA.celdaM / 2));
    for (let i = 1; i <= pasos; i++) {
      const t = this.tipo(x0 + ((x1 - x0) * i) / pasos, z0 + ((z1 - z0) * i) / pasos);
      if (t !== LIBRE && !(ver && t === COMANDANTE_AGUA)) return false;
    }
    return true;
  }

  /** The field of distances to a place (kept: a whole troop goes by the same one). */
  campoA(x: number, z: number): Campo {
    const p = this.pisable(x, z);
    const fin = this.celda(p.x, p.z);
    const ya = this.campos.get(fin);
    if (ya) {
      this.campos.delete(fin);
      this.campos.set(fin, ya);
      return ya;
    }
    const { lado, celdas } = this;
    const c = new Int32Array(lado * lado).fill(-1);
    // Dial's: one bag per distance, the steps cost 5 or 7.
    const sacos: number[][] = Array.from({ length: 8 }, () => []);
    c[fin] = 0;
    sacos[0]!.push(fin);
    let quedan = 1;
    for (let d = 0; quedan > 0; d++) {
      const saco = sacos[d % 8]!;
      for (let q = 0; q < saco.length; q++) {
        const k = saco[q]!;
        quedan--;
        if (c[k] !== d) continue;
        const i = k % lado;
        const j = (k - i) / lado;
        for (const [a, b, paso] of VECINOS) {
          const ni = i + a;
          const nj = j + b;
          if (ni < 0 || nj < 0 || ni >= lado || nj >= lado) continue;
          const nk = nj * lado + ni;
          if (celdas[nk] !== LIBRE || (c[nk]! >= 0 && c[nk]! <= d + paso)) continue;
          // Never across a corner.
          if (a && b && (celdas[j * lado + ni] !== LIBRE || celdas[nj * lado + i] !== LIBRE)) continue;
          c[nk] = d + paso;
          sacos[(d + paso) % 8]!.push(nk);
          quedan++;
        }
      }
      saco.length = 0;
    }
    this.campos.set(fin, c);
    if (this.campos.size > CAMPOS_GUARDADOS) this.campos.delete(this.campos.keys().next().value!);
    return c;
  }

  /** How far on foot from a point to a place (m; infinite: no way). */
  distancia(x: number, z: number, a: Punto): number {
    const p = this.pisable(x, z);
    const d = this.campoA(a.x, a.z)[this.celda(p.x, p.z)]!;
    return d < 0 ? Infinity : (d / 5) * MAPA.celdaM;
  }

  /** The next point to walk to, straight, on the way from here to a place. */
  siguiente(x: number, z: number, a: Punto): Punto {
    if (this.recto(x, z, a.x, a.z)) return a;
    const c = this.campoA(a.x, a.z);
    const p = this.pisable(x, z);
    let k = this.celda(p.x, p.z);
    let va = p;
    // As far along the way as one can go in a straight line.
    for (let paso = 0; paso < 14 && c[k]! > 0; paso++) {
      const i = k % this.lado;
      const j = (k - i) / this.lado;
      let mejor = k;
      for (const [di, dj] of VECINOS) {
        const nk = (j + dj) * this.lado + i + di;
        const d = c[nk] ?? -1;
        if (d >= 0 && d < c[mejor]! && (!di || !dj || (this.celdas[j * this.lado + i + di] === LIBRE && this.celdas[(j + dj) * this.lado + i] === LIBRE))) mejor = nk;
      }
      if (mejor === k) break;
      k = mejor;
      const q = { x: this.medio(k % this.lado), z: this.medio(Math.floor(k / this.lado)) };
      if (paso > 0 && !this.recto(x, z, q.x, q.z)) break;
      va = q;
    }
    return va;
  }
}
