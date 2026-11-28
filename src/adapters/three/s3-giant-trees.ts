import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlacedTree } from "@modules/aerial-sanctuary/data/montana";
import { GIANT, HOLLOW, ceilingAt } from "@modules/aerial-sanctuary/data/montana";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";

/**
 * THE COLOSSAL TREES OF THE HALL (Berón 2026-11-28: «los edificios vuelven a reemplazarse por árboles colosales que
 * sirven de columnas»; first drawn 2026-11-26: «corteza con textura, ramas, hojas, frutos y flores»). Ours (ficción):
 * over each tree's trunk of water (sanctuary 1's, still swum up from its ground door to its branches and orchard tips)
 * a shell of bark from over its ground door up to where it holds the roof: a rounded square (a superellipse round the
 * trunk's corners) with shallow flutes and a bark texture drawn on a canvas; buttress roots into the clear lake; and,
 * under the roof, its crown: limbs, masses of leaves, fruit and flowers, kept under the roof's slope. The floors that
 * were born from its faces are born from the hall's walls now (data/pisos-pared.ts); its branches still carry its tips.
 */

/** Deterministic noise (the same trees every time). */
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
/** Bark: vertical fissured ridges with darker cracks between them and a few lichen spots (256 × 512 px = 3 × 6 m). */
function barkTexture(): THREE.Texture | undefined {
  if (bark) return bark;
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return undefined;
  const r = rng(7);
  g.fillStyle = "#6b4a32";
  g.fillRect(0, 0, 256, 512);
  // Ridges: long plates of lighter bark, each a little wavy.
  for (let i = 0; i < 26; i++) {
    const x = r() * 256;
    const w = 6 + r() * 16;
    const shade = 90 + Math.floor(r() * 50);
    g.fillStyle = `rgb(${shade + 20}, ${Math.floor(shade * 0.72)}, ${Math.floor(shade * 0.48)})`;
    g.beginPath();
    for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y / 40 + i) * 4 + (r() - 0.5) * 3, y);
    for (let y = 512; y >= 0; y -= 16) g.lineTo(x + w + Math.sin(y / 40 + i) * 4 + (r() - 0.5) * 3, y);
    g.closePath();
    g.fill();
  }
  // Cracks: dark wavy lines, and short cross cracks.
  g.strokeStyle = "rgba(30, 18, 10, 0.85)";
  for (let i = 0; i < 34; i++) {
    g.lineWidth = 1 + r() * 2.5;
    let x = r() * 256;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 12) g.lineTo((x += (r() - 0.5) * 5), y);
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * 256;
    const y = r() * 512;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 14, y + (r() - 0.5) * 4);
    g.stroke();
  }
  // Lichen: pale grey-green spots.
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(${150 + r() * 30}, ${160 + r() * 30}, ${120 + r() * 20}, 0.55)`;
    g.beginPath();
    g.arc(r() * 256, r() * 512, 2 + r() * 6, 0, Math.PI * 2);
    g.fill();
  }
  bark = new THREE.CanvasTexture(c);
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping;
  bark.colorSpace = THREE.SRGBColorSpace;
  return bark;
}

/** Plan radius of the trunk's rounded square (|x|¹² + |z|¹² = h¹²) at angle θ, with shallow inward flutes. */
function trunkR(h: number, th: number): number {
  const c = Math.abs(Math.cos(th));
  const s = Math.abs(Math.sin(th));
  const r = h / Math.pow(Math.pow(c, 12) + Math.pow(s, 12), 1 / 12);
  return r * (1 - 0.02 * (0.5 + 0.5 * Math.sin(th * 24)));
}

/** The bark over the trunk: rings every few metres from `y0` to `y1`; the bark laid by world size (3 × 6 m). */
function trunkGeometry(t: PlacedTree, y0: number, y1: number): THREE.BufferGeometry {
  const N = 72;
  const rings: number[] = [];
  for (let y = y0; y < y1; y += 6) rings.push(y);
  rings.push(y1);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  // Round the acrylic's corners (its posts inside): 8 % past the trunk's face.
  const h = (TRUNK_HALF + TREE.wall.value + 0.35) * 1.08;
  for (const [j, y] of rings.entries()) {
    // It flares where it meets the roof, like a column's capital.
    const flare = 1 + 0.6 * Math.max(0, 1 - (y1 - y) / 30) ** 2;
    let arc = 0;
    let prev: { x: number; z: number } | undefined;
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      const r = trunkR(h, th) * flare;
      const p = { x: Math.cos(th) * r, z: Math.sin(th) * r };
      if (prev) arc += Math.hypot(p.x - prev.x, p.z - prev.z);
      prev = p;
      pos.push(t.x + p.x, y, t.z + p.z);
      uv.push(arc / 3, y / 6);
      if (j > 0 && i < N) {
        const a = (j - 1) * (N + 1) + i;
        const b = j * (N + 1) + i;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A limb: a tapered cylinder from a to b (radii ra → rb), its bark laid along it. */
function limb(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number): THREE.BufferGeometry {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(rb, ra, len, 10, Math.max(1, Math.round(len / 6)), false);
  const uvs = g.attributes.uv!;
  for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) * ((2 * Math.PI * ra) / 3), (uvs.getY(i) * len) / 6);
  g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

/** A mass of leaves: a lumpy ball of facets in several greens. */
function leaves(c: THREE.Vector3, r: number, rand: () => number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, 1).toNonIndexed();
  const p = g.attributes.position!;
  const col = new Float32Array(p.count * 3);
  const greens = [0x3f7a2e, 0x4f8f35, 0x2f6a2a, 0x5f9a3a, 0x6aa84a];
  const bump = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`;
    let k = bump.get(key);
    if (k === undefined) bump.set(key, (k = 0.75 + rand() * 0.45));
    p.setXYZ(i, c.x + p.getX(i) * k, c.y + p.getY(i) * k * 0.8, c.z + p.getZ(i) * k);
  }
  for (let f = 0; f < p.count; f += 3) {
    const cc = new THREE.Color(greens[Math.floor(rand() * greens.length)]!);
    for (let v = 0; v < 3; v++) [col[(f + v) * 3], col[(f + v) * 3 + 1], col[(f + v) * 3 + 2]] = [cc.r, cc.g, cc.b];
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.deleteAttribute("uv");
  g.computeVertexNormals();
  return g;
}

interface Dot {
  readonly p: THREE.Vector3;
  readonly n: THREE.Vector3;
}

/** Its crown under the roof: limbs out of the trunk's top, rising outwards; leaf masses kept under the roof's slope. */
function crown(t: PlacedTree, rand: () => number, wood: THREE.BufferGeometry[], leaf: THREE.BufferGeometry[], dots: Dot[]): void {
  const h = TRUNK_HALF + TREE.wall.value;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const az = (i / n) * Math.PI * 2 + rand() * 0.4;
    const dir = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    const start = new THREE.Vector3(t.x, t.top - 40 - rand() * 10, t.z).addScaledVector(dir, h);
    const end = new THREE.Vector3(t.x, 0, t.z).addScaledVector(dir, 30 + rand() * 12);
    end.y = Math.min(t.top - 8, ceilingAt(end.x, end.z) - 12);
    wood.push(limb(start, end, 2.6, 1));
    const tips = [end];
    for (const s of [-1, 1]) {
      const from = start.clone().lerp(end, 0.6);
      const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(s);
      const to = from.clone().addScaledVector(dir, 6 + rand() * 5).addScaledVector(side, 8 + rand() * 5);
      to.y = Math.min(from.y + 5, ceilingAt(to.x, to.z) - 10);
      wood.push(limb(from, to, 1.1, 0.5));
      tips.push(to);
    }
    for (const tp of tips) {
      const r = 6 + rand() * 4;
      const at = tp.clone();
      at.y = Math.min(at.y, ceilingAt(at.x, at.z) - r - 1);
      leaf.push(leaves(at, r, rand));
      for (let k = 0; k < 8; k++) {
        const nn = new THREE.Vector3(rand() - 0.5, rand() * 0.8 - 0.2, rand() - 0.5).normalize();
        dots.push({ p: at.clone().addScaledVector(nn, r * 0.95), n: nn });
      }
    }
  }
}

/** Buttress roots fanning out of the foot under its base into the lake. */
function roots(t: PlacedTree, rand: () => number, wood: THREE.BufferGeometry[]): void {
  for (let i = 0; i < 10; i++) {
    const az = (i / 10) * Math.PI * 2 + rand() * 0.3;
    const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    const a = new THREE.Vector3(t.x, GIANT.deckY - 0.6, t.z).addScaledVector(d, TRUNK_HALF);
    const b = new THREE.Vector3(t.x, HOLLOW.floorY + 0.3, t.z).addScaledVector(d, GIANT.deckHalf + 6 + rand() * 8);
    wood.push(limb(a, b, 1.6, 0.5));
  }
}

/** All the colossal trees of the hall, merged by material (a few draw calls). */
export function buildGiantTrees(trees: readonly PlacedTree[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "arboles-colosales";
  const map = barkTexture();
  const barkMat = new THREE.MeshStandardMaterial({ color: map ? 0xffffff : 0x6b4a32, roughness: 0.95, metalness: 0, ...(map ? { map } : {}) });
  const trunks: THREE.BufferGeometry[] = [];
  const wood: THREE.BufferGeometry[] = [];
  const leaf: THREE.BufferGeometry[] = [];
  const dots: Dot[] = [];
  const over = TREE.door.value.h + 0.5;
  trees.forEach((t, i) => {
    const rand = rng(1000 + i * 37);
    trunks.push(trunkGeometry(t, over, t.top + 1));
    roots(t, rand, wood);
    crown(t, rand, wood, leaf, dots);
  });
  const add = (geos: THREE.BufferGeometry[], m: THREE.Material, name: string) => {
    if (!geos.length) return;
    const mesh = new THREE.Mesh(mergeGeometries(geos), m);
    mesh.name = name;
    g.add(mesh);
  };
  add(trunks, barkMat, "arbol-tronco");
  add(wood.map((q) => (q.index ? q.toNonIndexed() : q)), barkMat, "arbol-ramas");
  add(leaf, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }), "arbol-hojas");
  // Fruit (every third dot: orange and red) and flowers (the rest: white and pink), on the leaves.
  const fruitDots = dots.filter((_, i) => i % 3 === 0);
  const flowerDots = dots.filter((_, i) => i % 3 !== 0);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const fruit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.5 }), fruitDots.length);
  fruitDots.forEach((d, i) => {
    fruit.setMatrixAt(i, m4.compose(d.p, q.identity(), one));
    fruit.setColorAt(i, new THREE.Color(i % 2 ? 0xe0661f : 0xc4282a));
  });
  fruit.name = "arbol-frutos";
  g.add(fruit);
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x221a1a }), flowerDots.length);
  flowerDots.forEach((d, i) => {
    flowers.setMatrixAt(i, m4.compose(d.p, q.identity(), one));
    flowers.setColorAt(i, new THREE.Color(i % 3 ? 0xf6f1ea : 0xf2a7c3));
  });
  flowers.name = "arbol-flores";
  g.add(flowers);
  return g;
}
