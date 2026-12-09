import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlacedTree } from "@modules/aerial-sanctuary/data/montana";
import { colossalTrees } from "@modules/aerial-sanctuary/data/montana";
import { blockFrame, type ColossalTree } from "@modules/aerial-sanctuary/data/arboles-colosales";

/**
 * THE COLOSSAL TREES OF THE HALL, DRAWN: cedars of Lebanon (T37, D19, D24; data/arboles-colosales.ts). Each tree is one
 * mesh: its wood (every block of its trunk, leaders, limbs, branches, twigs and roots, merged). Bare (D32, Berón
 * 2026-12-09: «quítalas, pues cubren mucho la vista»: the flat plates of T37 that hinted the foliage are gone; fine twigs
 * in the tiers instead, with room to see through). Per tree, so a tree off screen is not drawn.
 *
 * Its colour (D19: «¿quizás deberían ser negros? ¿plateados?»): black wood with silver glints. The real bark is dark
 * grey to blackish (CEDRO.bark); every face of a block takes its shade from where it faces: up, silver (as if it caught
 * the light of the space round it), on the sides the dark bark, underneath near black. The plates, glaucous silver (the
 * real needles are light to glaucous green): seen from below against the dark space they read as the clouds the
 * branches draw. All silver was tried too (T37, live): wood and plates melt into one grey mass and the tiers are lost.
 * Lambert (T32): no reflections computed, the glints are in the colours.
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
/** A cedar's bark: scaly plates split by deep horizontal fissures, pale here (the faces' colours give it its tone), 256 × 512 px = 3 × 6 m. */
function barkTexture(): THREE.Texture | undefined {
  if (bark) return bark;
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return undefined;
  const r = rng(23);
  g.fillStyle = "#c9c9c9";
  g.fillRect(0, 0, 256, 512);
  // The plates: rows of scales between the fissures.
  for (let y = 0; y < 512; y += 18 + r() * 14) {
    for (let x = -20; x < 256; x += 30 + r() * 40) {
      const v = 175 + Math.floor(r() * 60);
      g.fillStyle = `rgb(${v}, ${v}, ${v + 4})`;
      g.fillRect(x, y + 3, 26 + r() * 34, 10 + r() * 8);
    }
  }
  // Deep horizontal fissures, dark.
  g.strokeStyle = "rgba(40, 40, 44, 0.85)";
  for (let i = 0; i < 26; i++) {
    g.lineWidth = 1.5 + r() * 2.5;
    const y = r() * 512;
    const x = r() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 40 + r() * 90, y + (r() - 0.5) * 8);
    g.stroke();
  }
  // Silver flecks where the scales peel.
  g.fillStyle = "rgba(255, 255, 255, 0.55)";
  for (let i = 0; i < 70; i++) g.fillRect(r() * 256, r() * 512, 4 + r() * 8, 1.5);
  bark = new THREE.CanvasTexture(c);
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping;
  bark.colorSpace = THREE.SRGBColorSpace;
  return bark;
}

/** The wood's shades by where a face looks: up (silver glint), the sides (the dark bark), down (near black). */
export const WOOD_SHADES = { arriba: 0x9aa4b0, lado: 0x2e2d31, abajo: 0x151517 } as const;

const m4 = new THREE.Matrix4();

/** One tree's wood: every block a box from its frame (data/arboles-colosales.ts blockFrame), merged, each face its shade. */
export function woodOf(t: ColossalTree): THREE.BufferGeometry {
  const up = new THREE.Color(WOOD_SHADES.arriba);
  const side = new THREE.Color(WOOD_SHADES.lado);
  const down = new THREE.Color(WOOD_SHADES.abajo);
  const col = new THREE.Color();
  const geos: THREE.BufferGeometry[] = [];
  for (const b of t.wood) {
    const f = blockFrame(b);
    let g = new THREE.BoxGeometry(b.w, f.len, b.d).toNonIndexed();
    // A twig's two end caps (a few cm² each, never seen) are left out: 8 triangles instead of 12 (D32: no more than the plates cost).
    if (b.kind === "ramilla") {
      const cut = new THREE.BufferGeometry();
      for (const k of ["position", "normal", "uv"] as const) {
        const a = g.attributes[k]!;
        const keep = new Float32Array([...a.array.slice(0, 12 * a.itemSize), ...a.array.slice(24 * a.itemSize)]);
        cut.setAttribute(k, new THREE.BufferAttribute(keep, a.itemSize));
      }
      g.dispose();
      g = cut;
    }
    // The bark laid by world size: 3 m across, 6 m along.
    const uv = g.attributes.uv!;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.max(b.w, b.d)) / 3, (uv.getY(i) * f.len) / 6);
    m4.makeBasis(new THREE.Vector3(f.ax.x, f.ax.y, f.ax.z), new THREE.Vector3(f.ay.x, f.ay.y, f.ay.z), new THREE.Vector3(f.az.x, f.az.y, f.az.z));
    m4.setPosition(f.c.x, f.c.y, f.c.z);
    g.applyMatrix4(m4);
    const n = g.attributes.normal!;
    const cs = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) {
      const ny = n.getY(i);
      if (ny >= 0) col.copy(side).lerp(up, Math.min(1, ny * ny * 1.15));
      else col.copy(side).lerp(down, Math.min(1, -ny));
      cs.set([col.r, col.g, col.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    geos.push(g);
  }
  const out = mergeGeometries(geos);
  for (const g of geos) g.dispose();
  return out;
}

/** All the colossal trees of the hall (the cedars of data/montana.ts colossalTrees), one mesh each. */
export function buildGiantTrees(trees: readonly PlacedTree[]): THREE.Group {
  const g = new THREE.Group();
  g.name = "arboles-colosales";
  const map = barkTexture();
  const woodMat = new THREE.MeshLambertMaterial({ vertexColors: true, ...(map ? { map } : {}) });
  const ids = new Set(trees.map((t) => t.def.id));
  for (const t of colossalTrees()) {
    if (!ids.has(t.id)) continue;
    const tree = new THREE.Group();
    tree.name = `arbol-colosal:${t.id}`;
    const wood = new THREE.Mesh(woodOf(t), woodMat);
    wood.name = "arbol-madera";
    tree.add(wood);
    g.add(tree);
  }
  return g;
}
