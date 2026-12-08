import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlacedTree } from "@modules/aerial-sanctuary/data/montana";
import { colossalTrees } from "@modules/aerial-sanctuary/data/montana";
import { blockFrame, type ColossalTree, type WoodKind } from "@modules/aerial-sanctuary/data/arboles-colosales";

/**
 * THE COLOSSAL TREES OF THE HALL, DRAWN (Berón 2026-12-07: rebuilt from scratch as wisterias of turned blocks;
 * data/arboles-colosales.ts, docs/research/glicinia.md). Each tree is three meshes: its wood (every block of its stems,
 * arms, branches, twigs and roots, merged, with a grey bark: a wisteria's is grey), its masses of leaves and its hanging
 * pink racemes (instanced blocks, coloured each). Per tree, so a tree off screen is not drawn. Ours (ficción).
 *
 * Their cost (T17, docs/design/rendimiento-nave.md): the racemes were 600 000 of the hall's 1,1 million triangles. Near
 * the camera (RACEME_NEAR_M) a raceme is its three blocks, without the two tops the block above covers (32 triangles,
 * the same look); farther, one tapering block from its pale top to its purple tip (12), where a step of the three is
 * under two pixels on a phone. Sorted again when the camera has moved 15 m.
 */

/** Deterministic noise (the same bark every time). */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

let bark: THREE.CanvasTexture | undefined;
/** A wisteria's bark: grey, smooth, in twisted muscle-like ridges with dark seams and pale lenticels (256 × 512 px = 3 × 6 m). */
function barkTexture(): THREE.Texture | undefined {
  if (bark) return bark;
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return undefined;
  const r = rng(11);
  g.fillStyle = "#8d8279";
  g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 18; i++) {
    const x = r() * 256;
    const w = 10 + r() * 22;
    const shade = 120 + Math.floor(r() * 40);
    g.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 16})`;
    g.beginPath();
    for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y / 70 + i) * 14, y);
    for (let y = 512; y >= 0; y -= 16) g.lineTo(x + w + Math.sin(y / 70 + i) * 14, y);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = "rgba(45, 38, 34, 0.7)";
  for (let i = 0; i < 20; i++) {
    g.lineWidth = 1 + r() * 2;
    const x = r() * 256;
    g.beginPath();
    for (let y = 0; y <= 512; y += 12) g.lineTo(x + Math.sin(y / 70 + i * 1.7) * 14, y);
    g.stroke();
  }
  g.fillStyle = "rgba(205, 198, 186, 0.6)";
  for (let i = 0; i < 90; i++) g.fillRect(r() * 256, r() * 512, 3 + r() * 5, 1.5);
  bark = new THREE.CanvasTexture(c);
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping;
  bark.colorSpace = THREE.SRGBColorSpace;
  return bark;
}

/** Each kind of wood its shade over the bark (the old stems darker, the young twigs greener-brown). */
const WOOD: Readonly<Record<WoodKind, number>> = { raiz: 0xc9bdb2, tallo: 0xe2d8ce, brazo: 0xeae0d6, rama: 0xf0e6d8, ramilla: 0xe6e0c4 };
/** Fresh spring greens of a wisteria's compound leaves. */
const GREENS = [0x8dbb57, 0x79a84a, 0x9cc768, 0x6b9a3e, 0xa9cf73];
/** The racemes' pinks ('Honbeni' / 'Usubeni': pale rose; GLICINIA.pinks), the tips' purple in the geometry. */
const PINKS = [0xf7c9dc, 0xf3acc9, 0xee94bb, 0xf6b9d4];

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const sc = new THREE.Vector3();

/** One tree's wood: every block a box from its frame (data/arboles-colosales.ts blockFrame), merged. */
function woodOf(t: ColossalTree): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  for (const b of t.wood) {
    const f = blockFrame(b);
    const g = new THREE.BoxGeometry(b.w, f.len, b.d).toNonIndexed();
    // The bark laid by world size: 3 m across, 6 m along.
    const uv = g.attributes.uv!;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.max(b.w, b.d)) / 3, (uv.getY(i) * f.len) / 6);
    const col = new THREE.Color(WOOD[b.kind]);
    const cs = new Float32Array(g.attributes.position!.count * 3);
    for (let i = 0; i < cs.length; i += 3) [cs[i], cs[i + 1], cs[i + 2]] = [col.r, col.g, col.b];
    g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    m4.makeBasis(new THREE.Vector3(f.ax.x, f.ax.y, f.ax.z), new THREE.Vector3(f.ay.x, f.ay.y, f.ay.z), new THREE.Vector3(f.az.x, f.az.y, f.az.z));
    m4.setPosition(f.c.x, f.c.y, f.c.z);
    g.applyMatrix4(m4);
    geos.push(g);
  }
  const out = mergeGeometries(geos);
  for (const g of geos) g.dispose();
  return out;
}

/** A box without its top face (the face the block above covers: never seen). */
function withoutTop(g: THREE.BufferGeometry): THREE.BufferGeometry {
  // BoxGeometry's faces in order +x, −x, +y, −y, +z, −z, 6 vertices each once non-indexed: +y is 12–17.
  const out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(g.attributes) as [string, THREE.BufferAttribute][]) {
    const n = a.itemSize;
    const src = a.array as Float32Array;
    out.setAttribute(name, new THREE.BufferAttribute(new Float32Array([...src.subarray(0, 12 * n), ...src.subarray(18 * n)]), n));
  }
  return out;
}

/** The three blocks of a raceme: width, height, middle and colour (the open flowers at the top pale, the buds at the tip purple). */
const RACEME_PARTS: readonly [number, number, number, [number, number, number]][] = [
  [1, 0.36, -0.18, [1, 1, 1]],
  [0.72, 0.34, -0.53, [0.97, 0.9, 0.96]],
  [0.42, 0.3, -0.85, [0.8, 0.62, 0.9]],
];

/** A raceme as blocks: three stacked, narrowing down; the top of the lower two is under the one above (not drawn). */
export function racemeGeometry(): THREE.BufferGeometry {
  const geos = RACEME_PARTS.map(([w, h, y, c], i) => {
    let g = new THREE.BoxGeometry(w, h, w).toNonIndexed();
    g.deleteAttribute("uv");
    if (i > 0) g = withoutTop(g);
    g.rotateY(0.35 * y);
    g.translate(0, y, 0);
    const cs = new Float32Array(g.attributes.position!.count * 3);
    for (let k = 0; k < cs.length; k += 3) [cs[k], cs[k + 1], cs[k + 2]] = c;
    g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    return g;
  });
  return mergeGeometries(geos);
}

/** A raceme far off: one block tapering from the top block's width to the tip's, pale at the top, purple at the tip. */
export function racemeFarGeometry(): THREE.BufferGeometry {
  const [top, , tip] = RACEME_PARTS;
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const p = g.attributes.position!;
  const cs = new Float32Array(p.count * 3);
  const yTop = 0;
  const yTip = tip![2] - tip![1] / 2;
  for (let i = 0; i < p.count; i++) {
    const up = p.getY(i) > 0;
    const w = up ? top![0] : tip![0];
    p.setXYZ(i, p.getX(i) * w, up ? yTop : yTip, p.getZ(i) * w);
    cs.set(up ? top![3] : [(top![3][0] + 2 * tip![3][0]) / 3, (top![3][1] + 2 * tip![3][1]) / 3, (top![3][2] + 2 * tip![3][2]) / 3], i * 3);
  }
  g.rotateY(0.35 * top![2]);
  g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
  g.computeVertexNormals();
  return g;
}

/** How near the camera a raceme is drawn whole (its three blocks), m. */
export const RACEME_NEAR_M = 250;

/** One tree's racemes: whole near the camera, one block far (their matrices and colours; sorted again as the camera moves). */
interface RacemeLod {
  readonly near: THREE.InstancedMesh;
  readonly far: THREE.InstancedMesh;
  readonly at: THREE.Matrix4[];
  readonly color: THREE.Color[];
  readonly p: THREE.Vector3[];
}

/** The hall's colossal trees: a group with a tree each; `update(camera)` each frame keeps the racemes' detail by distance. */
export class GiantTrees extends THREE.Group {
  readonly lods: RacemeLod[] = [];
  private lodAt = new THREE.Vector3(1e9, 0, 0);
  /** Each raceme near or far of the camera at `cam` (only when it has moved 15 m since the last time). */
  update(cam: THREE.Vector3): void {
    if (cam.distanceToSquared(this.lodAt) < 15 * 15) return;
    this.lodAt.copy(cam);
    const R2 = RACEME_NEAR_M * RACEME_NEAR_M;
    for (const l of this.lods) {
      let n = 0;
      let f = 0;
      for (let i = 0; i < l.at.length; i++) {
        if (l.p[i]!.distanceToSquared(cam) < R2) {
          l.near.setMatrixAt(n, l.at[i]!);
          l.near.setColorAt(n++, l.color[i]!);
        } else {
          l.far.setMatrixAt(f, l.at[i]!);
          l.far.setColorAt(f++, l.color[i]!);
        }
      }
      l.near.count = n;
      l.far.count = f;
      for (const m of [l.near, l.far]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
  }
}

/** All the colossal trees of the hall (the wisterias of data/montana.ts colossalTrees), three meshes each. */
export function buildGiantTrees(trees: readonly PlacedTree[]): GiantTrees {
  const g = new GiantTrees();
  g.name = "arboles-colosales";
  const map = barkTexture();
  // Lambert, not PBR (T32): the trunks fill the screen from the lake, and a rough grey bark (roughness 0,92, no metal,
  // no environment map) looks the same; its fragments cost ~13 % of the frame less (SwiftShader, at the tree's foot).
  const woodMat = new THREE.MeshLambertMaterial({ vertexColors: true, ...(map ? { map } : {}) });
  const leafMat = new THREE.MeshLambertMaterial({ vertexColors: false });
  const flowerMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a1020 });
  const leafBox = new THREE.BoxGeometry(1, 1, 1);
  const raceme = racemeGeometry();
  const racemeFar = racemeFarGeometry();
  const ids = new Set(trees.map((t) => t.def.id));
  for (const t of colossalTrees()) {
    if (!ids.has(t.id)) continue;
    const tree = new THREE.Group();
    tree.name = `arbol-colosal:${t.id}`;
    const wood = new THREE.Mesh(woodOf(t), woodMat);
    wood.name = "arbol-madera";
    const leaves = new THREE.InstancedMesh(leafBox, leafMat, t.leaves.length);
    t.leaves.forEach((l, i) => {
      q.setFromEuler(e.set(l.tilt, l.yaw, 0));
      leaves.setMatrixAt(i, m4.compose(v.set(l.c.x, l.c.y, l.c.z), q, sc.set(l.size.w, l.size.h, l.size.d)));
      leaves.setColorAt(i, new THREE.Color(GREENS[l.tone % GREENS.length]!));
    });
    leaves.name = "arbol-hojas";
    const flowers = new THREE.InstancedMesh(raceme, flowerMat, t.racemes.length);
    const far = new THREE.InstancedMesh(racemeFar, flowerMat, t.racemes.length);
    const lod: RacemeLod = { near: flowers, far, at: [], color: [], p: [] };
    t.racemes.forEach((r, i) => {
      q.setFromEuler(e.set(0, r.yaw, 0));
      const at = new THREE.Matrix4().compose(v.set(r.p.x, r.p.y, r.p.z), q, sc.set(r.w, r.len, r.w));
      const c = new THREE.Color(PINKS[r.tone % PINKS.length]!);
      lod.at.push(at);
      lod.color.push(c);
      lod.p.push(new THREE.Vector3(r.p.x, r.p.y - r.len / 2, r.p.z));
      flowers.setMatrixAt(i, at);
      flowers.setColorAt(i, c);
      far.setColorAt(i, c);
    });
    flowers.name = "arbol-flores";
    far.name = "arbol-flores-lejos";
    far.count = 0;
    for (const m of [leaves, flowers]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      m.computeBoundingBox();
    }
    // The far racemes are the same racemes: the same bounds (so a tree off screen is still not drawn).
    far.boundingSphere = flowers.boundingSphere!.clone();
    far.boundingBox = flowers.boundingBox!.clone();
    g.lods.push(lod);
    tree.add(wood, leaves, flowers, far);
    g.add(tree);
  }
  return g;
}
