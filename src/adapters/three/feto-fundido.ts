import * as THREE from "three";
import type { Hueso, Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Pose } from "@modules/fauna/data/morfologia/gestos";

/**
 * UN CUERPO BLANDO de una sola piel, fundido sobre el esqueleto de una especie de la librería de morfología: para lo que
 * aún se está formando (los embriones y fetos del lago del Comandante). Cada hueso es una forma redondeada; todas se
 * funden en un campo de distancias y de él sale la superficie (redes de superficie, en una rejilla pequeña). Los colores
 * de la especie van apareciendo en los vértices con su pigmento.
 */
/** What a young one does not have yet: tusks, horn, mane, tail tuft; and what does not show with its mouth shut. */
const SIN = /^(brillo|lengua|boca|colmillo|cuerno|melena|mechon|arrugas|panza|cerdas|rizo|mama|labio|espolon)/;
/** What is only colour on the skin, not shape. */
const PINTA = /^(mancha|escama|calcetin|pecho|oreja-dentro|lagrima|cola-negra|cola-blanca|parpado)/;

interface Pieza {
  readonly inv: THREE.Matrix4;
  readonly lo: THREE.Vector3;
  readonly hi: THREE.Vector3;
  readonly h: THREE.Vector3;
  readonly r: number;
  readonly pinta: boolean;
  readonly ojo: boolean;
  readonly color: THREE.Color;
}

const PIEL = new THREE.Color(0xe79a86);
const OJO = new THREE.Color(0x1a1016);

/** `pigmento`: 0 its skin still bare … 1 its species' colours. The body comes centred, its farthest point at 1. */
export function fundirFeto(m: Morfologia, esqueleto: readonly Hueso[], pose: Pose, pigmento: number, celdas = 44): THREE.BufferGeometry {
  const mundo = new Map<string, THREE.Matrix4>();
  const piezas: Pieza[] = [];
  const e = new THREE.Euler();
  const uno = new THREE.Vector3(1, 1, 1);
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  const quieto = new Set<string>();
  for (const h of esqueleto) {
    const g = pose.giro[h.id];
    e.set(h.reposo[0] + (g?.[0] ?? 0), h.reposo[1] + (g?.[1] ?? 0), h.reposo[2] + (g?.[2] ?? 0));
    const M = new THREE.Matrix4().compose(new THREE.Vector3(...h.en), new THREE.Quaternion().setFromEuler(e), uno);
    if (h.padre) M.premultiply(mundo.get(h.padre)!);
    mundo.set(h.id, M);
    if (SIN.test(h.id) || (h.padre && quieto.has(h.padre))) {
      quieto.add(h.id);
      continue;
    }
    const pinta = PINTA.test(h.id);
    if (pinta && pigmento < 0.05) continue;
    const c = M.clone().multiply(new THREE.Matrix4().makeTranslation(...h.centro));
    const mitad = new THREE.Vector3(...h.tam).multiplyScalar(0.5);
    // (a block's corners rounded away, it looks thinner than it is)
    const menor = Math.min(mitad.x, mitad.y, mitad.z);
    if (menor < 0.0015) mitad.max(new THREE.Vector3(0.0015, 0.0015, 0.0015));
    const r = Math.max(0.0015, menor) * 0.96;
    const a = c.elements;
    const ext = new THREE.Vector3(
      Math.abs(a[0]!) * mitad.x + Math.abs(a[4]!) * mitad.y + Math.abs(a[8]!) * mitad.z,
      Math.abs(a[1]!) * mitad.x + Math.abs(a[5]!) * mitad.y + Math.abs(a[9]!) * mitad.z,
      Math.abs(a[2]!) * mitad.x + Math.abs(a[6]!) * mitad.y + Math.abs(a[10]!) * mitad.z,
    );
    const p = new THREE.Vector3().setFromMatrixPosition(c);
    const pz: Pieza = { inv: c.clone().invert(), lo: p.clone().sub(ext), hi: p.clone().add(ext), h: mitad.clone().subScalar(r), r, pinta, ojo: h.rol === "ojo", color: h.rol === "ojo" ? OJO : new THREE.Color(m.paleta[h.color] ?? 0xe0a090) };
    piezas.push(pz);
    if (!pinta) {
      lo.min(pz.lo);
      hi.max(pz.hi);
    }
  }
  const talla = new THREE.Vector3().subVectors(hi, lo);
  const paso = Math.max(talla.x, talla.y, talla.z) / celdas;
  const K = Math.max(0.022, paso * 1.6);
  lo.addScalar(-2.5 * paso - K * 0.3);
  hi.addScalar(2.5 * paso + K * 0.3);
  const [nx, ny, nz] = (["x", "y", "z"] as const).map((k) => Math.ceil((hi[k] - lo[k]) / paso) + 1) as [number, number, number];
  const F = new Float32Array(nx * ny * nz).fill(1);
  const q = new THREE.Vector3();
  const dist = (p: Pieza, x: number, y: number, z: number): number => {
    q.set(x, y, z).applyMatrix4(p.inv);
    const ax = Math.abs(q.x) - p.h.x;
    const ay = Math.abs(q.y) - p.h.y;
    const az = Math.abs(q.z) - p.h.z;
    return Math.hypot(Math.max(ax, 0), Math.max(ay, 0), Math.max(az, 0)) + Math.min(Math.max(ax, ay, az), 0) - p.r;
  };
  const M = K + 2 * paso;
  for (const p of piezas) {
    if (p.pinta) continue;
    const i0 = Math.max(0, Math.floor((p.lo.x - M - lo.x) / paso));
    const i1 = Math.min(nx - 1, Math.ceil((p.hi.x + M - lo.x) / paso));
    const j0 = Math.max(0, Math.floor((p.lo.y - M - lo.y) / paso));
    const j1 = Math.min(ny - 1, Math.ceil((p.hi.y + M - lo.y) / paso));
    const k0 = Math.max(0, Math.floor((p.lo.z - M - lo.z) / paso));
    const k1 = Math.min(nz - 1, Math.ceil((p.hi.z + M - lo.z) / paso));
    for (let k = k0; k <= k1; k++)
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const n = (k * ny + j) * nx + i;
          const d = dist(p, lo.x + i * paso, lo.y + j * paso, lo.z + k * paso);
          const f = F[n]!;
          const g = K - Math.abs(f - d);
          F[n] = g <= 0 ? Math.min(f, d) : Math.min(f, d) - (g * g) / (4 * K);
        }
  }
  // Surface nets: one point in each cell the skin crosses, a quad on each edge it crosses.
  const cual = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const idx: number[] = [];
  const sal = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const LADOS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const n = (k * ny + j) * nx + i;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let c = 0;
        for (const [a, b] of LADOS) {
          const fa = F[n + sal[a]!]!;
          const fb = F[n + sal[b]!]!;
          if (fa < 0 === fb < 0) continue;
          const t = fa / (fa - fb);
          sx += (a & 1) + ((b & 1) - (a & 1)) * t;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          c++;
        }
        if (!c) continue;
        cual[n] = pos.length / 3;
        pos.push(lo.x + (i + sx / c) * paso, lo.y + (j + sy / c) * paso, lo.z + (k + sz / c) * paso);
      }
  const cara = (a: number, b: number, c: number, d: number, dentro: boolean): void => {
    if (dentro) idx.push(a, b, c, a, c, d);
    else idx.push(a, c, b, a, d, c);
  };
  const [X, Y, Z] = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const n = (k * ny + j) * nx + i;
        const f = F[n]! < 0;
        if (f !== F[n + X]! < 0) cara(cual[n - Y - Z]!, cual[n - Z]!, cual[n]!, cual[n - Y]!, f);
        if (f !== F[n + Y]! < 0) cara(cual[n - X - Z]!, cual[n - X]!, cual[n]!, cual[n - Z]!, f);
        if (f !== F[n + Z]! < 0) cara(cual[n - X - Y]!, cual[n - Y]!, cual[n]!, cual[n - X]!, f);
      }
  // Its colours: of the bones about each point, over the bare skin.
  const col = new Float32Array(pos.length);
  const c = new THREE.Color();
  const suma = new THREE.Color();
  for (let v = 0; v < pos.length; v += 3) {
    let w = 0;
    let ojo = 0;
    suma.setRGB(0, 0, 0);
    const [x, y, z] = [pos[v]!, pos[v + 1]!, pos[v + 2]!];
    for (const p of piezas) {
      const m1 = p.pinta ? 0.012 : 0.05;
      if (x < p.lo.x - m1 || x > p.hi.x + m1 || y < p.lo.y - m1 || y > p.hi.y + m1 || z < p.lo.z - m1 || z > p.hi.z + m1) continue;
      const d = Math.max(0, dist(p, x, y, z));
      if (p.ojo) {
        ojo = Math.max(ojo, 1 - d / 0.012);
        continue;
      }
      const k = p.pinta ? 30 * Math.max(0, 1 - d / 0.01) : 1 / (1e-3 + d * d * 900);
      w += k;
      suma.r += p.color.r * k;
      suma.g += p.color.g * k;
      suma.b += p.color.b * k;
    }
    c.copy(PIEL);
    if (w > 0) c.lerp(suma.multiplyScalar(1 / w), pigmento);
    if (ojo > 0) c.lerp(OJO, Math.min(1, ojo * 1.5) * (1 - 0.6 * pigmento));
    c.toArray(col, v);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeBoundingBox();
  const centro = geo.boundingBox!.getCenter(new THREE.Vector3());
  geo.translate(-centro.x, -centro.y, -centro.z);
  geo.computeBoundingSphere();
  let r = 0;
  const pp = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) r = Math.max(r, Math.hypot(pp.getX(i), pp.getY(i), pp.getZ(i)));
  geo.scale(1 / r, 1 / r, 1 / r);
  geo.computeVertexNormals();
  // Where its cord leaves it: under its belly.
  const vientre = mundo.get("columna-1") ?? mundo.get("columna-0")!;
  const alto = esqueleto.find((h) => h.id === "columna-1")?.tam[1] ?? 0.2;
  geo.userData.ombligo = new THREE.Vector3(0, -alto * 0.45, 0).applyMatrix4(vientre).sub(centro).divideScalar(r);
  return geo;
}
