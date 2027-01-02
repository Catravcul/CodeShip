import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { CATALOGO_EDIFICIOS } from "../../src/adapters/three/catalogo-edificios";
import { DragonSabana } from "../../src/adapters/three/dragon-sabana";
import { buildS1Scene } from "../../src/adapters/three/s1-models";
import { arbolesPolo, SITIOS_ARBOLES } from "../../src/modules/polo/data/arboles-polo";
import { DragonHieloVista } from "../../src/adapters/three/dragon-hielo";
import { Wendigo } from "../../src/adapters/three/wendigo";
import { BESTIAS_GUERRA } from "../../src/adapters/three/guerra-completos";
import { IchthyotitanVista } from "../../src/adapters/three/s2-ichthyotitan";
import { rondaIchthyotitan } from "../../src/modules/aerial-sanctuary/data/ichthyotitan";
import { rondaDragonPolo } from "../../src/modules/polo/data/dragon-hielo";
import { rondaDragonSabMap } from "../../src/modules/sabana/domain/guardian";

/**
 * Run in the page by ligeros.mjs: takes a real model as the game draws it from far, paints each corner with its picture's
 * colour, and simplifies it to a few thousand triangles (one mesh, vertex colours, no pictures) for the war's view.
 */
/** Triangles aimed at for each one (the Matriz is twice as wide as the others). */
const META: Readonly<Record<string, number>> = { "SAB-001": 16000, "SAB-002": 14000, "SAB-003": 26000, "SAB-004": 18000, "SAB-005": 16000, "SAB-006": 18000, dragon: 9000, "dragon-hielo": 9000, ichthyotitan: 9000, wendigo: 7000, "wendigo-ella": 7000, "wendigo-sabana": 7000, "wendigo-sabana-ella": 7000, "wendigo-nubes": 7000, "wendigo-nubes-ella": 7000, "wendigo-mar": 7000, "wendigo-mar-ella": 7000, "wendigo-tierra": 7000, "wendigo-tierra-ella": 7000, "wendigo-oasis": 7000, "wendigo-oasis-ella": 7000 };
/**
 * Those made of loose plates, wrapped in one skin (`envolver`): how many cubes their longest side takes (thin antlers ask
 * for more) and how much the pale counts in each cube's colour (0: the plain mean). The pole's Wendigo woman is old iron,
 * pale only at its edges, with a white skull: a plain mean drowns that bone in the dark between it, so hers leans to the
 * pale; and what glows on her is a thread too thin for a skin (it would spread into patches), so it is left out. `vivo`,
 * the same for how much colour it has: the oasis's leaves are as thin as the bone of their ribs.
 */
const ENVUELTOS: Readonly<Record<string, { readonly cubos: number; readonly claro?: number; readonly vivo?: number; readonly sinBrillo?: boolean }>> = {
  "wendigo-sabana": { cubos: 230 },
  "wendigo-sabana-ella": { cubos: 230 },
  "wendigo-ella": { cubos: 230, claro: 4, sinBrillo: true },
  // (his sculpted body is loose plates too: simplified as one mesh, it came out in tatters; his fire is wide enough to
  // stay in the skin: his eyes and the light down his chest and limbs)
  wendigo: { cubos: 230, claro: 2 },
  // (all loose feathers; the turquoise that glows, a thread like hers)
  "wendigo-nubes": { cubos: 200, sinBrillo: true },
  "wendigo-nubes-ella": { cubos: 200, claro: 1, sinBrillo: true },
  "wendigo-mar": { cubos: 200, sinBrillo: true },
  "wendigo-mar-ella": { cubos: 200, sinBrillo: true },
  // (their crowns of water and of fire are wide enough to stay)
  "wendigo-tierra": { cubos: 200, vivo: 2 },
  "wendigo-tierra-ella": { cubos: 200, vivo: 2 },
  "wendigo-oasis": { cubos: 200, vivo: 2 },
  "wendigo-oasis-ella": { cubos: 200, vivo: 2 },
};
/** The pole's tree-buildings, built by code: cut out of its scene by where each stands. */
const META_POLO = 16000;
const RADIO_POLO = 80;

interface Imagen { readonly d: Uint8ClampedArray; readonly w: number; readonly h: number }
const imagenes = new Map<unknown, Imagen | undefined>();
/** A picture at 256 px at most: the average of what a triangle covers is what is wanted, not its detail. */
function pixeles(t: THREE.Texture | null | undefined): Imagen | undefined {
  const img = t?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (!img?.width) return undefined;
  if (!imagenes.has(img)) {
    const w = Math.min(256, img.width);
    const h = Math.min(256, img.height);
    const c = new OffscreenCanvas(w, h);
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, w, h);
    imagenes.set(img, { d: g.getImageData(0, 0, w, h).data, w, h });
  }
  return imagenes.get(img);
}

export interface Sopa { readonly pos: number[]; readonly col: number[] }

/** Adds a mesh's triangles (in `inv`'s space), each corner with its colour; the see-through parts of a leaf card are left out. */
export function recoger(mesh: THREE.Mesh, inv: THREE.Matrix4, s: Sopa, dentro?: (v: THREE.Vector3) => boolean): void {
  const varias = mesh as THREE.InstancedMesh;
  if (varias.isInstancedMesh) {
    const una = new THREE.Mesh(mesh.geometry, mesh.material);
    const tono = new THREE.Color(1, 1, 1);
    for (let i = 0; i < varias.count; i++) {
      varias.getMatrixAt(i, una.matrixWorld);
      una.matrixWorld.premultiply(mesh.matrixWorld);
      if (varias.instanceColor) varias.getColorAt(i, tono);
      const antes = s.col.length;
      recoger(una, inv, s, dentro);
      for (let k = antes; k < s.col.length; k += 3) (s.col[k]! *= tono.r), (s.col[k + 1]! *= tono.g), (s.col[k + 2]! *= tono.b);
    }
    return;
  }
  const g = mesh.geometry;
  const p = g.attributes.position!;
  const uv = g.attributes.uv;
  const vc = g.attributes.color;
  const M = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const grupos = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: g.index?.count ?? p.count, materialIndex: 0 }];
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  const V2 = new THREE.Vector2();
  for (const gr of grupos) {
    const mat = mats[gr.materialIndex ?? 0] as THREE.MeshStandardMaterial;
    if (!mat?.color || (mat.transparent && mat.opacity < 0.3)) continue;
    const im = pixeles(mat.map);
    for (let i = gr.start; i < gr.start + gr.count; i += 3) {
      const idx = [0, 1, 2].map((k) => (g.index ? g.index.getX(i + k) : i + k));
      const pts: number[] = [];
      const cols: number[] = [];
      let alfa = 0;
      for (const j of idx) {
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) (mesh as THREE.SkinnedMesh).getVertexPosition(j, v);
        else v.fromBufferAttribute(p, j);
        v.applyMatrix4(M);
        pts.push(v.x, v.y, v.z);
        c.copy(mat.color);
        if (vc) c.multiply(new THREE.Color(vc.getX(j), vc.getY(j), vc.getZ(j)));
        if (im && uv) {
          // Towards the triangle's middle, so a leaf's corner does not take its card's empty edge.
          V2.set(0, 0);
          for (const q of idx) V2.add(new THREE.Vector2(uv.getX(q), uv.getY(q)).multiplyScalar(q === j ? 0.5 : 0.25));
          mat.map!.updateMatrix();
          V2.applyMatrix3(mat.map!.matrix);
          const px = Math.floor((((V2.x % 1) + 1) % 1) * im.w);
          const py = Math.floor((((V2.y % 1) + 1) % 1) * im.h);
          const o = (py * im.w + px) * 4;
          alfa += im.d[o + 3]!;
          if (im.d[o + 3]! > 100) c.multiply(new THREE.Color().setRGB(im.d[o]! / 255, im.d[o + 1]! / 255, im.d[o + 2]! / 255, THREE.SRGBColorSpace));
        } else alfa += 255;
        if (mat.emissiveIntensity && !mat.emissiveMap) c.add(new THREE.Color().copy(mat.emissive).multiplyScalar(Math.min(0.5, mat.emissiveIntensity * 0.4)));
        cols.push(c.r, c.g, c.b);
      }
      if (alfa < 200 || (dentro && !dentro(v))) continue;
      s.pos.push(...pts);
      s.col.push(...cols);
    }
  }
}

/** Welds the corners (their colours averaged) and simplifies to about `meta` triangles. */
function aligerar(s: Sopa, meta: number): THREE.BufferGeometry {
  const caja = new THREE.Box3().setFromArray(s.pos);
  const paso = caja.getSize(new THREE.Vector3()).length() / 4000;
  const de = new Map<string, number>();
  const pos: number[] = [];
  const col: number[] = [];
  const n: number[] = [];
  let ind: number[] = [];
  for (let i = 0; i < s.pos.length; i += 3) {
    const k = `${Math.round(s.pos[i]! / paso)},${Math.round(s.pos[i + 1]! / paso)},${Math.round(s.pos[i + 2]! / paso)}`;
    let j = de.get(k);
    if (j === undefined) {
      de.set(k, (j = n.length));
      pos.push(s.pos[i]!, s.pos[i + 1]!, s.pos[i + 2]!);
      col.push(0, 0, 0);
      n.push(0);
    }
    for (let c = 0; c < 3; c++) col[j * 3 + c]! += s.col[i + c]!;
    n[j]!++;
    ind.push(j);
  }
  n.forEach((m, j) => { for (let c = 0; c < 3; c++) col[j * 3 + c]! /= m; });
  const limpio: number[] = [];
  for (let i = 0; i < ind.length; i += 3) if (ind[i] !== ind[i + 1] && ind[i + 1] !== ind[i + 2] && ind[i] !== ind[i + 2]) limpio.push(ind[i]!, ind[i + 1]!, ind[i + 2]!);
  ind = limpio;
  const P = new Float32Array(pos);
  // (one already lighter than asked, as it is)
  const [r] = ind.length <= meta * 3 ? [new Uint32Array(ind)] : MeshoptSimplifier.simplifySloppy(new Uint32Array(ind), P, 3, null, meta * 3, 1);
  const g = new THREE.BufferGeometry();
  // Only the corners still used.
  const nuevo = new Map<number, number>();
  const idx = [...r].map((j) => nuevo.get(j) ?? (nuevo.set(j, nuevo.size), nuevo.size - 1));
  const pp = new Float32Array(nuevo.size * 3);
  const cc = new Uint8Array(nuevo.size * 4);
  for (const [j, k] of nuevo) {
    pp.set(P.subarray(j * 3, j * 3 + 3), k * 3);
    cc.set([0, 1, 2].map((c) => Math.round(Math.min(1, col[j * 3 + c]!) * 255)).concat(255), k * 4);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  g.setAttribute("color", new THREE.BufferAttribute(cc, 4, true));
  g.setIndex(idx);
  return g;
}

/**
 * For a body made of thousands of loose plates over one another (the savanna's Wendigo and its bark), which no simplifier
 * can thin without tearing: its outside alone, as one skin. The triangles fill a grid of small cubes, whatever the
 * outside cannot reach is solid, the faces between solid and outside are the skin, and that skin is smoothed and thinned.
 */
function envolver(s: Sopa, meta: number, cubos = 120, claro = 0, vivo = 0): THREE.BufferGeometry {
  const caja = new THREE.Box3().setFromArray(s.pos);
  const t = caja.getSize(new THREE.Vector3());
  const h = Math.max(t.x, t.y, t.z) / cubos;
  const o = caja.min.clone().addScalar(-2 * h);
  const [nx, ny, nz] = [t.x, t.y, t.z].map((v) => Math.ceil(v / h) + 4) as [number, number, number];
  const en = (i: number, j: number, k: number) => (k * ny + j) * nx + i;
  const lleno = new Uint8Array(nx * ny * nz);
  const color = new Float32Array(nx * ny * nz * 4);
  const [a, b, c, p] = [0, 1, 2, 3].map(() => new THREE.Vector3()) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
  for (let i = 0; i < s.pos.length; i += 9) {
    a.fromArray(s.pos, i), b.fromArray(s.pos, i + 3), c.fromArray(s.pos, i + 6);
    // Points all over the triangle, nearer than a cube from one another.
    const n = Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (h * 0.5)) + 1;
    for (let u = 0; u <= n; u++)
      for (let v = 0; v <= n - u; v++) {
        p.copy(a).multiplyScalar(1 - (u + v) / n).addScaledVector(b, u / n).addScaledVector(c, v / n).sub(o).divideScalar(h);
        const q = en(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
        lleno[q] = 1;
        const w = [1 - (u + v) / n, u / n, v / n];
        const tono = [0, 1, 2].map((m) => w[0]! * s.col[i + m]! + w[1]! * s.col[i + 3 + m]! + w[2]! * s.col[i + 6 + m]!);
        // The paler it is, or the more colour it has, the more it counts (`claro`, `vivo`).
        const peso = claro ? (Math.max(...tono) + 0.02) ** claro : vivo ? (Math.max(...tono) - Math.min(...tono) + 0.06) ** vivo : 1;
        for (let m = 0; m < 3; m++) color[q * 4 + m]! += tono[m]! * peso;
        color[q * 4 + 3]! += peso;
      }
  }
  // What the outside reaches, from a corner.
  const fuera = new Uint8Array(lleno.length);
  const cola = [0];
  fuera[0] = 1;
  const LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const;
  while (cola.length) {
    const q = cola.pop()!;
    const [i, j, k] = [q % nx, Math.floor(q / nx) % ny, Math.floor(q / (nx * ny))];
    for (const [dx, dy, dz] of LADOS) {
      const [x, y, z] = [i + dx, j + dy, k + dz];
      if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) continue;
      const r = en(x, y, z);
      if (!fuera[r] && !lleno[r]) (fuera[r] = 1), cola.push(r);
    }
  }
  // The skin: each face of a solid cube that looks outside, its corners shared.
  const de = new Map<number, number>();
  const pos: number[] = [];
  const col: number[] = [];
  const ind: number[] = [];
  const esquina = (x: number, y: number, z: number, q: number): number => {
    const key = (z * (ny + 1) + y) * (nx + 1) + x;
    let v = de.get(key);
    if (v === undefined) {
      de.set(key, (v = pos.length / 3));
      pos.push(o.x + x * h, o.y + y * h, o.z + z * h);
      col.push(0, 0, 0, 0);
    }
    const n = color[q * 4 + 3]!;
    if (n) for (let m = 0; m < 3; m++) col[v * 4 + m]! += color[q * 4 + m]! / n;
    if (n) col[v * 4 + 3]!++;
    return v;
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const q = en(i, j, k);
        if (fuera[q]) continue;
        LADOS.forEach(([dx, dy, dz], l) => {
          if (!fuera[en(i + dx, j + dy, k + dz)]) return;
          // The face's four corners, counter-clockwise seen from outside.
          const eje = l >> 1;
          const mas = l % 2 === 0 ? 1 : 0;
          const [u, w] = [(eje + 1) % 3, (eje + 2) % 3];
          const cuatro = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([du, dw]) => {
            const e = [i, j, k];
            e[eje]! += mas;
            e[u]! += du!;
            e[w]! += dw!;
            return esquina(e[0]!, e[1]!, e[2]!, q);
          });
          if (!mas) cuatro.reverse();
          ind.push(cuatro[0]!, cuatro[1]!, cuatro[2]!, cuatro[0]!, cuatro[2]!, cuatro[3]!);
        });
      }
  // Smoothed: each corner towards its neighbours' middle, a few times (the cubes' steps go).
  const vecinos: Set<number>[] = Array.from({ length: pos.length / 3 }, () => new Set());
  for (let i = 0; i < ind.length; i += 3) for (let m = 0; m < 3; m++) vecinos[ind[i + m]!]!.add(ind[i + ((m + 1) % 3)]!).add(ind[i + ((m + 2) % 3)]!);
  let P = new Float32Array(pos);
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const Q = new Float32Array(P.length);
    // In and out by turns, so it does not shrink.
    const k = vuelta % 2 ? -0.53 : 0.5;
    vecinos.forEach((vs, v) => {
      for (let m = 0; m < 3; m++) {
        let medio = 0;
        for (const w of vs) medio += P[w * 3 + m]!;
        Q[v * 3 + m] = P[v * 3 + m]! + k * (medio / vs.size - P[v * 3 + m]!);
      }
    });
    P = Q;
  }
  const [r] = MeshoptSimplifier.simplify(new Uint32Array(ind), P, 3, meta * 3, 0.02);
  const g = new THREE.BufferGeometry();
  const nuevo = new Map<number, number>();
  const idx = [...r].map((j) => nuevo.get(j) ?? (nuevo.set(j, nuevo.size), nuevo.size - 1));
  const pp = new Float32Array(nuevo.size * 3);
  const cc = new Uint8Array(nuevo.size * 4);
  for (const [j, v] of nuevo) {
    pp.set(P.subarray(j * 3, j * 3 + 3), v * 3);
    const n = col[j * 4 + 3]! || 1;
    cc.set([0, 1, 2].map((m) => Math.round(Math.min(1, col[j * 4 + m]! / n) * 255)).concat(255), v * 4);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  g.setAttribute("color", new THREE.BufferAttribute(cc, 4, true));
  g.setIndex(idx);
  return g;
}

/** The meshes drawn from far: the last level of each LOD, and whatever has none. */
function lejos(root: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  const ver = (o: THREE.Object3D): void => {
    if ((o as THREE.LOD).isLOD) return ver((o as THREE.LOD).levels.at(-1)!.object);
    if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
    o.children.forEach(ver);
  };
  ver(root);
  return out;
}

/** One light model as a GLB, base64, and what it weighs. */
export async function ligero(id: string): Promise<{ readonly glb: string; readonly antes: number; readonly despues: number; readonly caja: readonly number[] }> {
  await MeshoptSimplifier.ready;
  let root: THREE.Object3D;
  let dentro: ((v: THREE.Vector3) => boolean) | undefined;
  const inv = new THREE.Matrix4();
  const arbol = id.startsWith("polo-") ? SITIOS_ARBOLES[id.slice(5)] : undefined;
  if (arbol) {
    root = buildS1Scene(arbolesPolo().TL, { globe: false, merge: true }).root;
    for (const n of ["mar", "mar-desde-abajo"]) root.getObjectByName(n)?.removeFromParent();
    // Its corner of the scene, above the water; its place becomes the origin.
    dentro = (v) => Math.hypot(v.x, v.z) < RADIO_POLO && v.y > -3;
  } else if (id === "dragon") {
    const d = new DragonSabana(rondaDragonSabMap());
    await d.listo;
    root = d.root;
  } else if (id === "dragon-hielo") root = new DragonHieloVista(rondaDragonPolo()).vista.root;
  else if (id === "ichthyotitan") {
    const v = new IchthyotitanVista(rondaIchthyotitan());
    v.update(0);
    // Its sculpted body alone: neither the hidden blocks it is built on nor its smile's lines; and the trunk a little
    // wider, so that from above its eyes and flippers do not stand off it.
    for (const m of lejos(v.root)) {
      const { color } = m.material as THREE.MeshStandardMaterial;
      if (!m.visible || color?.getHex() === 0x7fe0ff) m.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(0), 3));
      else if (m.name === "cuerpo" || m.name === "cabeza") m.geometry.scale(1.35, 1.08, 1);
    }
    root = v.root;
  } else if (BESTIAS_GUERRA[id]) {
    const w = new Wendigo(1, undefined, undefined, undefined, BESTIAS_GUERRA[id]);
    await w.listo;
    // As it stands in a war, not as its bones are made: a frame puts its legs folded and its arms hanging.
    w.quieta = w.enTierra = true;
    w.frame(0);
    root = w.root;
  }
  else {
    const e = CATALOGO_EDIFICIOS.find((x) => x.id === id)!.exterior();
    await e.listo;
    root = e.root;
  }
  root.updateMatrixWorld(true);
  const s: Sopa = { pos: [], col: [] };
  if (arbol) inv.makeTranslation(-arbol.x, 0, -arbol.z);
  else inv.copy(root.matrixWorld).invert();
  const piel = ENVUELTOS[id];
  for (const m of lejos(root)) if (!(piel?.sinBrillo && m.name.endsWith("_brillo"))) recoger(m, inv, s, dentro);
  const g = piel ? envolver(s, META[id]!, piel.cubos, piel.claro, piel.vivo) : aligerar(s, META[id] ?? META_POLO);
  g.computeBoundingBox();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, name: id }));
  mesh.name = id;
  const buf = (await new GLTFExporter().parseAsync(mesh, { binary: true })) as ArrayBuffer;
  let bin = "";
  const u8 = new Uint8Array(buf);
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  const b = g.boundingBox!;
  return { glb: btoa(bin), antes: s.pos.length / 9, despues: g.index!.count / 3, caja: [...b.min.toArray(), ...b.max.toArray()].map((x) => +x.toFixed(1)) };
}
