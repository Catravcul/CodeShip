import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The shapes of a person's body, face and hair (Berón 2026-11-28: «la imagen de perfil de la magnate se vería mejor…
 * con threejs tienes más apertura a crear caras y cuerpos/vestimenta más fiel a los diseños»). Rounded, sculpted
 * parts in place of Cold Sanctuary's cubes, each sized to the cube it replaces so the skeleton (body/domain/skeleton.ts
 * `CUBE_FIGURE`) and every yoga posture's contacts stay exactly as they were: the parts are only what is drawn.
 *
 * Every function returns geometry in its joint's frame (figure faces +Z, limbs hang along −Y). Parts of one colour
 * are merged into one geometry; parts of several colours carry vertex colours, so a head is a few draw calls.
 */

/** The shape of a body: feminine or not, broad (+) or slim (−), how marked the waist and hips are. */
export interface BodyShape {
  readonly feminine: boolean;
  /** −0,3 slim … +0,4 broad (looks.ts `build`). */
  readonly build: number;
  /** 0 straight … 1 a marked hourglass (Nevaeh's sheet). */
  readonly curves: number;
  /** Wide trousers (bloomers, Nevaeh): the legs drawn fuller. */
  readonly baggy?: boolean;
  /** Full, puffed sleeves (Nevaeh's bolero). */
  readonly puff?: boolean;
}

const cache = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
};

/**
 * A body of revolution from its profile: `[y, r]` pairs from the bottom up, smoothed; `depth` squashes it front to
 * back (a torso is wider than deep). `open` leaves a gap of that many radians at the front (an open vest).
 */
export function lathe(profile: readonly (readonly [number, number])[], depth = 1, seg = 8, open = 0): THREE.BufferGeometry {
  const curve = new THREE.SplineCurve(profile.map(([y, r]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(Math.max(6, Math.round(profile.length * 1.5))).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, seg, open / 2, Math.PI * 2 - open);
  g.scale(1, 1, depth);
  g.computeVertexNormals();
  return g;
}

/** An ellipsoid of radii (rx, ry, rz) centred at (x, y, z). */
export function ellipsoid(rx: number, ry: number, rz: number, x = 0, y = 0, z = 0, w = 8, h = 6): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, w, h);
  g.scale(rx, ry, rz);
  g.translate(x, y, z);
  return g;
}

/** Paints a geometry one colour (vertex colours), to merge parts of several colours into one mesh. */
export function tint(g: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  const c = new THREE.Color(hex);
  const n = g.getAttribute("position").count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

/** Many parts into one geometry (all indexed, same attributes). */
export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const keep = parts.map((p) => (p.index ? p : p.setIndex([...Array(p.getAttribute("position").count).keys()])));
  const hasColor = keep.some((p) => p.getAttribute("color"));
  for (const p of keep) {
    if (hasColor && !p.getAttribute("color")) tint(p, 0xffffff);
    for (const k of Object.keys(p.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) p.deleteAttribute(k);
    if (!p.getAttribute("uv")) p.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(p.getAttribute("position").count * 2), 2));
  }
  return mergeGeometries(keep) ?? new THREE.BufferGeometry();
}

// --- The body ------------------------------------------------------------------------------------------------------

const k = (s: BodyShape) => 1 + s.build * 0.55;
const key = (part: string, s: BodyShape) => `${part}:${s.feminine ? 1 : 0}:${s.build.toFixed(2)}:${s.curves.toFixed(2)}:${s.baggy ? 1 : 0}:${s.puff ? 1 : 0}`;

/** The pelvis (Hips), round, in the box 0,34 × 0,16 × 0,2 m. */
export const pelvisGeo = (s: BodyShape) => cached(key("pelvis", s), () => ellipsoid(0.165 * k(s) * (s.feminine ? 1.06 + 0.06 * s.curves : 1), 0.1, 0.11 * k(s) * (s.feminine ? 1.05 : 1), 0, -0.005, 0, 12, 8));

/** The lumbar spine (Back): from the hips up through the waist, in the box 0,38 × 0,24 × 0,22 m at 0,17. */
function lumbarProfile(s: BodyShape): [number, number][] {
  const hip = 0.165 * k(s) * (s.feminine ? 1.06 + 0.06 * s.curves : 1);
  const waist = (s.feminine ? 0.125 - 0.02 * s.curves : 0.145) * k(s);
  return [[-0.01, hip * 0.72], [0.06, hip * 0.95], [0.17, waist], [0.27, waist * 1.06], [0.33, (s.feminine ? 0.13 : 0.145) * k(s)]];
}
const LUMBAR_DEPTH = 0.66;
export const lumbarGeo = (s: BodyShape) => cached(key("lumbar", s), () => lathe(lumbarProfile(s), LUMBAR_DEPTH, 12));

/**
 * The chest (Chest): ribcage, shoulders and, for a woman, the bust; in the box 0,38 × 0,26 × 0,22 m at 0,13. The
 * shoulders reach out to the arms' sockets (±0,25 m, 0,23 m up).
 */
function chestProfile(s: BodyShape): [number, number][] {
  const w = k(s);
  const rib = (s.feminine ? 0.15 : 0.165) * w;
  return [[-0.04, (s.feminine ? 0.14 : 0.155) * w], [0.06, rib], [0.15, rib * 1.1], [0.205, rib * 1.08], [0.25, 0.08], [0.275, 0.045]];
}
const CHEST_DEPTH = 0.62;
export const chestGeo = (s: BodyShape) =>
  cached(key("chest", s), () => {
    const w = k(s);
    const parts = [lathe(chestProfile(s), CHEST_DEPTH, 12)];
    // The shoulders: a bar from socket to socket over the top of the ribcage (the trapezius and the deltoids' tops).
    const bar = new THREE.CapsuleGeometry(0.056 * w, 0.3, 3, 10);
    bar.rotateZ(Math.PI / 2);
    bar.scale(1, 0.8, 1.2);
    bar.translate(0, 0.212, -0.008);
    parts.push(bar);
    if (s.feminine) for (const x of [1, -1]) parts.push(ellipsoid(0.056 * w, 0.05 * w, 0.03 * w * (1 + 0.35 * s.curves), 0.045 * x, 0.105, 0.068));
    return merge(parts);
  });

/** The shoulders' bar again, a little bigger: a vest's or jacket's shoulders over the top's. */
export const shoulderOverGeo = (s: BodyShape) =>
  cached(key("shoulder-over", s), () => {
    const bar = new THREE.CapsuleGeometry(0.056 * k(s) + 0.008, 0.3, 3, 10);
    bar.rotateZ(Math.PI / 2);
    bar.scale(1, 0.8, 1.2);
    return bar.translate(0, 0.212, -0.008);
  });

/**
 * A garment over the torso, just outside the body between heights y0 and y1: «lumbar» (a corset, a jacket's lower
 * part) or «chest» (a vest or bolero, over the bust and shoulders); `open` radians open at the front.
 */
export function overGeo(s: BodyShape, where: "lumbar" | "chest", y0: number, y1: number, grow: number, open = 0): THREE.BufferGeometry {
  return cached(`${key("over-" + where, s)}:${y0}:${y1}:${grow}:${open}`, () => {
    const curve = new THREE.SplineCurve((where === "lumbar" ? lumbarProfile(s) : chestProfile(s)).map(([y, r]) => new THREE.Vector2(r, y)));
    const fem = s.feminine && where === "chest";
    const pts = curve.getPoints(24).filter((p) => p.y >= y0 && p.y <= y1);
    // Over the bust and the shoulders' bar.
    const prof = pts.map((p): [number, number] => [p.y, p.x * grow + (fem && p.y > 0.04 && p.y < 0.17 ? 0.018 * (1 + 0.35 * s.curves) * Math.sin(((p.y - 0.04) / 0.13) * Math.PI) : 0) ]);
    const first = prof[0]!;
    const last = prof[prof.length - 1]!;
    return lathe([[first[0] - 0.005, first[1] * 0.9], ...prof, [last[0] + 0.005, last[1] * 0.8]], (where === "lumbar" ? LUMBAR_DEPTH : CHEST_DEPTH) * 1.04, 12, open);
  });
}

/** The neck, from inside the chest up into the head. */
export const neckGeo = (s: BodyShape) => cached(key("neck", s), () => lathe([[-0.06, 0.05 * k(s)], [0.02, (s.feminine ? 0.037 : 0.044) * k(s)], [0.1, (s.feminine ? 0.036 : 0.043) * k(s)], [0.13, 0.03]], 1, 8));

/** The upper arm, shoulder to elbow (0,30 m). Puffed sleeves are drawn fuller. */
export const upperArmGeo = (s: BodyShape) =>
  cached(key("upper", s), () => {
    const f = (s.feminine ? 0.88 : 1) * k(s) * (s.puff ? 1.35 : 1);
    return lathe([[-0.315, 0], [-0.3, 0.036 * f], [-0.2, 0.043 * f], [-0.08, 0.052 * f], [0, 0.058 * f], [0.045, 0.04 * f], [0.06, 0]], 1, 8);
  });

/** The forearm, elbow to wrist (0,19 m of the 0,28: the hand is the rest). */
export const forearmGeo = (s: BodyShape) =>
  cached(key("fore", s), () => {
    const f = (s.feminine ? 0.86 : 1) * k(s);
    return lathe([[-0.205, 0], [-0.195, 0.026 * f], [-0.15, 0.03 * f], [-0.05, 0.039 * f], [0.0, 0.037 * f], [0.025, 0]], 1, 8);
  });

/** A puffed sleeve's lower part, gathered at a cuff over the wrist. */
export const puffForeGeo = (s: BodyShape) => cached(key("puff-fore", s), () => lathe([[-0.2, 0], [-0.19, 0.032], [-0.16, 0.045], [-0.06, 0.052], [0.01, 0.044], [0.03, 0]], 1, 8));

/**
 * The hand at the end of the forearm, its palm toward the thigh: the palm (where the skeleton puts the palm's
 * contact, 0,28 m down) and the thumb forward.
 */
export const handGeo = (s: BodyShape) =>
  cached(key("hand", s), () => {
    const f = s.feminine ? 0.9 : 1;
    const thumb = ellipsoid(0.012 * f, 0.028 * f, 0.012 * f, 0, -0.212, 0.03);
    thumb.rotateX(0.0);
    return merge([ellipsoid(0.02 * f, 0.05 * f, 0.04 * f, 0, -0.235, 0), thumb]);
  });

/** The thigh, hip to knee (0,44 m). */
export const thighGeo = (s: BodyShape) =>
  cached(key("thigh", s), () => {
    const f = k(s) * (s.feminine ? 1.04 + 0.06 * s.curves : 1) * (s.baggy ? 1.38 : 1);
    return lathe([[-0.47, 0], [-0.455, 0.048 * f], [-0.38, 0.055 * f], [-0.2, 0.073 * f], [-0.05, 0.082 * f], [0.03, 0.06], [0.05, 0]], 1, 8);
  });

/** The shin's profile, knee to ankle (0,42 m), with the calf; bloomers balloon below the knee and gather at the ankle. */
function shinProfile(s: BodyShape): [number, number][] {
  const f = k(s) * (s.feminine ? 0.92 : 1);
  if (s.baggy) return [[-0.43, 0], [-0.42, 0.036 * f], [-0.33, 0.045 * f], [-0.2, 0.068 * f], [-0.06, 0.075 * f], [0.02, 0.07 * f], [0.04, 0]];
  return [[-0.43, 0], [-0.42, 0.032 * f], [-0.33, 0.036 * f], [-0.13, 0.055 * f], [-0.03, 0.05 * f], [0.02, 0.045 * f], [0.035, 0]];
}

export const shinGeo = (s: BodyShape) => cached(key("shin", s), () => lathe(shinProfile(s), 1, 8));

/** A boot's shaft from the ankle up the shin, just outside it, with a rolled top (Nevaeh's laced boots). */
export const bootGeo = (s: BodyShape) =>
  cached(key("boot", s), () => {
    const curve = new THREE.SplineCurve(shinProfile(s).map(([y, r]) => new THREE.Vector2(r, y)));
    const pts = curve.getPoints(14).filter((p) => p.y < -0.17 && p.y > -0.42);
    const prof: [number, number][] = [[-0.44, 0], [-0.43, 0.046], ...pts.map((p): [number, number] => [p.y, Math.max(0.046, p.x + 0.009)])];
    const lastR = prof[prof.length - 1]![1];
    prof.push([-0.165, lastR + 0.006], [-0.15, 0]);
    return lathe(prof, 1, 8);
  });

/** A shoe on the foot: the old 0,12 × 0,06 × 0,22 m box (its sole on the floor), rounded. */
export const shoeGeo = () =>
  cached("shoe", () => {
    const g = new THREE.SphereGeometry(1, 10, 7);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      let y = p.getY(i);
      const z = p.getZ(i);
      if (y < -0.35) y = -0.35; // a flat sole
      p.setXYZ(i, x * 0.052 * (z > 0 ? 1.05 : 0.9), y * 0.06 - 0.009, z * 0.118 + 0.05);
    }
    g.computeVertexNormals();
    return g;
  });

/** A skirt from the waist, `len` m long, flaring to `flare`× the hips. */
export const skirtGeo = (len: number, flare: number) =>
  cached(`skirt:${len}:${flare}`, () => {
    const g = new THREE.CylinderGeometry(0.17, 0.17 * flare, len, 14, 1, true);
    g.scale(1, 1, 0.82);
    g.translate(0, 0.06 - len / 2, 0);
    return g;
  });

// --- The head -----------------------------------------------------------------------------------------------------

/** The cranium's centre and radii in the head's frame (where the old 0,22 × 0,25 × 0,22 m box was). */
export const HEAD = { y: 0.14, rx: 0.097, ry: 0.124, rz: 0.106 } as const;

/** Narrows the lower face toward the chin by the jaw's width (0,66 narrow … 0,92 wide) and flattens the face a little. */
function sculpt(x: number, y: number, z: number, jaw: number): [number, number, number] {
  const ny = (y - HEAD.y) / HEAD.ry;
  const chin = 0.5 + (jaw - 0.66) * 1.3;
  let sx = 1;
  if (ny < 0) sx = 1 - (1 - chin) * Math.pow(-ny, 1.5);
  let sz = 1;
  if (z > 0) sz = 0.94 - (ny < -0.3 ? 0.06 * (-ny - 0.3) : 0);
  // The back of the skull fuller above, tucked in toward the nape below.
  if (z < 0) sz = ny > -0.2 ? 1.06 : 1.06 - 0.35 * (-ny - 0.2);
  return [x * sx, y, z * sz];
}

/** A shell around the head at `grow`× its size, kept where `keep(polar, azimuth)` (polar 0 = top, azimuth 0 = front). */
function shell(grow: number, jaw: number, clamp: (az: number) => number, w = 14, h = 9): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, w, h);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    const az = Math.atan2(x, z);
    const polar = Math.acos(Math.max(-1, Math.min(1, y)));
    const lim = clamp(az);
    if (polar > lim) {
      const s = Math.sin(lim);
      const r = Math.hypot(x, z) || 1;
      x = (x / r) * s;
      z = (z / r) * s;
      y = Math.cos(lim);
    }
    const [sx, sy, sz] = sculpt(x * HEAD.rx * grow, HEAD.y + y * HEAD.ry * grow, z * HEAD.rz * grow, jaw);
    p.setXYZ(i, sx, sy, sz);
  }
  g.computeVertexNormals();
  return g;
}

/** Where the surface of the face is at (x, y): its depth z. */
export function faceZ(x: number, y: number, jaw: number): number {
  const ny = (y - HEAD.y) / HEAD.ry;
  const [sx] = sculpt(1, y, 0, jaw);
  const nx = x / (HEAD.rx * sx);
  const z = HEAD.rz * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return sculpt(0, y, z, jaw)[2];
}

/** The head itself: cranium, ears and nose, all skin. */
export function headGeo(jaw: number, feminine: boolean): THREE.BufferGeometry {
  return cached(`head:${jaw.toFixed(2)}:${feminine}`, () => {
    const skull = shell(1, jaw, () => Math.PI, 18, 12);
    const parts = [skull];
    for (const x of [1, -1]) {
      parts.push(ellipsoid(0.011, 0.025, 0.017, 0.094 * x, 0.128, -0.006));
    }
    // The nose: its bridge and a rounded tip.
    const zn = faceZ(0, 0.11, jaw);
    parts.push(ellipsoid(0.009, 0.024, 0.012, 0, 0.115, zn - 0.002));
    parts.push(ellipsoid(feminine ? 0.012 : 0.014, feminine ? 0.01 : 0.012, 0.012, 0, 0.096, faceZ(0, 0.096, jaw) + 0.006));
    return merge(parts);
  });
}

export interface FaceSpec {
  readonly jaw: number;
  readonly feminine: boolean;
  readonly eyes: number;
  readonly brows: number;
  readonly lips: number;
  readonly skin: number;
  /** A beard covers the chin: the lips sit a little forward on it. */
  readonly bearded: boolean;
}

/**
 * The face's features in one vertex-coloured geometry: large eyes (white, iris in the person's colour, pupil, a
 * light catch, the upper lid's line and, for a woman, lashes swept out), brows and lips. Drawn like the design
 * sheets: big readable eyes and a clear mouth.
 */
export function faceGeo(f: FaceSpec): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, c: number) => parts.push(tint(g, c));
  const ey = 0.136;
  for (const side of [1, -1]) {
    const ex = 0.037 * side;
    const ez = faceZ(ex, ey, f.jaw) - 0.004;
    const turn = new THREE.Matrix4().makeRotationY(0.32 * side);
    const at = new THREE.Matrix4().makeTranslation(ex, ey, ez).multiply(turn);
    const put = (g: THREE.BufferGeometry, c: number) => add(g.applyMatrix4(at), c);
    const h = f.feminine ? 0.0165 : 0.014;
    put(ellipsoid(0.019, h, 0.008, 0, 0, 0), 0xf7f5f0);
    put(new THREE.CircleGeometry(0.0115, 10).translate(0, -0.001, 0.0082), f.eyes);
    put(new THREE.CircleGeometry(0.0056, 8).translate(0, -0.001, 0.0086), 0x101014);
    put(new THREE.CircleGeometry(0.0028, 5).translate(0.0045 * side, 0.004, 0.009), 0xffffff);
    // The upper lid: a dark arc over the eye; a woman's thicker, with a flick of lashes at the outer corner.
    const lid = new THREE.TorusGeometry(0.0195, f.feminine ? 0.0032 : 0.0022, 3, 9, Math.PI * 0.95);
    lid.rotateZ(Math.PI * 0.025);
    lid.scale(1, (h / 0.0195) * 1.05, 1);
    put(lid.translate(0, 0.0, 0.006), 0x1a1414);
    if (f.feminine) {
      const flick = new THREE.BoxGeometry(0.012, 0.003, 0.003).rotateZ(0.5 * side).translate(0.02 * side, 0.006, 0.005);
      put(flick, 0x1a1414);
    }
    // The brow.
    const by = 0.168;
    const bz = faceZ(ex, by, f.jaw) + 0.002;
    const brow = new THREE.CapsuleGeometry(f.feminine ? 0.0028 : 0.0045, 0.03, 2, 4);
    brow.rotateZ(Math.PI / 2 + (f.feminine ? -0.22 : -0.1) * side);
    brow.rotateY(0.3 * side);
    add(brow.translate(ex + 0.002 * side, by, bz), f.brows);
  }
  // The lips: upper and lower.
  const my = 0.069;
  const mz = faceZ(0, my, f.jaw) + (f.bearded ? 0.008 : 0.001);
  const w = f.feminine ? 0.021 : 0.022;
  add(ellipsoid(w, f.feminine ? 0.0055 : 0.004, 0.008, 0, my + 0.004, mz), f.lips);
  add(ellipsoid(w * 0.88, f.feminine ? 0.0068 : 0.005, 0.0085, 0, my - 0.0045, mz), f.lips);
  return merge(parts);
}

// --- Hair ---------------------------------------------------------------------------------------------------------

export interface HairSpec {
  readonly style: string;
  readonly jaw: number;
  /** A straight, blunt fringe over the brows (Nevaeh). */
  readonly bangs?: boolean;
  /** Long locks down the front over the shoulders, to this many metres below the chin (Nevaeh, Doménica). */
  readonly frontLocks?: number;
  /** Parted in the middle (Doménica). */
  readonly parted?: boolean;
}

/** The hairline, polar angle from the crown, by azimuth (0 = forehead): low at the nape, higher over the face. */
const hairline = (front: number, side: number, back: number) => (az: number) => {
  const c = Math.cos(az);
  return c > 0 ? side + (front - side) * c : side + (back - side) * -c;
};

/** Hair falling from the head like a curtain, open at the face: from y `top` down `len` m, flaring a little. */
function curtain(top: number, len: number, grow: number, wavy: boolean, openHalf = 0.32 * Math.PI): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(1, 1, len, 16, 5, true, openHalf, Math.PI * 2 - 2 * openHalf);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const t = 0.5 - y / len; // 0 top … 1 bottom
    const a = Math.atan2(x, z);
    const wave = wavy ? 0.012 * Math.sin(t * 9 + a * 5) : 0;
    const r = (1 + 0.12 * t) * grow + wave / HEAD.rx;
    p.setXYZ(i, x * HEAD.rx * r, top - t * len, z * HEAD.rz * r * 1.05 - 0.006);
  }
  g.computeVertexNormals();
  return g;
}

/** A lock of hair: a flattened strand from (x, y0) down to y1, its width w. */
function lock(x: number, z: number, y0: number, y1: number, w: number, wavy: boolean): THREE.BufferGeometry {
  const len = y0 - y1;
  const g = new THREE.CapsuleGeometry(w, len, 2, 6, wavy ? 8 : 1);
  g.scale(1, 1, 0.45);
  if (wavy) {
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.008 * Math.sin(p.getY(i) * 40));
  }
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}

/**
 * One person's hair in one geometry, by style (looks.ts `HairStyle`, from Cold Sanctuary's CubeHair): a cap over the
 * skull to the hairline, and what falls from it (a bob, long or wavy hair, a ponytail, a bun, curls).
 */
export function hairGeo(h: HairSpec): THREE.BufferGeometry {
  const st = h.style;
  const parts: THREE.BufferGeometry[] = [];
  const P = Math.PI;
  const wavy = st === "largo-ondulado" || st === "rizado";
  const fringe = h.bangs ? 0.3 * P : h.parted ? 0.26 * P : 0.27 * P;
  if (st === "rapado") parts.push(shell(1.025, h.jaw, hairline(0.27 * P, 0.47 * P, 0.62 * P)));
  else if (st === "degradado") {
    parts.push(shell(1.03, h.jaw, hairline(0.27 * P, 0.47 * P, 0.6 * P)));
    parts.push(shell(1.12, h.jaw, hairline(0.3 * P, 0.3 * P, 0.32 * P)));
  } else if (st === "turbante" || st === "gorro-cocinero") parts.push(shell(1.03, h.jaw, hairline(0.28 * P, 0.47 * P, 0.6 * P)));
  else parts.push(shell(st === "rizado" ? 1.13 : st === "mono" || st === "coleta" ? 1.05 : 1.09, h.jaw, hairline(fringe, 0.5 * P, 0.66 * P)));
  if (st === "corto") parts.push(ellipsoid(0.07, 0.03, 0.05, 0, 0.245, 0.06));
  if (st === "rizado") {
    // Curls all over the crown and down to the ears (an even spiral of points over the skull).
    const N = 90;
    for (let i = 0; i < N; i++) {
      const polar = Math.acos(1 - (2 * (i + 0.5)) / N);
      const az = i * 2.399963;
      const a = Math.atan2(Math.sin(az), Math.cos(az));
      if (polar > 0.6 * P || (Math.abs(a) < 0.5 * P && polar > 0.27 * P)) continue;
      const r = 1.1;
      const x = Math.sin(polar) * Math.sin(az) * HEAD.rx * r;
      const z = Math.sin(polar) * Math.cos(az) * HEAD.rz * r;
      parts.push(ellipsoid(0.032, 0.032, 0.032, x, HEAD.y + Math.cos(polar) * HEAD.ry * r, z, 5, 4));
    }
  }
  if (h.bangs) {
    // A blunt fringe straight across the brows.
    parts.push(shell(1.12, h.jaw, (az) => (Math.abs(az) < 0.36 * P ? 0.43 * P : Math.abs(az) < 0.5 * P ? 0.43 * P - (Math.abs(az) - 0.36 * P) * 1.2 : 0.3 * P), 16, 10));
  }
  const top = HEAD.y + 0.02;
  if (st === "bob") parts.push(curtain(top, 0.2, 1.14, false));
  if (st === "media-melena") parts.push(curtain(top, 0.2, 1.03, false, 0.4 * P));
  if (st === "largo") parts.push(curtain(top, 0.44, 1.12, false));
  if (st === "largo-ondulado") parts.push(curtain(top, 0.46, 1.16, true));
  if (st === "coleta") {
    parts.push(ellipsoid(0.028, 0.02, 0.028, 0, 0.19, -0.11));
    parts.push(lock(0, -0.135, 0.18, -0.08, 0.035, false).rotateX(0.0));
  }
  if (st === "mono") parts.push(ellipsoid(0.052, 0.045, 0.05, 0, 0.255, -0.075));
  if (h.frontLocks !== undefined) for (const s of [1, -1]) parts.push(lock(0.095 * s, 0.035, 0.17, 0.02 - h.frontLocks, 0.028, wavy || !!h.parted));
  return merge(parts);
}

/** A beard by style: a shell over the jaw and chin, longer for «larga»; «de-dias» is stubble. */
export function beardGeo(style: string, jaw: number): THREE.BufferGeometry {
  const P = Math.PI;
  const parts: THREE.BufferGeometry[] = [];
  if (style === "perilla") {
    parts.push(ellipsoid(0.022, 0.024, 0.014, 0, 0.034, faceZ(0, 0.034, jaw) + 0.002));
    parts.push(ellipsoid(0.024, 0.006, 0.008, 0, 0.083, faceZ(0, 0.083, jaw) + 0.004));
  } else {
    const g = shell(style === "de-dias" ? 1.012 : 1.05, jaw, (az) => (Math.abs(az) < 0.62 * P ? P : 0.0));
    // Keep only the lower face: push the rest inside the head.
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.1 || p.getZ(i) < -0.02) p.setXYZ(i, p.getX(i) * 0.5, Math.min(p.getY(i), 0.1), Math.max(p.getZ(i) * 0.5, -0.01));
    g.computeVertexNormals();
    parts.push(g);
    if (style === "larga") parts.push(new THREE.ConeGeometry(0.06, 0.18, 8).rotateX(P).translate(0, -0.06, 0.07));
    if (style !== "de-dias") parts.push(ellipsoid(0.028, 0.008, 0.01, 0, 0.083, faceZ(0, 0.083, jaw) + 0.004));
  }
  return merge(parts);
}

/** A moustache alone (Néstor's). */
export const moustacheGeo = (jaw: number) => {
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [1, -1]) parts.push(ellipsoid(0.02, 0.007, 0.009, 0.014 * s, 0.081, faceZ(0, 0.081, jaw) + 0.004).rotateZ(0));
  return merge(parts);
};
