import * as THREE from "three";
import type { Hueco } from "@modules/lengai/domain/interior-edificio";

/**
 * THE DOORWAYS CUT IN A ROOM'S MODEL. The rooms were modelled as scenes apart, most with their walls whole or their doors
 * shut; here, on loading, each doorway of the building's plan (interior-edificio.ts) is opened through whatever stands in
 * it: a small thing standing there (a plant, a door's leaf) goes whole, and the wall is cut along the opening's edges, which the
 * corridor's own frame then covers (pasillos-interior.ts). Only the triangles in the way are touched.
 */

/** The opening: half its width, its foot (over the floor's boards) and its top, m. */
const MEDIO = 1.32;
const PIE = 0.04;
const DINTEL = 2.5;
/** A thing no larger than this, its middle in the opening, is taken away whole. */
const SUELTO = 3.2;

type V3 = readonly [number, number, number];
/** A corner of a cut triangle: its weights on the triangle's own corners. */
type Peso = V3;

/** root: a room's model at its own origin. `radio`: what of it lies farther out than this goes (a tree's limb reaching into the next room). */
export function abrirHuecos(root: THREE.Object3D, huecos: readonly Hueco[], radio: number): void {
  root.updateMatrixWorld(true);
  const mallas: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) mallas.push(o as THREE.Mesh);
  });
  for (const m of mallas) abrirMalla(m, huecos, radio);
}

function abrirMalla(m: THREE.Mesh, huecos: readonly Hueco[], radio: number): void {
  const g = m.geometry;
  const pos = g.getAttribute("position");
  const idx = g.index;
  if (!pos || !idx) return;
  const n = pos.count;
  // Each corner in the room's plan (x, y, z up).
  const P = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
    P.set([v.x, -v.z, v.y], i * 3);
  }
  const tris = idx.count / 3;
  const quita = new Uint8Array(tris);
  let cambia = false;
  const T = (t: number): [number, number, number] => [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)];
  for (let t = 0; t < tris; t++) {
    const c = T(t);
    if (Math.min(...c.map((i) => Math.hypot(P[i * 3]!, P[i * 3 + 1]!))) > radio) quita[t] = 1;
  }
  const trozos: { t: number; p: Peso[] }[] = [];
  for (const h of huecos) {
    // Along the way out, across it, and up.
    const caja = (i: number): V3 => {
      const [dx, dy] = [P[i * 3]! - h.desde.x, P[i * 3 + 1]! - h.desde.y];
      return [dx * h.dir.x + dy * h.dir.y, dx * h.dir.y - dy * h.dir.x, P[i * 3 + 2]!];
    };
    const [d0, d1] = [0.1, h.fuera + 0.6];
    const cerca: number[] = [];
    for (let t = 0; t < tris; t++) {
      if (quita[t]) continue;
      const q = T(t).map(caja);
      const lo = (k: number): number => Math.min(q[0]![k]!, q[1]![k]!, q[2]![k]!);
      const hi = (k: number): number => Math.max(q[0]![k]!, q[1]![k]!, q[2]![k]!);
      if (lo(0) < d1 + SUELTO && hi(0) > d0 - SUELTO && lo(1) < MEDIO + SUELTO && hi(1) > -MEDIO - SUELTO && lo(2) < DINTEL + 1) cerca.push(t);
    }
    if (!cerca.length) continue;
    for (const pieza of piezas(cerca, T, P)) {
      const lo = [Infinity, Infinity, Infinity];
      const hi = [-Infinity, -Infinity, -Infinity];
      for (const t of pieza) for (const i of T(t)) caja(i).forEach((c, k) => { lo[k] = Math.min(lo[k]!, c); hi[k] = Math.max(hi[k]!, c); });
      const medio = (k: number): number => (lo[k]! + hi[k]!) / 2;
      if (hi[2]! > 0.25 && lo[2]! < DINTEL && hi[0]! - lo[0]! < SUELTO && hi[1]! - lo[1]! < SUELTO && medio(0) > d0 && medio(0) < d1 && Math.abs(medio(1)) < MEDIO) for (const t of pieza) quita[t] = 1;
    }
    // What is left there is cut: outside the opening it stays.
    const planos = [(q: V3) => q[0] - d0, (q: V3) => d1 - q[0], (q: V3) => q[1] + MEDIO, (q: V3) => MEDIO - q[1], (q: V3) => q[2] - PIE, (q: V3) => DINTEL - q[2]];
    const cortar = (t: number, p: Peso[]): boolean => {
      const q = T(t).map(caja);
      const en = (w: Peso): V3 => [0, 1, 2].map((k) => q[0]![k]! * w[0] + q[1]![k]! * w[1] + q[2]![k]! * w[2]) as unknown as V3;
      if (planos.some((f) => p.every((w) => f(en(w)) <= 1e-5))) return false; // all on the far side of one face: clear of it
      let dentro = p;
      const fuera: Peso[][] = [];
      for (const f of planos) {
        const [a, b]: [Peso[], Peso[]] = [[], []];
        dentro.forEach((w, i) => {
          const s = dentro[(i + 1) % dentro.length]!;
          const [dw, ds] = [f(en(w)), f(en(s))];
          (dw >= 0 ? a : b).push(w);
          if (dw >= 0 !== ds >= 0) {
            const k = dw / (dw - ds);
            const c: Peso = [w[0] + (s[0] - w[0]) * k, w[1] + (s[1] - w[1]) * k, w[2] + (s[2] - w[2]) * k];
            a.push(c);
            b.push(c);
          }
        });
        if (b.length > 2) fuera.push(b);
        dentro = a;
        if (a.length < 3) break;
      }
      for (const f of fuera) trozos.push({ t, p: f });
      return true;
    };
    // (pieces left by another doorway of this room, first)
    for (const z of trozos.splice(0)) if (!cortar(z.t, z.p)) trozos.push(z);
    for (const t of cerca) if (!quita[t] && cortar(t, [[1, 0, 0], [0, 1, 0], [0, 0, 1]])) quita[t] = 1;
  }
  const quedan: number[] = [];
  for (let t = 0; t < tris; t++) {
    if (quita[t]) cambia = true;
    else quedan.push(...T(t));
  }
  if (!cambia) return;
  g.setIndex(quedan);
  if (!trozos.length) return;
  // The cut pieces, a small mesh of their own under the same transform and material.
  const nueva = new THREE.BufferGeometry();
  const esquinas: { t: number; w: Peso }[] = trozos.flatMap(({ t, p }) => p.slice(2).flatMap((_, i) => [p[0]!, p[i + 1]!, p[i + 2]!].map((w) => ({ t, w }))));
  for (const [nombre, a] of Object.entries(g.attributes)) {
    const k = a.itemSize;
    const d = new Float32Array(esquinas.length * k);
    esquinas.forEach(({ t, w }, e) => {
      const c = T0(idx, t);
      for (let j = 0; j < k; j++) d[e * k + j] = a.getComponent(c[0], j) * w[0] + a.getComponent(c[1], j) * w[1] + a.getComponent(c[2], j) * w[2];
    });
    nueva.setAttribute(nombre, new THREE.BufferAttribute(d, k));
  }
  const corte = new THREE.Mesh(nueva, m.material);
  corte.name = `${m.name}-corte`;
  corte.renderOrder = m.renderOrder;
  m.add(corte);
}
const T0 = (idx: THREE.BufferAttribute, t: number): [number, number, number] => [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)];

/** The separate things among some triangles: those that touch (corners at the same place, to the centimetre) go together. */
function piezas(cuales: readonly number[], T: (t: number) => readonly number[], P: Float32Array): number[][] {
  const padre = new Map<string, string>();
  const raiz = (a: string): string => {
    let r = a;
    while (padre.get(r) !== r) r = padre.get(r)!;
    while (padre.get(a) !== r) {
      const s = padre.get(a)!;
      padre.set(a, r);
      a = s;
    }
    return r;
  };
  const clave = (i: number): string => {
    const k = `${Math.round(P[i * 3]! * 100)},${Math.round(P[i * 3 + 1]! * 100)},${Math.round(P[i * 3 + 2]! * 100)}`;
    if (!padre.has(k)) padre.set(k, k);
    return k;
  };
  for (const t of cuales) {
    const [a, b, c] = T(t).map(clave);
    padre.set(raiz(b!), raiz(a!));
    padre.set(raiz(c!), raiz(a!));
  }
  const de = new Map<string, number[]>();
  for (const t of cuales) {
    const r = raiz(clave(T(t)[0]!));
    (de.get(r) ?? de.set(r, []).get(r)!).push(t);
  }
  return [...de.values()];
}
