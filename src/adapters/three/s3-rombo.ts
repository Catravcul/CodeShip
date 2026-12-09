import * as THREE from "three";
import { HOLLOW, NAVE } from "@modules/aerial-sanctuary/data/montana";
import { LOWER_HALF, NADIR, SGR_A_NADIR, lowerFacePoint, lowerWallPoint, nadirPoint } from "@modules/aerial-sanctuary/data/rombo";
import type { ChartPoint } from "@modules/aerial-sanctuary/data/cielo-nave";
import { CONSTELLATIONS, constellationLabel } from "@modules/aerial-sanctuary/data/constelaciones";

/**
 * THE RHOMBUS' LOWER HALF, drawn (D17, D23; data/rombo.ts; docs/design/montana-hueca.md «El rombo»): under the clear
 * lake, the four lower walls (0 to −200 m) and the four lower faces down to the nadir, all of it space, with
 * Sagittarius A* at its point, facing the Sun's mural at the apex. One surface whose uv is the lower chart (nadirPoint,
 * held at its rim past its edge, where it is dark), one canvas, and two point clouds of stars: three draw calls, unlit
 * and unfogged (it is space: seen through the water too). The murals of the lower walls are T36's (data/muros-nave.ts
 * `muralPoint` reaches them).
 */

/** The lower chart's canvas, px (ours: ~9.6 px a degree, for the constellations' names round Sagittarius A*; the stars are points). */
export const NADIR_PX = 1536;
/** Past this radius the chart fades to the dark of space (the lower walls), as the upper one (s3-wall-art.ts). */
const CHART_FADE = 0.86;

/** The canvas's uv of a chart point (|c| ≤ 1): east to the left, north up, so it reads upright looking down from the south. */
export const nadirUv = (c: ChartPoint): { u: number; v: number } => ({ u: (1 - c.x) / 2, v: (1 + c.y) / 2 });

/**
 * The lower half's surface, with no texture (it builds without a canvas): the four lower walls from the lake's surface to
 * their foot and the four lower faces to the nadir, `rows` rows a face, its uv the lower chart.
 */
export function lowerSurface(rows = 36): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const put = (p: { x: number; y: number; z: number }) => {
    pos.push(p.x, p.y, p.z);
    const c = nadirPoint(p);
    const r = Math.hypot(c.x, c.y);
    const k = r > 0.995 ? 0.995 / r : 1;
    const t = nadirUv({ x: c.x * k, y: c.y * k });
    uv.push(t.u, t.v);
  };
  const N = rows;
  const slant = LOWER_HALF.faceSlant;
  const ys = [LOWER_HALF.waistY, -60, -130, LOWER_HALF.wallFootY];
  for (let face = 0; face < 4; face++) {
    // Row j (0 the wall's foot … N the nadir) has N − j + 1 points across the face.
    const at = (j: number, i: number) => {
      const n = N - j;
      const u = n === 0 ? 0 : (-1 + (2 * i) / n) * NAVE.half * (1 - j / N);
      return lowerFacePoint(face, u, (j / N) * slant);
    };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N - j; i++) {
        put(at(j, i));
        put(at(j + 1, i));
        put(at(j, i + 1));
        if (i < N - j - 1) {
          put(at(j, i + 1));
          put(at(j + 1, i));
          put(at(j + 1, i + 1));
        }
      }
    // The lower wall over it, from the lake's surface down to its foot.
    for (let i = 0; i < N; i++) {
      const u0 = (i / N) * 2 * NAVE.half;
      const u1 = ((i + 1) / N) * 2 * NAVE.half;
      for (let k = 0; k + 1 < ys.length; k++) {
        const a = lowerWallPoint(face, u0, ys[k]!);
        const b = lowerWallPoint(face, u1, ys[k]!);
        const c = lowerWallPoint(face, u1, ys[k + 1]!);
        const d = lowerWallPoint(face, u0, ys[k + 1]!);
        for (const p of [a, c, b, a, d, c]) put(p);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geo;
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
function dot(g: G, x: number, y: number, r: number, colour: string): void {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/**
 * The lower chart: the dark of space, faint far nebulae, the warm glow of the galaxy's bulge round its middle and, at
 * the nadir, Sagittarius A* as the EHT saw it (a black shadow in an orange ring with three bright knots, 2022), its name
 * under it, read from the gates. Towards the chart's edge, the dark (the lower walls). Drawn once.
 */
function drawNadir(g: G): void {
  const S = NADIR_PX;
  const C = S / 2;
  const at = (c: ChartPoint) => {
    const t = nadirUv(c);
    return { x: t.u * S, y: (1 - t.v) * S };
  };
  const r = rng(2208);
  g.fillStyle = "#02040c";
  g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter";
  // Far nebulae, violet and blue, and a grain of unresolved stars (the sharp ones are points).
  for (let i = 0; i < 40; i++) glow(g, r() * S, r() * S, S * (0.04 + r() * 0.1), `rgba(${i % 3 ? "90,60,160" : "40,110,150"},0.22)`, `rgba(${i % 3 ? "70,50,130" : "30,90,130"},0.08)`);
  for (let i = 0; i < 3500; i++) dot(g, r() * S, r() * S, 0.5 + r() * 0.6, `rgba(${r() < 0.3 ? "255,230,200" : "220,228,255"},${0.12 + r() * 0.3})`);
  // The bulge: old warm stars thick round the galaxy's middle (an exponential glow, ours).
  const o = at({ x: 0, y: 0 });
  glow(g, o.x, o.y, 0.5 * C, "rgba(255,222,170,0.55)", "rgba(235,200,160,0.18)");
  for (let i = 0; i < 2500; i++) {
    const d = Math.min(0.6, -0.12 * Math.log(Math.max(1e-6, r()))) * C;
    const a = r() * Math.PI * 2;
    dot(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, 0.6 + r() * 0.8, `rgba(255,${200 + Math.floor(r() * 40)},${150 + Math.floor(r() * 60)},${0.2 + r() * 0.4})`);
  }
  g.globalCompositeOperation = "source-over";
  // Sagittarius A* (EHT, 2022), out of scale.
  const Rs = (SGR_A_NADIR.drawnDeg / NADIR.thetaMaxDeg) * C;
  dot(g, o.x, o.y, Rs * 1.55, "#07030a");
  const ring = g.createRadialGradient(o.x, o.y, Rs * 0.55, o.x, o.y, Rs * 1.3);
  ring.addColorStop(0, "rgba(0,0,0,0)");
  ring.addColorStop(0.35, "#c2410c");
  ring.addColorStop(0.6, "#fb923c");
  ring.addColorStop(1, "rgba(120,30,0,0)");
  g.fillStyle = ring;
  g.beginPath();
  g.arc(o.x, o.y, Rs * 1.3, 0, Math.PI * 2);
  g.fill();
  for (const a of [0.6, 2.5, 4.4]) glow(g, o.x + Math.cos(a) * Rs * 0.92, o.y - Math.sin(a) * Rs * 0.92, Rs * 0.3, "rgba(255,225,160,0.85)", "rgba(255,190,110,0.4)");
  dot(g, o.x, o.y, Rs * 0.5, "#000");
  // Its name over it (the north side: the constellations' figures crowd its south, and seen from the gates the near side
  // is stretched), upright for whoever looks down from the south.
  const px = S / 1024;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,0.9)";
  g.shadowBlur = 6;
  g.fillStyle = "#ffd9a0";
  g.font = `600 ${Math.round(20 * px)}px sans-serif`;
  g.fillText("Sagitario A*", o.x, o.y - Rs * 1.6 - 14 * px);
  g.fillStyle = "#e8cfa8";
  g.font = `${Math.round(11 * px)}px sans-serif`;
  g.fillText("4,3 millones de soles · el centro de la Vía Láctea", o.x, o.y - Rs * 1.6 - 34 * px);
  // The constellations round it (D17, data/constelaciones.ts): their names small and faint, as on the IAU's charts; their
  // lines and stars are drawn in front (s3-wall-art.ts buildThreads), so they stay sharp.
  g.fillStyle = "rgba(160,185,235,0.75)";
  g.font = `italic ${Math.round(13 * px)}px sans-serif`;
  for (const c of CONSTELLATIONS) {
    const q = at(constellationLabel(c));
    g.fillText(c.name.toUpperCase(), q.x, q.y);
  }
  g.shadowBlur = 0;
  // The chart's edge fades into the dark of space (the lower walls: past it, uv is held at its rim).
  const fade = g.createRadialGradient(C, C, CHART_FADE * C, C, C, C);
  fade.addColorStop(0, "rgba(2,4,12,0)");
  fade.addColorStop(1, "rgba(2,4,12,1)");
  g.fillStyle = fade;
  g.fillRect(0, 0, S, S);
}

/** `n` points spread over the lower half's surface (by area), 0,6 m inside it. */
function lowerStars(n: number, r: () => number): Float32Array {
  const out = new Float32Array(n * 3);
  const slant = LOWER_HALF.faceSlant;
  const wallArea = 2 * NAVE.half * -LOWER_HALF.wallFootY;
  const faceArea = NAVE.half * slant;
  for (let i = 0; i < n; i++) {
    const face = Math.floor(r() * 4);
    let p: { x: number; y: number; z: number };
    if (r() < wallArea / (wallArea + faceArea)) p = lowerWallPoint(face, r() * 2 * NAVE.half, LOWER_HALF.wallFootY * r());
    else {
      // Uniform over the triangle: s down the slope, u across what is left of the face there.
      const t = 1 - Math.sqrt(r());
      p = lowerFacePoint(face, (r() * 2 - 1) * NAVE.half * (1 - t), t * slant);
    }
    const v = new THREE.Vector3(HOLLOW.x - p.x, LOWER_HALF.waistY - 300 - p.y, HOLLOW.z - p.z).normalize().multiplyScalar(0.6);
    out.set([p.x + v.x, p.y + v.y, p.z + v.z], i * 3);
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

/** The lower half (null without a canvas: tests, the server): its surface with the lower chart, and its stars. */
export function buildLowerHalf(): THREE.Group | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = NADIR_PX;
  const g = c.getContext("2d");
  if (!g) return null;
  drawNadir(g);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const group = new THREE.Group();
  group.name = "nave-rombo-abajo";
  const surface = new THREE.Mesh(lowerSurface(), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, fog: false }));
  surface.name = "nave-abajo-sagitario";
  group.add(surface);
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
