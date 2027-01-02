import * as THREE from "three";
import { h01 } from "@modules/sabana/domain/ruido";

/**
 * LOS ÁRBOLES DE LA SABANA, DE CERCA: la malla de cada especie con detalle, para los pocos que ella tiene a unos pasos
 * (sabana-flora.ts la cambia por la sencilla más allá, sin salto). La misma silueta que la sencilla, hecha de verdad:
 *
 * - **Madera**: tronco que se ensancha en el pie (con contrafuertes), torcido, y ramas que se bifurcan hasta las
 *   ramillas que sostienen las hojas. Tubos de anillos, con su normal suave.
 * - **Hojas**: «cartas» (un cuadro cada una) repartidas por la copa, que el material recorta con forma de ramillete
 *   (`aCarta`: su u, su v y su semilla) y mece con el viento. La acacia, en capas planas; las de hoja ancha, en bola,
 *   con un corazón oscuro para que no se vea a través.
 *
 * Todo en la unidad de la sencilla: un árbol de alto 1, con el pie en el origen. Dos variantes por especie (otra
 * semilla), para que dos vecinos no sean el mismo árbol girado.
 */

type V = THREE.Vector3;
const v = (x: number, y: number, z: number): V => new THREE.Vector3(x, y, z);
const hex = (n: number): THREE.Color => new THREE.Color(n);
const ARRIBA = v(0, 1, 0);

/** One tree's triangles, as they pile up. `hoja`: 0 wood, 1 a lumpy ball of leaves, 2 a leaf card. */
class Malla {
  readonly pos: number[] = [];
  readonly nor: number[] = [];
  readonly col: number[] = [];
  readonly hoja: number[] = [];
  readonly carta: number[] = [];

  vert(p: V, n: V, c: THREE.Color, hoja: number, u = 0.5, w = 0.5, sem = -1): void {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.col.push(c.r, c.g, c.b);
    this.hoja.push(hoja);
    this.carta.push(u, w, sem);
  }

  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("aHoja", new THREE.Float32BufferAttribute(this.hoja, 1));
    g.setAttribute("aCarta", new THREE.Float32BufferAttribute(this.carta, 3));
    return g;
  }

  get triangulos(): number {
    return this.pos.length / 9;
  }
}

/** A direction across `t`, picked by the seed. */
function atraves(t: V, s: number): V {
  const a = h01(s, 1, 301) * Math.PI * 2;
  const ref = Math.abs(t.y) < 0.9 ? ARRIBA : v(1, 0, 0);
  const n = v(0, 0, 0).crossVectors(t, ref).normalize();
  const b = v(0, 0, 0).crossVectors(t, n);
  return n.multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
}

/** A bent line from `a` to `b`: `n` stretches, bowed sideways by `comba` of its length and upwards by `sube`. */
function curva(a: V, b: V, n: number, comba: number, s: number, sube = 0): V[] {
  const d = b.clone().sub(a);
  const l = d.length();
  const lado = atraves(d.clone().normalize(), s);
  const lado2 = atraves(d.clone().normalize(), s + 17);
  const out: V[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const arco = Math.sin(Math.PI * t);
    out.push(
      a
        .clone()
        .addScaledVector(d, t)
        .addScaledVector(lado, arco * comba * l)
        .addScaledVector(lado2, Math.sin(Math.PI * 2 * t) * comba * 0.5 * l)
        .addScaledVector(ARRIBA, arco * sube * l),
    );
  }
  return out;
}

interface Tubo {
  readonly lados: number;
  readonly semilla: number;
  /** Buttress lobes at its first ring (a trunk's foot). */
  readonly lobulos?: number;
  /** Ribs all along it (a baobab's flutes, a euphorbia's stems): how many and how deep (0 … 1). */
  readonly estrias?: readonly [number, number];
  /** Rings of another shade along it (a palm's leaf scars). */
  readonly anillos?: boolean;
  readonly punta?: THREE.Color;
}

/** A limb: rings along a line, each with its radius, joined smooth. */
function tubo(m: Malla, pts: readonly V[], radios: readonly number[], col: THREE.Color, o: Tubo): void {
  const n = pts.length;
  const L = o.lados;
  const anillo: { p: V; nn: V }[][] = [];
  let N = v(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const T = pts[Math.min(n - 1, i + 1)]!
      .clone()
      .sub(pts[Math.max(0, i - 1)]!)
      .normalize();
    if (i === 0) N = atraves(T, 0);
    else N = N.clone().addScaledVector(T, -N.dot(T)).normalize();
    const B = v(0, 0, 0).crossVectors(T, N);
    const fila: { p: V; nn: V }[] = [];
    for (let j = 0; j < L; j++) {
      const a = (j / L) * Math.PI * 2;
      let r = radios[i]! * (1 + 0.16 * (h01(j, i, o.semilla) - 0.5));
      if (o.lobulos && i === 0) r *= 1 + 0.4 * (0.5 + 0.5 * Math.cos(o.lobulos * a + o.semilla));
      if (o.estrias) r *= 1 - o.estrias[1] * (0.5 - 0.5 * Math.cos(o.estrias[0] * a));
      const nn = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      fila.push({ p: pts[i]!.clone().addScaledVector(nn, r), nn });
    }
    anillo.push(fila);
  }
  const tono = (i: number, j: number): THREE.Color => {
    const base = o.punta ? col.clone().lerp(o.punta, i / (n - 1)) : col.clone();
    let k = 0.82 + 0.3 * h01(j, i, o.semilla + 7);
    // Darker in the hollows between ribs, and at a foot.
    if (o.estrias) k *= 0.72 + 0.28 * Math.cos(o.estrias[0] * (j / L) * Math.PI * 2);
    if (o.anillos && i % 2 === 1) k *= 0.8;
    if (i === 0) k *= 0.85;
    return base.multiplyScalar(k);
  };
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < L; j++) {
      const j1 = (j + 1) % L;
      const a = anillo[i]![j]!;
      const b = anillo[i]![j1]!;
      const c = anillo[i + 1]![j1]!;
      const d = anillo[i + 1]![j]!;
      m.vert(a.p, a.nn, tono(i, j), 0);
      m.vert(b.p, b.nn, tono(i, j1), 0);
      m.vert(c.p, c.nn, tono(i + 1, j1), 0);
      m.vert(a.p, a.nn, tono(i, j), 0);
      m.vert(c.p, c.nn, tono(i + 1, j1), 0);
      m.vert(d.p, d.nn, tono(i + 1, j), 0);
    }
}

/** A leaf card: a square about `c` across `n`, turned `giro`; lit as `luz` (the crown's own way out, not the card's). */
function carta(m: Malla, c: V, n: V, giro: number, tam: number, col: THREE.Color, luz: V, sem: number): void {
  const ref = Math.abs(n.y) < 0.9 ? ARRIBA : v(1, 0, 0);
  const a0 = v(0, 0, 0).crossVectors(n, ref).normalize();
  const b0 = v(0, 0, 0).crossVectors(n, a0);
  const a = a0.clone().multiplyScalar(Math.cos(giro)).addScaledVector(b0, Math.sin(giro));
  const b = v(0, 0, 0).crossVectors(n, a);
  const h = tam / 2;
  const e = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => ({ p: c.clone().addScaledVector(a, x! * h).addScaledVector(b, y! * h), u: (x! + 1) / 2, w: (y! + 1) / 2 }));
  for (const k of [0, 1, 2, 0, 2, 3]) m.vert(e[k]!.p, luz, col, 2, e[k]!.u, e[k]!.w, sem);
}

/** A lumpy dark ball inside a crown: what is seen between the leaves is more leaves in shade, not the sky. */
function corazon(m: Malla, c: V, r: V, col: THREE.Color, s: number): void {
  const g = new THREE.SphereGeometry(1, 7, 5).toNonIndexed();
  const p = g.getAttribute("position");
  const pt = v(0, 0, 0);
  const oscuro = col.clone().multiplyScalar(0.5);
  for (let i = 0; i < p.count; i++) {
    pt.set(p.getX(i), p.getY(i), p.getZ(i));
    const nn = pt.clone().normalize();
    const k = 0.85 + 0.3 * h01(Math.round(pt.x * 40), Math.round(pt.y * 40) + Math.round(pt.z * 40) * 131, s);
    m.vert(v(c.x + pt.x * k * r.x, c.y + pt.y * k * r.y, c.z + pt.z * k * r.z), nn, oscuro.clone().multiplyScalar(0.7 + 0.6 * (nn.y * 0.5 + 0.5)), 1);
  }
  g.dispose();
}

interface Follaje {
  readonly n: number;
  readonly tam: number;
  /** 0: the cards lie on the crown's surface; 1: all flat, facing up (an acacia's layers). */
  readonly plano: number;
  readonly col: THREE.Color;
  readonly semilla: number;
  /** The lowest part of the ball that bears leaves (−1 … 1; an umbrella has none underneath). */
  readonly desde?: number;
}

/** Leaf cards all over a crown's lobe (an ellipsoid). */
function follaje(m: Malla, c: V, r: V, o: Follaje): void {
  const desde = o.desde ?? -0.55;
  for (let k = 0; k < o.n; k++) {
    // Spread evenly (a spiral over the ball), each a little off its place.
    const y = desde + (1 - desde) * ((k + 0.5) / o.n);
    const a = k * 2.399963 + 6.28 * h01(k, 1, o.semilla) * 0.25;
    const rr = Math.sqrt(Math.max(0, 1 - y * y));
    const dir = v(Math.cos(a) * rr, y, Math.sin(a) * rr);
    const hondo = 0.72 + 0.34 * h01(k, 2, o.semilla);
    const p = v(c.x + dir.x * r.x * hondo, c.y + dir.y * r.y * hondo, c.z + dir.z * r.z * hondo);
    const fuera = v(dir.x / r.x, dir.y / r.y, dir.z / r.z).normalize();
    const n = fuera
      .clone()
      .lerp(ARRIBA, o.plano)
      .add(v(h01(k, 3, o.semilla) - 0.5, h01(k, 4, o.semilla) - 0.5, h01(k, 5, o.semilla) - 0.5).multiplyScalar(0.7))
      .normalize();
    // In shade low and deep in the crown, in the sun on top and outside.
    const tono = (0.5 + 0.42 * (dir.y * 0.5 + 0.5)) * (0.62 + 0.38 * hondo) * (0.85 + 0.35 * h01(k, 6, o.semilla));
    carta(m, p, n, h01(k, 7, o.semilla) * 6.28, o.tam * (0.75 + 0.5 * h01(k, 8, o.semilla)), o.col.clone().multiplyScalar(tono * 1.2), fuera.clone().lerp(ARRIBA, 0.4).normalize(), h01(k, 9, o.semilla));
  }
}

const CORTEZA = hex(0x6b5a48);

// --- Umbrella acacia: a short trunk that forks low into a few limbs, each fanning out under its flat layer of leaves. ---
function acacia(s: number): Malla {
  const m = new Malla();
  const hoja = hex(0x6d7a34);
  const horca = v(0.03, 0.5, 0.01);
  tubo(m, [v(0, -0.02, 0), ...curva(v(0, 0.035, 0), horca, 4, 0.05, s)], [0.058, 0.036, 0.034, 0.031, 0.028, 0.025], CORTEZA, { lados: 8, semilla: s, lobulos: 4 });
  const capas: [number, number, number, number][] = [
    [0.02, 0.9, 0.0, 0.34],
    [-0.26, 0.86, 0.14, 0.24],
    [0.27, 0.87, -0.12, 0.26],
    [0.05, 0.85, -0.3, 0.2],
  ];
  capas.forEach(([x, y, z, r], i) => {
    const pie = v(x * 0.5, y - 0.12, z * 0.5);
    tubo(m, curva(horca, pie, 3, 0.1, s + i * 11, 0.06), [0.019, 0.016, 0.014, 0.012], CORTEZA, { lados: 6, semilla: s + i });
    const K = 5;
    for (let k = 0; k < K; k++) {
      const a = (k / K) * Math.PI * 2 + h01(i, k, s) * 1.1;
      const d = r * (0.45 + 0.25 * h01(k, i, s + 3));
      const fin = v(x + Math.cos(a) * d, y - 0.025, z + Math.sin(a) * d);
      tubo(m, curva(pie, fin, 3, 0.12, s + i * 31 + k, 0.1), [0.011, 0.008, 0.006, 0.004], CORTEZA, { lados: 4, semilla: s + k });
      // Twigs out to the layer's rim.
      for (let q = 0; q < 2; q++) {
        const a2 = a + (q ? 0.55 : -0.5) + 0.3 * (h01(k, q, s + 5) - 0.5);
        const fin2 = v(x + Math.cos(a2) * r * 0.9, y - 0.01 + 0.02 * h01(q, k, s + 6), z + Math.sin(a2) * r * 0.9);
        tubo(m, curva(fin, fin2, 2, 0.1, s + k * 7 + q, 0.05), [0.004, 0.003, 0.0015], CORTEZA, { lados: 3, semilla: s + q });
      }
    }
    // Its layer of leaves: flat, a little domed, thin; with a ragged rim that droops.
    const n = Math.round(230 * (r / 0.3) ** 2);
    for (let k = 0; k < n; k++) {
      const d = Math.sqrt((k + 0.5) / n) * r * 1.04;
      const a = k * 2.399963 + h01(k, i, s + 8);
      const borde = d / r;
      const p = v(x + Math.cos(a) * d, y + 0.035 * (1 - borde * borde) - 0.02 * borde * borde * borde + 0.03 * (h01(k, i, s + 9) - 0.5), z + Math.sin(a) * d);
      const n0 = v(Math.cos(a) * borde * borde * 0.9 + 0.5 * (h01(k, 1, s + i) - 0.5), 1, Math.sin(a) * borde * borde * 0.9 + 0.5 * (h01(k, 2, s + i) - 0.5)).normalize();
      const tono = (0.8 + 0.4 * h01(k, 3, s + i)) * (1 - 0.3 * borde);
      carta(m, p, n0, h01(k, 4, s + i) * 6.28, 0.058 + 0.034 * h01(k, 5, s + i), hoja.clone().multiplyScalar(tono * 0.92), v(Math.cos(a) * borde * 0.5, 1, Math.sin(a) * borde * 0.5).normalize(), h01(k, 6, s + i * 13));
    }
  });
  return m;
}

/** A broad-leaved tree: a trunk, a limb to each lobe of its crown and boughs inside it; leaves all over each lobe. */
function frondoso(s: number, o: { tronco: THREE.Color; hoja: THREE.Color; horca: V; radio: number; lobulos: readonly (readonly [number, number, number, number, number])[]; cartas: number; tam: number }): Malla {
  const m = new Malla();
  const R = o.radio;
  tubo(m, [v(0, -0.02, 0), ...curva(v(0, 0.035, 0), o.horca, 4, 0.06, s)], [R * 1.7, R * 1.08, R, R * 0.92, R * 0.84, R * 0.74], o.tronco, { lados: 8, semilla: s, lobulos: 5 });
  o.lobulos.forEach(([x, y, z, r, ry], i) => {
    const c = v(x, y, z);
    const pie = v(x * 0.75, y - ry * 0.55, z * 0.75);
    tubo(m, curva(o.horca, pie, 3, 0.1, s + i * 11, 0.05), [R * 0.52, R * 0.42, R * 0.34, R * 0.26], o.tronco, { lados: 6, semilla: s + i });
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + h01(i, k, s) * 2;
      const fin = v(x + Math.cos(a) * r * 0.55, y + ry * (0.1 + 0.4 * h01(k, i, s + 2)), z + Math.sin(a) * r * 0.55);
      tubo(m, curva(pie, fin, 2, 0.12, s + i * 31 + k), [R * 0.22, R * 0.14, R * 0.06], o.tronco, { lados: 4, semilla: s + k });
    }
    corazon(m, c, v(r * 0.6, ry * 0.6, r * 0.6), o.hoja, s + i);
    // (Underneath too: the crown is looked at from below.)
    follaje(m, c, v(r, ry, r), { n: Math.round(o.cartas * (r / 0.25) ** 2), tam: o.tam, plano: 0.2, col: o.hoja, semilla: s + i * 53, desde: -0.94 });
  });
  return m;
}
const ribera = (s: number): Malla =>
  frondoso(s, {
    tronco: hex(0x8a7a58),
    hoja: hex(0x4f6f2c),
    horca: v(-0.02, 0.4, 0.02),
    radio: 0.036,
    lobulos: [
      [0, 0.74, 0, 0.3, 0.24],
      [-0.24, 0.62, 0.1, 0.22, 0.18],
      [0.23, 0.64, -0.08, 0.24, 0.19],
      [0.04, 0.6, 0.25, 0.2, 0.16],
      [-0.06, 0.63, -0.25, 0.2, 0.17],
    ],
    cartas: 250,
    tam: 0.082,
  });
const montano = (s: number): Malla =>
  frondoso(s, {
    tronco: hex(0x5a4a3a),
    hoja: hex(0x3d5a2c),
    horca: v(0, 0.36, 0),
    radio: 0.026,
    lobulos: [
      [0, 0.66, 0, 0.26, 0.33],
      [0.12, 0.5, 0.08, 0.2, 0.2],
      [-0.13, 0.52, -0.06, 0.19, 0.19],
    ],
    cartas: 270,
    tam: 0.08,
  });

/** A bush: a few stems from the ground and three mounds of leaves. */
function arbusto(s: number): Malla {
  const m = new Malla();
  const hoja = hex(0x6f7a3c);
  const lobulos: [number, number, number, number, number][] = [
    [0, 0.5, 0, 0.62, 0.5],
    [0.4, 0.36, 0.2, 0.42, 0.34],
    [-0.36, 0.33, -0.25, 0.4, 0.32],
  ];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + h01(k, 1, s);
    const d = 0.25 + 0.3 * h01(k, 2, s);
    tubo(m, curva(v(Math.cos(a) * 0.05, -0.02, Math.sin(a) * 0.05), v(Math.cos(a) * d, 0.35 + 0.3 * h01(k, 3, s), Math.sin(a) * d), 3, 0.1, s + k, 0.05), [0.026, 0.02, 0.014, 0.007], hex(0x66594a), { lados: 4, semilla: s + k });
  }
  lobulos.forEach(([x, y, z, r, ry], i) => {
    corazon(m, v(x, y, z), v(r * 0.66, ry * 0.66, r * 0.66), hoja, s + i);
    follaje(m, v(x, y, z), v(r, ry, r), { n: Math.round(230 * (r / 0.5) ** 2), tam: 0.15, plano: 0.2, col: hoja, semilla: s + i * 53, desde: -0.75 });
  });
  return m;
}

/** A baobab: a fluted bottle of a trunk, stubby limbs that fork at once, and small tufts of leaves at their ends. */
function baobab(s: number): Malla {
  const m = new Malla();
  const piel = hex(0x8c7d70);
  const hoja = hex(0x66783a);
  tubo(m, [v(0, -0.02, 0), v(0, 0.04, 0), v(0.004, 0.16, 0.003), v(0, 0.3, 0), v(-0.004, 0.44, 0.002), v(0, 0.56, 0)], [0.25, 0.205, 0.2, 0.18, 0.15, 0.1], piel, { lados: 14, semilla: s, lobulos: 5, estrias: [7, 0.16] });
  const ramas = (cima: V, fin: V, c: V, r: number, sem: number): void => {
    tubo(m, curva(cima, fin, 3, 0.12, sem, 0.08), [0.052, 0.04, 0.028, 0.018], piel, { lados: 6, semilla: sem });
    for (let q = 0; q < 3; q++) {
      const a = (q / 3) * Math.PI * 2 + h01(q, 1, sem) * 2;
      const f2 = v(c.x + Math.cos(a) * r * 0.6, c.y + 0.03 * (h01(q, 2, sem) - 0.3), c.z + Math.sin(a) * r * 0.6);
      tubo(m, curva(fin, f2, 2, 0.15, sem + q, 0.08), [0.017, 0.011, 0.004], piel, { lados: 4, semilla: sem + q });
    }
    follaje(m, c, v(r, r * 0.55, r), { n: 26, tam: 0.062, plano: 0.35, col: hoja, semilla: sem * 3 + 1, desde: -0.3 });
  };
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.2;
    const r = 0.26 + 0.1 * h01(k, 2, 70);
    const y = 0.78 + 0.14 * h01(k, 3, 70);
    ramas(v(Math.cos(a) * 0.06, 0.54, Math.sin(a) * 0.06), v(Math.cos(a) * r, y, Math.sin(a) * r), v(Math.cos(a) * r * 1.05, y + 0.04, Math.sin(a) * r * 1.05), 0.13, s + k * 7);
  }
  ramas(v(0, 0.55, 0), v(0.01, 0.88, -0.01), v(0, 0.93, 0), 0.15, s + 91);
  return m;
}

/** A candelabra euphorbia: ribbed green arms that leave the trunk outwards and turn straight up. */
function euforbia(s: number): Malla {
  const m = new Malla();
  const verde = hex(0x5c7a44);
  const claro = hex(0x7a9450);
  tubo(m, [v(0, -0.02, 0), ...curva(v(0, 0.03, 0), v(0, 0.38, 0), 3, 0.03, s)], [0.06, 0.037, 0.035, 0.033, 0.031], hex(0x74684f), { lados: 8, semilla: s, lobulos: 4 });
  const brazo = (de: V, codo: V, cima: V, r: number, sem: number): void => {
    // Out from the trunk, round its elbow and straight up: a smooth line through the three.
    const linea = new THREE.CatmullRomCurve3([de, de.clone().lerp(codo, 0.55).setY(de.y + (codo.y - de.y) * 0.25), codo.clone().setY(codo.y - (codo.y - de.y) * 0.1), codo.clone().lerp(cima, 0.3), cima], false, "centripetal").getPoints(9);
    const pts = [...linea, cima.clone().setY(cima.y + r * 0.9)];
    tubo(m, pts, pts.map((_, i) => (i === pts.length - 1 ? r * 0.25 : r * (1.06 - 0.16 * (i / (pts.length - 1))))), verde, { lados: 10, semilla: sem, estrias: [5, 0.42], punta: claro });
  };
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2;
    const r = 0.1 + 0.16 * h01(k, 4, 80);
    const codo = v(Math.cos(a) * r, 0.42 + 0.08 * h01(k, 5, 80), Math.sin(a) * r);
    const cima = v(codo.x * 1.12, 0.78 + 0.2 * h01(k, 6, 80), codo.z * 1.12);
    brazo(v(0, 0.36, 0), codo, cima, 0.021, s + k);
    // A younger arm off it, shorter.
    if (h01(k, 7, s) < 0.7) {
      const a2 = a + (h01(k, 8, s) < 0.5 ? 0.9 : -0.9);
      const de = codo.clone().lerp(cima, 0.25);
      const codo2 = v(de.x + Math.cos(a2) * 0.07, de.y + 0.05, de.z + Math.sin(a2) * 0.07);
      brazo(de, codo2, v(codo2.x * 1.03, Math.min(0.97, cima.y - 0.04 - 0.1 * h01(k, 9, s)), codo2.z * 1.03), 0.017, s + k + 40);
    }
  }
  brazo(v(0, 0.34, 0), v(0, 0.5, 0), v(0, 0.96, 0), 0.022, s + 99);
  return m;
}

/** A palm: a ringed trunk that leans, and a crown of arched fronds, each with its leaflets hanging to both sides. */
function palmera(s: number): Malla {
  const m = new Malla();
  const tronco = hex(0x7a6a55);
  const hoja = hex(0x5f7a2e);
  const cima = v(0.1, 0.86, 0.02);
  const eje = [v(0, -0.02, 0), v(0, 0.03, 0), ...curva(v(0.005, 0.1, 0), cima, 9, 0.035, s).slice(0, -1), cima];
  tubo(m, eje, eje.map((_, i) => (i === 0 ? 0.03 : 0.0195 - 0.0055 * (i / (eje.length - 1)))), tronco, { lados: 7, semilla: s, lobulos: 3, anillos: true });
  // The boss of old leaf bases under the crown.
  tubo(m, [cima.clone().setY(cima.y - 0.03), cima, cima.clone().setY(cima.y + 0.025)], [0.016, 0.026, 0.008], hex(0x6a5c40), { lados: 7, semilla: s + 1 });
  const N = 13;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 + 0.3 + 0.3 * (h01(k, 1, s) - 0.5);
    // Young fronds stand up in the middle, old ones hang.
    const edad = h01(k, 2, s);
    const sube = 0.16 - 0.17 * edad;
    const largo = 0.3 + 0.08 * h01(k, 3, s);
    const S = 7;
    const raquis: V[] = [];
    for (let i = 0; i <= S; i++) {
      const t = i / S;
      raquis.push(v(cima.x + Math.cos(a) * largo * t, cima.y + 0.02 + sube * Math.sin(t * Math.PI * 0.9) - (0.1 + 0.14 * edad) * t * t, cima.z + Math.sin(a) * largo * t));
    }
    tubo(m, raquis, raquis.map((_, i) => 0.0035 * (1 - (i / S) * 0.75)), hex(0x8a8a4a), { lados: 3, semilla: s + k });
    const lado = v(-Math.sin(a), 0, Math.cos(a));
    for (let i = 0; i < S; i++)
      for (let q = 0; q < 3; q++) {
        const t = (i + (q + 0.5) / 3) / S;
        const p = raquis[i]!.clone().lerp(raquis[i + 1]!, (q + 0.5) / 3);
        const adelante = raquis[i + 1]!.clone().sub(raquis[i]!).normalize();
        const l = 0.085 * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) + 0.012;
        for (const sg of [-1, 1]) {
          // Each leaflet: a thin blade out to its side, a little forward, its tip hanging.
          const fuera = lado.clone().multiplyScalar(sg).addScaledVector(adelante, 0.45).normalize();
          const fin = p
            .clone()
            .addScaledVector(fuera, l)
            .addScaledVector(ARRIBA, -l * (0.35 + 0.3 * edad));
          const w = adelante.clone().multiplyScalar(0.0075);
          const tono = hoja.clone().multiplyScalar((0.85 + 0.4 * h01(i * 3 + q, k, s + 5)) * (1 - 0.3 * edad));
          const nn = v(fuera.x * 0.3, 1, fuera.z * 0.3).normalize();
          m.vert(p.clone().sub(w), nn, tono, 2);
          m.vert(p.clone().add(w), nn, tono, 2);
          m.vert(fin, nn, tono.clone().multiplyScalar(1.15), 2);
        }
      }
  }
  return m;
}

const HACE: Record<string, (s: number) => Malla> = { acacia, ribera, palmera, baobab, euforbia, montano, arbusto };
/** How many different trees of each species there are up close. */
export const VARIANTES = 2;

/** The detailed mesh of a species (`variante`: 0 … VARIANTES − 1). */
export function mallaDetalle(especie: string, variante: number): THREE.BufferGeometry {
  const hace = HACE[especie];
  if (!hace) throw new Error(`sabana: la especie ${especie} no tiene malla de cerca`);
  return hace(100 + variante * 977).geometria();
}
