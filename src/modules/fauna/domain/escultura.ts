/**
 * ESCULTURA: LOS CUERPOS CONTINUOS DE LA LIBRERÍA DE MORFOLOGÍA (B8; docs/design/emblemas-y-protectores.md §Esculpidos (B8)). Los bloques
 * de un animal (su esqueleto, sus gestos) siguen siendo el armazón; encima, la escultura los viste con superficies
 * suaves y continuas, como el kraken (src/s2-kraken.ts) y el dragón de nube:
 * - TUBOS (lofts) por una cadena de anclas del esqueleto, con su sección (elipse, más o menos aplanada abajo) a lo largo:
 *   el tronco, el cuello, la cola, el cráneo y el pico, las aletas, las patas;
 * - MEMBRANAS entre dos bordes de anclas (el ala de un pterosaurio, del cuarto dedo al tobillo);
 * - LÁMINAS: un contorno plano con su grosor (la cresta, la aleta caudal semilunar, la dorsal, la cola de un ave);
 * - ESFERAS (los ojos) colgadas de un hueso.
 * Todo en unidades del largo L del animal y en el marco de cada hueso: se mueve con sus gestos. Aquí, solo números
 * (sin Three.js): el dibujo, en adapters/three/esculpido.ts.
 */

export type P3 = readonly [number, number, number];
export type P2 = readonly [number, number];

/** A point in a bone's frame (L). */
export interface Ancla {
  readonly hueso: string;
  readonly en: P3;
}

/** A cross-section along a tube at `u` (0 at its first anchor, 1 at its last, by length): semi-width a, semi-height b. */
export interface Seccion {
  readonly u: number;
  readonly a: number;
  readonly b: number;
  /** Its centre raised (+) or lowered (−) along the ring's up (L). */
  readonly dy?: number;
  /** How much of its lower half is there (1: an ellipse; 0,3: a flat bottom, like a bill's upper jaw). */
  readonly bajo?: number;
}

export interface Tubo {
  readonly id: string;
  readonly tipo: "tubo";
  readonly anclas: readonly Ancla[];
  readonly secciones: readonly Seccion[];
  /** Its material (the sculpture's own: `materiales`). */
  readonly material: string;
  readonly anillos: number;
  readonly radial: number;
  /** Its texture repeats along its length this many times (1 by default). */
  readonly repite?: number;
  readonly ala?: AlaVisible;
}

export interface Membrana {
  readonly id: string;
  readonly tipo: "membrana";
  /** Its leading edge (from the root out) and its trailing edge (the same way): the membrane spans between them. */
  readonly borde: readonly Ancla[];
  readonly fuga: readonly Ancla[];
  readonly material: string;
  readonly columnas: number;
  readonly filas: number;
  /** How much it bellies (fraction of the chord, down). */
  readonly bolsa?: number;
  /** A bird's wing (Berón 2026-12-17: «las palomas no están usando las alas para volar»): see `AlaVisible`. */
  readonly ala?: AlaVisible;
}

/**
 * When a piece is drawn: «plegada», only while the wings rest folded on the flanks (the folded wing's shape); «abierta»,
 * only while they are spread (the flight's wing, on the arm's bones: it beats with them). The scene tells by how far the
 * humerus has turned from its rest (`ALA_ABIERTA_RAD`).
 */
export type AlaVisible = "plegada" | "abierta";
export const ALA_ABIERTA_RAD = 0.6;

export interface Lamina {
  readonly id: string;
  readonly tipo: "lamina";
  readonly hueso: string;
  /** Where its outline's origin is, in the bone's frame (L). */
  readonly en: P3;
  /** Its plane, in the bone's frame: where the outline's x and y point (its thickness, across both). */
  readonly ejes: readonly [P3, P3];
  readonly contorno: readonly P2[];
  /** Its thickness (L). */
  readonly grosor: number;
  readonly material: string;
  /** Its edge's bevel segments (2 by default; 0: a plain extruded plate, the lightest: a pangolin's scales). */
  readonly bisel?: number;
  /**
   * Plates of the same group, bone and material are drawn as ONE mesh (their geometries fused once, in the bone's
   * frame): the hundreds of scales of a pangolin cost a draw call per bone, not one each (rendimiento-nave.md).
   */
  readonly grupo?: string;
}

export interface Esfera {
  readonly id: string;
  readonly tipo: "esfera";
  readonly hueso: string;
  readonly en: P3;
  /** Semi-axes (L): x across, y up, z along. */
  readonly r: P3;
  readonly material: string;
}

export type Pieza = Tubo | Membrana | Lamina | Esfera;

/** A sculpture: its pieces and what each material is (colour, roughness and the rest: real or nuestro, with source). */
export interface Escultura {
  readonly id: string;
  readonly piezas: readonly Pieza[];
  readonly materiales: Readonly<Record<string, MaterialEscultura>>;
  /** Where its shape comes from (real, with source; or nuestro). */
  readonly fuentes: readonly string[];
}

export interface MaterialEscultura {
  readonly color: number;
  /** Countershading: the colour of its underside (Lindgren et al. 2018 for the ichthyosaurs). */
  readonly vientre?: number;
  readonly rugosidad: number;
  /** Its skin's pattern (adapters/three/esculpido.ts draws each): pycnofibres, smooth skin, feathers, loose skin… */
  readonly textura?: "picnofibras" | "piel-lisa" | "plumas" | "piel-suelta" | "queratina" | "membrana" | "escamas-patas" | "piel-arrugada" | "escamas-hielo";
  /** Thin-film iridescence (the rock dove's neck: Yin et al. 2006). */
  readonly iridiscencia?: number;
  readonly brillo?: number;
  readonly dobleCara?: boolean;
  /** The bars across a folded wing or a tail (fractions of its length where a dark band lies, and its colour). */
  readonly bandas?: { readonly en: readonly number[]; readonly ancho: number; readonly color: number };
  /** Its far end darker (a wing's primaries): from this fraction of its length, this colour. */
  readonly punta?: { readonly desde: number; readonly color: number };
  /** Translucent (the blobfish's jelly). */
  readonly opacidad?: number;
}

// ── Interpolation ────────────────────────────────────────────────────────────────────────────────────────────────

const clamp01 = (u: number): number => Math.max(0, Math.min(1, u));

/** Catmull–Rom between the keys (u sorted), never below 0: a smooth profile, C1 at the keys. */
function cr(xs: readonly number[], ys: readonly number[], u: number): number {
  const n = xs.length;
  if (n === 1 || u <= xs[0]!) return ys[0]!;
  if (u >= xs[n - 1]!) return ys[n - 1]!;
  let i = 0;
  while (i < n - 2 && u > xs[i + 1]!) i++;
  const x0 = xs[i]!;
  const x1 = xs[i + 1]!;
  const h = x1 - x0 || 1e-9;
  const t = (u - x0) / h;
  const y0 = ys[i]!;
  const y1 = ys[i + 1]!;
  // Tangents (per unit u) by finite differences, zero at the ends; clamped so the curve stays between its keys.
  const m = (k: number): number => {
    if (k <= 0 || k >= n - 1) return 0;
    const d0 = (ys[k]! - ys[k - 1]!) / (xs[k]! - xs[k - 1]! || 1e-9);
    const d1 = (ys[k + 1]! - ys[k]!) / (xs[k + 1]! - xs[k]! || 1e-9);
    return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
  };
  const m0 = m(i) * h;
  const m1 = m(i + 1) * h;
  const t2 = t * t;
  const t3 = t2 * t;
  return Math.max(0, (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1);
}

/** The section at `u`: a monotone cubic between the keys (it never bulges past them: no ripples on the body). */
export function seccionEn(s: readonly Seccion[], u: number): Required<Omit<Seccion, "u">> {
  const xs = s.map((q) => q.u);
  const v = clamp01(u);
  return {
    a: cr(xs, s.map((q) => q.a), v),
    b: cr(xs, s.map((q) => q.b), v),
    dy: cr(xs, s.map((q) => (q.dy ?? 0) + 10), v) - 10,
    bajo: cr(xs, s.map((q) => q.bajo ?? 1), v),
  };
}

const sub = (a: P3, b: P3): [number, number, number] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: P3): number => Math.hypot(a[0], a[1], a[2]);
const cross = (a: P3, b: P3): [number, number, number] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: P3): [number, number, number] => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A path through the points, smoothed (centripetal-ish Catmull–Rom) and resampled to `n` points evenly by length. */
export function remuestrear(pts: readonly P3[], n: number): P3[] {
  if (pts.length < 2) return Array.from({ length: n }, () => pts[0] ?? [0, 0, 0]);
  // Dense smooth curve first.
  const dense: P3[] = [];
  const k = 8;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      dense.push([0, 1, 2].map((c) => 0.5 * (2 * p1[c]! + (-p0[c]! + p2[c]!) * t + (2 * p0[c]! - 5 * p1[c]! + 4 * p2[c]! - p3[c]!) * t2 + (-p0[c]! + 3 * p1[c]! - 3 * p2[c]! + p3[c]!) * t3)) as unknown as P3);
    }
  }
  dense.push(pts[pts.length - 1]!);
  const acc = [0];
  for (let i = 1; i < dense.length; i++) acc.push(acc[i - 1]! + len(sub(dense[i]!, dense[i - 1]!)));
  const total = acc[acc.length - 1]!;
  const out: P3[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (total * i) / (n - 1);
    while (j < dense.length - 2 && acc[j + 1]! < s) j++;
    const seg = acc[j + 1]! - acc[j]! || 1;
    const t = Math.max(0, Math.min(1, (s - acc[j]!) / seg));
    const a = dense[j]!;
    const b = dense[j + 1]!;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  return out;
}

/** The length of a polyline. */
export function largo(pts: readonly P3[]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += len(sub(pts[i]!, pts[i - 1]!));
  return s;
}

// ── Tubes ────────────────────────────────────────────────────────────────────────────────────────────────────────

const ARRIBA: P3 = [0, 1, 0];
const DELANTE: P3 = [0, 0, 1];

/** Vertices of a tube: `anillos` rings of `radial + 1` points (the seam doubled for its texture). */
export const verticesTubo = (t: Pick<Tubo, "anillos" | "radial">): number => t.anillos * (t.radial + 1);

/** Its triangles' indices (constant: only the positions move with the gestures). */
export function indicesTubo(t: Pick<Tubo, "anillos" | "radial">): number[] {
  const idx: number[] = [];
  const R = t.radial + 1;
  for (let i = 0; i < t.anillos - 1; i++)
    for (let j = 0; j < t.radial; j++) {
      const a = i * R + j;
      const b = a + R;
      // Counter-clockwise seen from outside (its front faces out).
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  return idx;
}

/**
 * The tube along `camino` (its anchors' points, in one frame): positions, normals and uvs written into the arrays given
 * (so a gesture's frame reuses them). Each ring: its side (tangent × up, or × forward where the tube runs vertical) and
 * its up; the ellipse a·cosθ, b·sinθ (the lower half by `bajo`), raised by `dy`.
 */
export function tuboEn(t: Tubo, camino: readonly P3[], pos: Float32Array | number[], nor: Float32Array | number[], uv?: Float32Array | number[]): void {
  const c = remuestrear(camino, t.anillos);
  const R = t.radial + 1;
  let lado: P3 = [1, 0, 0];
  for (let i = 0; i < t.anillos; i++) {
    const tan = norm(sub(c[Math.min(t.anillos - 1, i + 1)]!, c[Math.max(0, i - 1)]!));
    const ref = Math.abs(dot(tan, ARRIBA)) > 0.92 ? DELANTE : ARRIBA;
    let l = cross(tan, ref);
    // Past the first ring its side is carried along (parallel transport: the last ring's side, square to this tangent),
    // so a tube that turns vertical (a leg) does not twist where the reference changes (B8: the legs looked broken).
    if (i > 0) {
      const k = dot(lado, tan);
      const pt: [number, number, number] = [lado[0] - tan[0] * k, lado[1] - tan[1] * k, lado[2] - tan[2] * k];
      if (len(pt) > 1e-6) l = pt;
    }
    if (len(l) < 1e-6) l = [...lado];
    l = norm(l);
    lado = l;
    const up = norm(cross(l, tan));
    const u = i / (t.anillos - 1);
    const s = seccionEn(t.secciones, u);
    // How fast it widens along its length (for the normals: a tapering tip faces forward, not sideways).
    const i0 = Math.max(0, i - 1);
    const i1 = Math.min(t.anillos - 1, i + 1);
    const ds = len(sub(c[i1]!, c[i0]!)) || 1e-9;
    const s0 = seccionEn(t.secciones, i0 / (t.anillos - 1));
    const s1 = seccionEn(t.secciones, i1 / (t.anillos - 1));
    const da = (s1.a - s0.a) / ds;
    const db = (s1.b * s1.bajo - s0.b * s0.bajo) / ds;
    const dbArriba = (s1.b - s0.b) / ds;
    const a = Math.max(s.a, 1e-6);
    for (let j = 0; j < R; j++) {
      const th = (2 * Math.PI * j) / t.radial;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      const b = Math.max((sn < 0 ? s.bajo : 1) * s.b, 1e-6);
      const k = i * R + j;
      const nr = [0, 1, 2].map((q) => l[q]! * (cs / a) + up[q]! * (sn / b));
      const nrl = Math.hypot(nr[0]!, nr[1]!, nr[2]!) || 1;
      const pend = da * cs * cs + (sn < 0 ? db : dbArriba) * sn * sn;
      for (let q = 0; q < 3; q++) {
        pos[3 * k + q] = c[i]![q]! + l[q]! * a * cs + up[q]! * (b * sn + s.dy);
        nor[3 * k + q] = nr[q]! / nrl - tan[q]! * pend;
      }
      const nl = Math.hypot(nor[3 * k]!, nor[3 * k + 1]!, nor[3 * k + 2]!) || 1;
      nor[3 * k] = nor[3 * k]! / nl;
      nor[3 * k + 1] = nor[3 * k + 1]! / nl;
      nor[3 * k + 2] = nor[3 * k + 2]! / nl;
      if (uv) {
        uv[2 * k] = j / t.radial;
        uv[2 * k + 1] = u * (t.repite ?? 1);
      }
    }
  }
}

// ── Membranes ────────────────────────────────────────────────────────────────────────────────────────────────────

export const verticesMembrana = (m: Pick<Membrana, "columnas" | "filas">): number => (m.columnas + 1) * (m.filas + 1);

export function indicesMembrana(m: Pick<Membrana, "columnas" | "filas">): number[] {
  const idx: number[] = [];
  const C = m.columnas + 1;
  for (let i = 0; i < m.filas; i++)
    for (let j = 0; j < m.columnas; j++) {
      const a = i * C + j;
      idx.push(a, a + C, a + 1, a + 1, a + C, a + C + 1);
    }
  return idx;
}

/**
 * The membrane between its leading edge and its trailing edge (both resampled to its columns): row 0 on the leading
 * edge, the last on the trailing one; it bellies down (−up of the leading edge's plane) by `bolsa` of the chord.
 */
export function membranaEn(m: Membrana, borde: readonly P3[], fuga: readonly P3[], pos: Float32Array | number[], uv?: Float32Array | number[]): void {
  const A = remuestrear(borde, m.columnas + 1);
  const B = remuestrear(fuga, m.columnas + 1);
  const C = m.columnas + 1;
  for (let j = 0; j < C; j++) {
    const a = A[j]!;
    const b = B[j]!;
    const cuerda = sub(b, a);
    const span = sub(A[Math.min(C - 1, j + 1)]!, A[Math.max(0, j - 1)]!);
    let n = norm(cross(span, cuerda));
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const ch = len(cuerda);
    for (let i = 0; i <= m.filas; i++) {
      const v = i / m.filas;
      const hund = -(m.bolsa ?? 0) * ch * 4 * v * (1 - v);
      const k = i * C + j;
      for (let q = 0; q < 3; q++) pos[3 * k + q] = a[q]! + cuerda[q]! * v + n[q]! * hund;
      if (uv) {
        uv[2 * k] = j / m.columnas;
        uv[2 * k + 1] = v;
      }
    }
  }
}

// ── Outlines ─────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * A lunate (crescent) tail fin in its sagittal plane, x back from its root, y up: two swept lobes round a forked
 * trailing edge (the ichthyosaurs' and the tunas': Motani 2005). `alto` is its span tip to tip, `cuerda` its root chord,
 * `barrido` how far back its tips sweep (×alto), `asimetria` the lower lobe's share of the span (0,5: symmetric).
 */
export function contornoSemilunar(alto: number, cuerda: number, barrido = 0.45, asimetria = 0.5, n = 14): P2[] {
  const yAbajo = -alto * asimetria;
  const yArriba = alto * (1 - asimetria);
  const puntaX = barrido * alto;
  const out: P2[] = [];
  // Leading edge of the upper lobe: from the root's top out to the upper tip, a convex sweep.
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push([cuerda * 0.15 * (1 - t) + puntaX * t * t, cuerda * 0.25 * (1 - t) + yArriba * Math.sin((t * Math.PI) / 2)]);
  }
  // Trailing edge: from the upper tip in to the fork and out to the lower tip, concave (the crescent).
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const y = yArriba + (yAbajo - yArriba) * t;
    const f = 1 - Math.abs(2 * t - 1);
    out.push([puntaX - (puntaX - cuerda * 0.55) * Math.sqrt(f), y]);
  }
  // Leading edge of the lower lobe, back to the root's bottom.
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    out.push([cuerda * 0.15 * (1 - t) + puntaX * t * t, -cuerda * 0.25 * (1 - t) + yAbajo * Math.sin((t * Math.PI) / 2)]);
  }
  // The root, along the tail stock.
  out.push([-cuerda * 0.2, 0]);
  return out;
}

/** A fin or crest of `largo` and `alto`: a rounded swept triangle (x along, y up), its tip `atras` of the way back. */
export function contornoAleta(largo: number, alto: number, atras = 0.65, n = 12): P2[] {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // Leading edge: a convex curve up to the tip.
    out.push([largo * atras * t ** 0.8, alto * Math.sin((t * Math.PI) / 2)]);
  }
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    // Trailing edge: concave, back down to the base's end.
    out.push([largo * atras + (largo * (1 - atras)) * t ** 1.4, alto * (1 - t) ** 1.6]);
  }
  return out;
}

/** A fan (a tail's or a pectoral fin's), from its root (0,0) out along x, opening to `ancho` at `largo`, rounded. */
export function contornoAbanico(largo: number, ancho: number, raiz = 0.25, n = 12): P2[] {
  const out: P2[] = [[0, (-ancho * raiz) / 2]];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ang = -Math.PI / 2 + Math.PI * t;
    out.push([largo * (0.75 + 0.25 * Math.cos(ang)), (ancho / 2) * Math.sin(ang)]);
  }
  out.push([0, (ancho * raiz) / 2]);
  return out;
}

// ── Counting and checks ──────────────────────────────────────────────────────────────────────────────────────────

/** Its triangles (to keep it light on a phone): tubes, membranes (both faces drawn by one), outlines extruded. */
export function triangulos(e: Escultura): number {
  let n = 0;
  for (const p of e.piezas) {
    if (p.tipo === "tubo") n += 2 * (p.anillos - 1) * p.radial;
    else if (p.tipo === "membrana") n += 2 * p.columnas * p.filas;
    else if (p.tipo === "lamina") n += 2 * (p.contorno.length - 2) + 2 * p.contorno.length * (p.bisel === 0 ? 1 : 3);
    else n += 2 * 16 * 10;
  }
  return n;
}

/** The widest section of a tube (L): its max semi-width and max semi-height. */
export function maximo(t: Tubo): { a: number; b: number; u: number } {
  let best = { a: 0, b: 0, u: 0 };
  for (let i = 0; i <= 100; i++) {
    const s = seccionEn(t.secciones, i / 100);
    if (s.a * s.b > best.a * best.b) best = { a: s.a, b: s.b, u: i / 100 };
  }
  return best;
}

/** The outline's bounding box. */
export function caja(c: readonly P2[]): { x0: number; x1: number; y0: number; y1: number } {
  return {
    x0: Math.min(...c.map((p) => p[0])),
    x1: Math.max(...c.map((p) => p[0])),
    y0: Math.min(...c.map((p) => p[1])),
    y1: Math.max(...c.map((p) => p[1])),
  };
}

/** A tube's pieces from the same bone only (rigid: drawn once, in its bone's frame). */
export const rigido = (t: Tubo): boolean => t.anclas.every((a) => a.hueso === t.anclas[0]!.hueso);
