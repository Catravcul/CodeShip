import * as THREE from "three";
import { HOLLOW, NAVE } from "@modules/aerial-sanctuary/data/montana";
import { ESFERA, nadirPoint } from "@modules/aerial-sanctuary/data/esfera";
import type { ChartPoint } from "@modules/aerial-sanctuary/data/cielo-nave";

/**
 * THE SPHERE, drawn (D36, Berón 2026-12-10: «¿puedes cambiar el rombo a una esfera?»; data/esfera.ts;
 * docs/design/montana-hueca.md «La esfera»): its two halves as latitude-longitude meshes (sphereSurface), each with its
 * chart as uv. Here the lower one's stars, two point clouds (two draw calls, unlit and unfogged: it is space). Both
 * halves' Milky Way (the lower one its mirror since D63, T59) are s3-wall-art.ts buildSky, on the same mesh; `lowerSurface`
 * keeps the lower chart (nadirPoint) of D36. Before (T35–T42),
 * s3-rombo.ts: the rhombus' lower walls and faces.
 */


/** The canvas's uv of a chart point (|c| ≤ 1): east to the left, north up, so it reads upright looking down from the south. */
export const nadirUv = (c: ChartPoint): { u: number; v: number } => ({ u: (1 - c.x) / 2, v: (1 + c.y) / 2 });

/** The meshes' rows a half (pole to equator) and segments round: fine enough for the charts' curve and the murals' pull. */
export const SPHERE_MESH = { rows: 32, segs: 96 } as const;
/**
 * How far out of the sphere its mesh's points are, m: the facets' planes stay outside the sphere (a circumscribed mesh),
 * so the murals, the threads and the stars painted just inside it (≥ 0,6 m) are always in front of it.
 */
export const SPHERE_MESH_OUT_M = (() => {
  const dt = Math.PI / 2 / SPHERE_MESH.rows / 2;
  const df = Math.PI / SPHERE_MESH.segs;
  return Math.ceil(((ESFERA.r + 0.2) / (Math.cos(dt) * Math.cos(df)) - ESFERA.r) * 10) / 10;
})();

/** A gap in a band of the mesh: from `phi0` to `phi1` (radians, from east towards north), under `y` m over the lake. */
export interface SphereGap {
  readonly phi0: number;
  readonly phi1: number;
  readonly y: number;
}

/**
 * Half the sphere as one geometry (no texture: it builds without a canvas): `upper` from the equator to the upper pole,
 * else to the lower one; its points SPHERE_MESH_OUT_M out of the sphere, its uv `uvOf` of each point (on the sphere),
 * open in `gaps` (the gates' tunnels: their band's top is a row of its own, and their sides cut its segments).
 * Its triangles face the middle.
 */
export function sphereSurface(upper: boolean, uvOf: (p: { x: number; y: number; z: number }) => { u: number; v: number }, gaps: readonly SphereGap[] = []): THREE.BufferGeometry {
  const R = ESFERA.r;
  const C = ESFERA.centre;
  const rv = R + SPHERE_MESH_OUT_M;
  const sg = upper ? 1 : -1;
  // Rows: polar angle from the equator to the pole; the gaps' tops as rows of their own.
  const ths = new Set<number>();
  for (let j = 0; j <= SPHERE_MESH.rows; j++) ths.add((Math.PI / 2) * (1 - j / SPHERE_MESH.rows));
  for (const g of gaps) ths.add(Math.acos(Math.min(1, g.y / R)));
  const rows = [...ths].sort((a, b) => b - a);
  const phis = new Set<number>();
  for (let i = 0; i <= SPHERE_MESH.segs; i++) phis.add((2 * Math.PI * i) / SPHERE_MESH.segs);
  const norm = (f: number) => ((f % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  for (const g of gaps) for (const f of [g.phi0, g.phi1]) phis.add(norm(f));
  const cols = [...phis].sort((a, b) => a - b);
  const pos: number[] = [];
  const uv: number[] = [];
  const pt = (th: number, f: number) => ({ x: Math.sin(th) * Math.cos(f), y: sg * Math.cos(th), z: Math.sin(th) * Math.sin(f) });
  const put = (th: number, f: number) => {
    const d = pt(th, f);
    pos.push(C.x + d.x * rv, C.y + d.y * rv, C.z + d.z * rv);
    const t = uvOf({ x: C.x + d.x * R, y: C.y + d.y * R, z: C.z + d.z * R });
    uv.push(t.u, t.v);
  };
  const inGap = (th0: number, th1: number, f0: number, f1: number) => {
    const yTop = R * Math.cos(Math.min(th0, th1));
    const fm = (f0 + f1) / 2;
    return upper && gaps.some((g) => yTop <= g.y + 1e-6 && fm > norm(g.phi0) && fm < norm(g.phi1));
  };
  for (let j = 0; j + 1 < rows.length; j++) {
    const a = rows[j]!;
    const b = rows[j + 1]!;
    for (let i = 0; i + 1 < cols.length; i++) {
      const f0 = cols[i]!;
      const f1 = cols[i + 1]!;
      if (inGap(a, b, f0, f1)) continue;
      // Wound to face the middle (seen from inside), on both halves.
      if (upper) {
        put(a, f0); put(b, f0); put(a, f1);
        if (b > 1e-9) { put(a, f1); put(b, f0); put(b, f1); }
      } else {
        put(a, f0); put(a, f1); put(b, f0);
        if (b > 1e-9) { put(a, f1); put(b, f1); put(b, f0); }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geo;
}

/** The lower half's surface: its uv the lower chart (nadirPoint, held at its rim past its edge). */
export function lowerSurface(): THREE.BufferGeometry {
  return sphereSurface(false, (p) => {
    const c = nadirPoint(p);
    const r = Math.hypot(c.x, c.y);
    const k = r > 0.995 ? 0.995 / r : 1;
    return nadirUv({ x: c.x * k, y: c.y * k });
  });
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type G = CanvasRenderingContext2D;
function glow(g: G, x: number, y: number, r: number, inner: string, mid: string): void {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, inner);
  q.addColorStop(0.4, mid);
  q.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = q;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** `n` points spread over the lower half of the sphere (by area), 0,6 m inside it. */
function lowerStars(n: number, r: () => number): Float32Array {
  const out = new Float32Array(n * 3);
  const R = ESFERA.r - 0.6;
  for (let i = 0; i < n; i++) {
    // Uniform on the half: its height uniform (Archimedes), its azimuth uniform.
    const y = -r();
    const f = r() * Math.PI * 2;
    const h = Math.sqrt(1 - y * y);
    out.set([HOLLOW.x + R * h * Math.cos(f), NAVE.waistY + R * y, HOLLOW.z + R * h * Math.sin(f)], i * 3);
  }
  return out;
}

/** A soft round dot (the stars' sprite). */
function dotTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  glow(g, 16, 16, 16, "rgba(255,255,255,1)", "rgba(255,255,255,0.55)");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * The lower half's stars (null without a canvas: tests, the server). Its surface is the Milky Way seen from its other
 * side since D63 (T59: s3-wall-art.ts buildSky, lowerSkySurface); before, a night of nebulae on the lower chart.
 */
export function buildLowerHalf(): THREE.Group | null {
  if (typeof document === "undefined") return null;
  const group = new THREE.Group();
  group.name = "nave-esfera-abajo";
  const r = rng(1977);
  const tints = [0xcfdcff, 0xf4f6ff, 0xfff1dc, 0xffd9b0, 0xaec6ff];
  const sprite = dotTexture();
  for (const [n, size, name] of [[7000, 2, "nave-abajo-estrellas"], [450, 4, "nave-abajo-estrellas-brillantes"]] as const) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(lowerStars(n, r), 3));
    const col = new Float32Array(n * 3);
    const q = new THREE.Color();
    for (let i = 0; i < n; i++) {
      q.setHex(tints[Math.floor(r() * tints.length)]!).multiplyScalar(0.55 + r() * 0.45);
      col.set([q.r, q.g, q.b], i * 3);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pts.name = name;
    // Before the murals and the threads that go over them (T36), and the lake's water after.
    pts.renderOrder = -3;
    group.add(pts);
  }
  return group;
}
