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

/** A raceme as blocks: three stacked, narrowing down (the open flowers at the top pale, the buds at the tip purple). */
function racemeGeometry(): THREE.BufferGeometry {
  const parts: [number, number, number, [number, number, number]][] = [
    [1, 0.36, -0.18, [1, 1, 1]],
    [0.72, 0.34, -0.53, [0.97, 0.9, 0.96]],
    [0.42, 0.3, -0.85, [0.8, 0.62, 0.9]],
  ];
  const geos = parts.map(([w, h, y, c]) => {
    const g = new THREE.BoxGeometry(w, h, w).toNonIndexed();
    g.rotateY(0.35 * y);
    g.translate(0, y, 0);
    const cs = new Float32Array(g.attributes.position!.count * 3);
    for (let i = 0; i < cs.length; i += 3) [cs[i], cs[i + 1], cs[i + 2]] = c;
    g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    g.deleteAttribute("uv");
    return g;
  });
  return mergeGeometries(geos);
}

/** All the colossal trees of the hall (the wisterias of data/montana.ts colossalTrees), three meshes each. */
export function buildGiantTrees(trees: readonly PlacedTree[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "arboles-colosales";
  const map = barkTexture();
  const woodMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...(map ? { map } : {}) });
  const leafMat = new THREE.MeshLambertMaterial({ vertexColors: false });
  const flowerMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a1020 });
  const leafBox = new THREE.BoxGeometry(1, 1, 1);
  const raceme = racemeGeometry();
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
    t.racemes.forEach((r, i) => {
      q.setFromEuler(e.set(0, r.yaw, 0));
      flowers.setMatrixAt(i, m4.compose(v.set(r.p.x, r.p.y, r.p.z), q, sc.set(r.w, r.len, r.w)));
      flowers.setColorAt(i, new THREE.Color(PINKS[r.tone % PINKS.length]!));
    });
    flowers.name = "arbol-flores";
    for (const m of [leaves, flowers]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      m.computeBoundingBox();
    }
    tree.add(wood, leaves, flowers);
    g.add(tree);
  }
  return g;
}
