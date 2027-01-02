import * as THREE from "three";
import { ARBOL, CAVERNA, POZAS } from "@modules/oasis/data/oasis";
import { alturaRoca, bordePoza, falda, orilla, pozaEn, radioPared, repartir, ruido, suelo, techo, travertino } from "@modules/oasis/domain/caverna";
import { luzEn, materialRoca } from "./oasis-luz";

/**
 * LA ROCA DEL OASIS: el suelo (con las terrazas de travertino más finas), la pared y la bóveda, las estalactitas y las
 * columnas; todo sale de modules/oasis/domain/caverna.ts, con su luz ya puesta en los vértices.
 */
const _c = new THREE.Color();
const _l = new THREE.Color();
const _n = new THREE.Vector3();

const ROCA = new THREE.Color(0x8d87a0);
const ROCA_OSCURA = new THREE.Color(0x5a5670);
const MUSGO = new THREE.Color(0x5f8a3c);
const MUSGO_CLARO = new THREE.Color(0x9ab84a);
const ARENA = new THREE.Color(0xb9b59a);
const FONDO = new THREE.Color(0x3a3630);
const LIQUEN = new THREE.Color(0xd8a82c);
const MICELIO = new THREE.Color(0x9a86d8);
const TERRACOTA = new THREE.Color(0x8a5a30);
const CREMA = new THREE.Color(0xe9cf9e);
const ORO = new THREE.Color(0xffa938);

/** The ground's own colour at a point (before its light). */
function tinte(x: number, z: number, y: number, ny: number): void {
  const n = ruido(x / 9, z / 9);
  _c.copy(ROCA).lerp(ROCA_OSCURA, n);
  const e = orilla(x, z);
  if (y < 0) {
    // Dark stones, with yellow and violet films in patches (the plate of the deep).
    _c.lerp(FONDO, Math.min(1, -y / 5) * 0.85);
    _c.lerp(LIQUEN, 0.6 * Math.max(0, ruido(x / 13 + 70, z / 13) * 2.4 - 1.5));
    _c.lerp(MICELIO, 0.6 * Math.max(0, ruido(x / 15, z / 15 + 50) * 2.4 - 1.5));
  }
  else {
    // Moss wherever it is flat, paler on the shore's sand.
    const plano = Math.max(0, Math.min(1, (ny - 0.72) / 0.2));
    _c.lerp(ruido(x / 31 + 5, z / 31) > 0.45 ? MUSGO : MUSGO_CLARO, plano * (0.5 + 0.5 * n));
    if (e < 1.1) _c.lerp(ARENA, 1 - Math.max(0, (e - 1) / 0.1));
  }
  const t = travertino(x, z);
  const p = pozaEn(x, z);
  if (p) _c.set(0x9fe3d6);
  if (t.falda > 0) _c.lerp(CREMA, t.falda);
  // (the terraces themselves are drawn over this: `terrazas`)
}

/** A square of floor from (x0, z0), `n` cells of `paso` m a side; a cell is left out where `vale` says no. */
function losa(x0: number, z0: number, n: number, paso: number, vale: (x: number, z: number) => boolean): THREE.BufferGeometry | undefined {
  const m = n + 1;
  const e = paso * 0.5;
  const dentro = new Uint8Array(n * n);
  const usa = new Uint8Array(m * m);
  let alguna = false;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      if (vale(x0 + (i + 0.5) * paso, z0 + (j + 0.5) * paso)) {
        dentro[j * n + i] = 1;
        usa[j * m + i] = usa[j * m + i + 1] = usa[(j + 1) * m + i] = usa[(j + 1) * m + i + 1] = 1;
        alguna = true;
      }
  if (!alguna) return undefined;
  const pos: number[] = [];
  const col: number[] = [];
  const indice = new Int32Array(m * m).fill(-1);
  for (let j = 0; j < m; j++)
    for (let i = 0; i < m; i++) {
      if (!usa[j * m + i]) continue;
      const x = x0 + i * paso;
      const z = z0 + j * paso;
      const y = alturaRoca(x, z);
      _n.set(alturaRoca(x - e, z) - alturaRoca(x + e, z), 2 * e, alturaRoca(x, z - e) - alturaRoca(x, z + e)).normalize();
      tinte(x, z, y, _n.y);
      luzEn(x, y, z, _n.x, _n.y, _n.z, _l);
      indice[j * m + i] = pos.length / 3;
      // (under the terraces' own stone, out of its way)
      pos.push(x, y - (travertino(x, z).falda > 0 && !pozaEn(x, z) ? 2.4 : 0), z);
      col.push(_c.r * _l.r, _c.g * _l.g, _c.b * _l.b);
    }
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (!dentro[j * n + i]) continue;
      const a = indice[j * m + i]!;
      const b = indice[j * m + i + 1]!;
      const c = indice[(j + 1) * m + i]!;
      const d = indice[(j + 1) * m + i + 1]!;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** Where the floor is drawn finer: the terraces. */
const FINO = { x0: -292, z0: -10, lado: 336, paso: 2.8 } as const;

export function sueloOasis(mat: THREE.Material): THREE.Group {
  const root = new THREE.Group();
  root.name = "suelo";
  const pon = (g: THREE.BufferGeometry | undefined): void => {
    if (g) root.add(new THREE.Mesh(g, mat));
  };
  const enFino = (x: number, z: number, m: number): boolean => x > FINO.x0 + m && x < FINO.x0 + FINO.lado - m && z > FINO.z0 + m && z < FINO.z0 + FINO.lado - m;
  // In squares, so what is behind her is not drawn.
  const PASO = 4.4;
  const N = 38;
  const R = CAVERNA.radio + 50;
  for (let z0 = -R; z0 < R; z0 += N * PASO)
    for (let x0 = -R; x0 < R; x0 += N * PASO) pon(losa(x0, z0, N, PASO, (x, z) => !enFino(x, z, PASO) && Math.hypot(x, z) < radioPared(Math.atan2(z, x)) + 9));
  const M = Math.round(FINO.lado / FINO.paso / 4);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) pon(losa(FINO.x0 + i * M * FINO.paso, FINO.z0 + j * M * FINO.paso, M, FINO.paso, () => true));
  return root;
}

/** The wall and the vault, one shell: up the wall, then in to the middle. */
export function bovedaOasis(mat: THREE.Material): THREE.Group {
  const root = new THREE.Group();
  root.name = "boveda";
  const A = 192;
  const PARED = 9;
  const DOMO = 30;
  const filas = PARED + DOMO;
  const punto = (i: number, j: number, out: THREE.Vector3): THREE.Vector3 => {
    const a = (i / A) * Math.PI * 2;
    const R = radioPared(a);
    if (j <= PARED) {
      const k = j / PARED;
      const y = -8 + (techo(Math.cos(a) * R, Math.sin(a) * R) + 8) * k;
      // Fluted like a curtain of flowstone, and bulging at mid height.
      const w = R - 9 * Math.sin(k * Math.PI) * (0.4 + ruido(a * 22, y / 19)) - 5 * ruido(a * 60, y / 60);
      return out.set(Math.cos(a) * w, y, Math.sin(a) * w);
    }
    const k = 1 - ((j - PARED) / DOMO) ** 1.15;
    const r = R * Math.max(0.0005, k);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    return out.set(x, techo(x, z) - 9 * ruido(x / 21, z / 21) * (1 - k ** 8), z);
  };
  const pos = new Float32Array((A + 1) * (filas + 1) * 3);
  const col = new Float32Array(pos.length);
  const p = new THREE.Vector3();
  const u = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let j = 0; j <= filas; j++)
    for (let i = 0; i <= A; i++) {
      punto(i % A, j, p);
      punto((i + 1) % A, j, u).sub(p);
      punto(i % A, j < filas ? j + 1 : j - 1, v).sub(p);
      if (j === filas) v.negate();
      _n.crossVectors(v, u).normalize();
      // (inwards)
      if (_n.dot(p) > 0 && j <= PARED) _n.negate();
      if (_n.y > 0 && j > PARED) _n.negate();
      const n = ruido(p.x / 26 + p.y / 30, p.z / 26 - p.y / 41);
      _c.copy(ROCA).lerp(ROCA_OSCURA, n);
      // Moss hangs down the wall where it is wet.
      if (j < PARED) _c.lerp(MUSGO, 0.55 * Math.max(0, ruido(i / 4, j / 6 + 3) * 1.8 - 0.8));
      luzEn(p.x, p.y, p.z, _n.x, _n.y, _n.z, _l);
      const o = (j * (A + 1) + i) * 3;
      pos.set([p.x, p.y, p.z], o);
      col.set([_c.r * _l.r, _c.g * _l.g, _c.b * _l.b], o);
    }
  // In eight slices, so what is behind her is not drawn.
  const T = A / 8;
  const atP = new THREE.BufferAttribute(pos, 3);
  const atC = new THREE.BufferAttribute(col, 3);
  for (let s = 0; s < 8; s++) {
    const idx: number[] = [];
    for (let j = 0; j < filas; j++)
      for (let i = s * T; i < (s + 1) * T; i++) {
        const a = j * (A + 1) + i;
        const b = a + 1;
        const c = a + A + 1;
        idx.push(a, b, c, b, c + 1, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", atP);
    g.setAttribute("color", atC);
    g.setIndex(idx);
    // (its own bounds: the corners are shared by the eight)
    const caja = new THREE.Box3();
    for (const k of idx) caja.expandByPoint(p.fromBufferAttribute(atP, k));
    g.boundingBox = caja;
    g.boundingSphere = caja.getBoundingSphere(new THREE.Sphere());
    root.add(new THREE.Mesh(g, mat));
  }
  return root;
}

/** A spike of dripstone, 1 m long hanging from y 0: lumps one under another, thinner to its drip. */
function gota(lados = 9): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.1, 0.1, 1, lados, 15).translate(0, -0.5, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const y = -p.getY(i);
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const bulto = 0.8 + 0.28 * Math.abs(Math.sin(y * 21 + 0.5));
    const k = ((1 - y) ** 0.8 * bulto + 0.9 * Math.max(0, 0.12 - y) * 5) * (0.84 + 0.16 * Math.cos(a * 4 + y * 6)) + 0.03;
    p.setXYZ(i, p.getX(i) * k, -y, p.getZ(i) * k);
    c.fill((0.6 + 0.5 * (bulto - 0.8) * 3.5) * (0.8 + 0.35 * y), i * 3, i * 3 + 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}

/**
 * THE TERRACES' STONE: round each pool its rim, a curtain of drips under it and the little basins below, drawn ring by ring
 * so the edge is a clean curve; gold where the hot water spills (the plate).
 */
function terrazas(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const N = 168;
  // How far out each ring is from the rim: close together where it drops.
  const F = [-2.6, -1.5, -0.9, -0.35, 0.05, 0.3, 0.7, 1.1, 1.7, 2.6, 3.6, 4.1, 4.7, 5.6, 6.6, 7.1, 7.7, 8.6, 9.6, 10.1, 10.7, 12, 14, 17, 21];
  for (const p of POZAS) {
    const o = pos.length / 3;
    F.forEach((f, j) => {
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        // Drips: the curtain is fluted.
        const gotea = f > 0 && f < 1.8 ? 0.34 * Math.abs(Math.sin(a * 41 + p.x)) + 0.2 * Math.sin(a * 23) : 0;
        const r = bordePoza(p, a) + f + gotea;
        const x = p.x + ca * r;
        const z = p.z + sa * r;
        const otro = pozaEn(x, z);
        let y = f < -2 ? p.alto - 1.1 : f < -0.6 ? p.alto - 0.35 : f <= 0.3 ? p.alto + 0.1 : falda(p, f);
        const suya = Math.abs(alturaRoca(x, z) - falda(p, Math.max(0, f))) < 0.4;
        // Where another's stone or the hill is higher it goes under it.
        if (f > 0.3 && !suya) y = Math.min(y, alturaRoca(x, z) - 0.7);
        if (otro && otro !== p) y = Math.min(y, otro.alto - 1.4);
        if (f > 13) y -= (f - 13) * 0.16;
        pos.push(x, y, z);
        const g = ruido(a * 30 + p.x, f * 0.5);
        const cae = f > 0.2 && (f < 1.8 || [4.1, 7.1, 10.1].some((q) => Math.abs(f - q) < 0.7));
        _c.copy(CREMA).lerp(TERRACOTA, Math.min(0.85, Math.max(0, f) * 0.05 + 0.5 * g));
        luzEn(x, y, z, ca * 0.6, 0.6, sa * 0.6, _l);
        // Rims and falls of stone glow like embers; the colour of the hot water shows through in places.
        const oro = f < 0.5 && f > -1.2 ? 0.95 : cae ? 0.34 + 0.5 * g : 0.06;
        col.push(_c.r * _l.r * 0.8 + ORO.r * oro, _c.g * _l.g * 0.8 + ORO.g * oro, _c.b * _l.b * 0.8 + ORO.b * oro);
        if (i && j) {
          const k = o + j * (N + 1) + i;
          idx.push(k, k - N - 1, k - 1, k - 1, k - N - 1, k - N - 2);
        }
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** Where the dragon's round goes by, the vault is left clear of what hangs (modules/oasis/data/dragon.ts). */
export const bajoLaRonda = (x: number, z: number): boolean => Math.abs(Math.hypot(x, z) - 250) < 52;

const BRILLA_HONDO = [0xffd070, 0x55e8e0, 0xf0e0a0].map((c) => new THREE.Color(c));
/** Stalactites all over the vault, stalagmites under some, and columns where they met. */
export function gotasOasis(mat: THREE.Material): THREE.Group {
  const root = new THREE.Group();
  root.name = "gotas";
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const boca = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
  const cuelgan: { x: number; y: number; z: number; l: number; w: number; arriba: boolean }[] = [];
  for (const s of repartir(620, 5, (x, z) => ruido(x / 45, z / 45 + 7) > 0.45 && Math.hypot(x - ARBOL.x, z - ARBOL.z) > 70)) {
    const l = (14 + 66 * s.k ** 2.2) * (bajoLaRonda(s.x, s.z) ? 0.3 : 1);
    cuelgan.push({ x: s.x, y: techo(s.x, s.z) + 2, z: s.z, l, w: 26 + l * 0.9, arriba: false });
  }
  for (const s of repartir(150, 8, (x, z, y) => y > 1 && Math.hypot(x, z) > 400 && !pozaEn(x, z))) cuelgan.push({ x: s.x, y: s.y - 0.6, z: s.z, l: 4 + 20 * s.k ** 2, w: 18 + 26 * s.k, arriba: true });
  // Under the water too, and those shine (the plate of the deep).
  for (const s of repartir(60, 21, (x, z, y) => y < -6 && orilla(x, z) < 0.9)) {
    // (in clusters: a tall one and its children)
    for (let i = 0; i < 6; i++) {
      const x = s.x + Math.cos(i * 2.4) * (i ? 1.6 + i * 0.5 : 0);
      const z = s.z + Math.sin(i * 2.4) * (i ? 1.6 + i * 0.5 : 0);
      const l = (2.5 + (-s.y - 4) * 0.75 * s.k) * (i ? 0.62 / (1 + i * 0.22) : 1);
      cuelgan.push({ x, y: (suelo(x, z) ?? s.y) - 0.4, z, l, w: 9 + l * 1.1, arriba: true });
    }
  }
  const mesh = new THREE.InstancedMesh(gota(), mat, cuelgan.length);
  cuelgan.forEach((c, i) => {
    m4.compose(new THREE.Vector3(c.x, c.y, c.z), c.arriba ? boca : q.identity(), new THREE.Vector3(c.w, c.l, c.w));
    mesh.setMatrixAt(i, m4);
    luzEn(c.x, c.y + (c.arriba ? 1 : -c.l * 0.6), c.z, 0, 0, 0, _l);
    _c.copy(ROCA).multiply(_l);
    if (c.y < -1) _c.lerp(BRILLA_HONDO[Math.floor(i / 6) % 3]!, 0.55);
    mesh.setColorAt(i, _c);
  });
  mesh.frustumCulled = false;
  // Six great columns, from the floor to the vault.
  const col = new THREE.InstancedMesh(columna(), mat, 7);
  [
    [-430, -330], [330, -410], [-505, 130], [-300, 420], [330, 430], [-90, 545], [-470, -110],
  ].forEach(([x, z], i) => {
    const y = suelo(x!, z!) ?? 0;
    const h = techo(x!, z!) - y + 6;
    m4.compose(new THREE.Vector3(x!, y - 2, z!), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i), new THREE.Vector3(17 + (i % 3) * 5, h, 17 + (i % 3) * 5));
    col.setMatrixAt(i, m4);
    luzEn(x!, y + h * 0.4, z!, 0, 0, 0, _l);
    col.setColorAt(i, _c.copy(ROCA).multiply(_l));
  });
  col.frustumCulled = false;
  root.add(mesh, col);
  return root;
}
/** A column 1 m high and about 1 m of radius: wide at both ends, waisted and fluted. */
function columna(): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(1, 1, 1, 14, 16).translate(0, 0.5, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const surco = 0.86 + 0.14 * Math.cos(a * 7);
    const k = (0.5 + 1.5 * Math.abs(y - 0.45) ** 2.2 * 2.4 + 0.08 * Math.sin(y * 40)) * surco;
    p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);
    c.fill(0.45 + 0.65 * (surco - 0.72) * 3.2, i * 3, i * 3 + 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}

export const rocaOasis = (): THREE.Group => {
  const mat = materialRoca();
  const root = new THREE.Group();
  root.name = "roca";
  root.add(sueloOasis(mat), new THREE.Mesh(terrazas(), materialRoca(THREE.DoubleSide)), bovedaOasis(materialRoca(THREE.DoubleSide)), gotasOasis(mat));
  return root;
};
