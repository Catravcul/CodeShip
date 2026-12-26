import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { CATALOGO_EDIFICIOS } from "../../src/adapters/three/catalogo-edificios";
import { DragonSabana } from "../../src/adapters/three/dragon-sabana";
import { buildS1Scene } from "../../src/adapters/three/s1-models";
import { arbolesPolo, SITIOS_ARBOLES } from "../../src/modules/polo/data/arboles-polo";
import { DragonHieloVista } from "../../src/adapters/three/dragon-hielo";
import { Wendigo } from "../../src/adapters/three/wendigo";
import { rondaDragonPolo } from "../../src/modules/polo/data/dragon-hielo";
import { rondaDragonSabMap } from "../../src/modules/sabana/domain/guardian";

/**
 * Run in the page by ligeros.mjs: takes a real model as the game draws it from far, paints each corner with its picture's
 * colour, and simplifies it to a few thousand triangles (one mesh, vertex colours, no pictures) for the war's view.
 */
/** Triangles aimed at for each one (the Matriz is twice as wide as the others). */
const META: Readonly<Record<string, number>> = { "SAB-001": 16000, "SAB-002": 14000, "SAB-003": 26000, "SAB-004": 18000, "SAB-005": 16000, "SAB-006": 18000, dragon: 9000, "dragon-hielo": 9000, wendigo: 7000 };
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

interface Sopa { readonly pos: number[]; readonly col: number[] }

/** Adds a mesh's triangles (in `inv`'s space), each corner with its colour; the see-through parts of a leaf card are left out. */
function recoger(mesh: THREE.Mesh, inv: THREE.Matrix4, s: Sopa, dentro?: (v: THREE.Vector3) => boolean): void {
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
  const [r] = MeshoptSimplifier.simplifySloppy(new Uint32Array(ind), P, 3, null, meta * 3, 1);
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
  else if (id === "wendigo") {
    const w = new Wendigo(1);
    await w.listo;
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
  for (const m of lejos(root)) recoger(m, inv, s, dentro);
  const g = aligerar(s, META[id] ?? META_POLO);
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
