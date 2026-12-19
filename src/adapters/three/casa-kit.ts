import * as THREE from "three";
import type { Rect } from "@modules/casa-santuario/domain/casa";

/**
 * The building kit of the Casa Santuario (src/casa-santuario.ts): boxes, cylinders, walls with their door gaps and
 * foliage as instanced balls, each solid piece leaving its footprint as an obstacle for her walk (what is drawn is what
 * stops her). One kit per compartment; `cerrar()` turns the foliage into instanced meshes.
 */
const MATS = new Map<string, THREE.MeshStandardMaterial>();
export interface MatOpts {
  readonly rough?: number;
  readonly metal?: number;
  readonly emissive?: number;
  readonly emissiveIntensity?: number;
  readonly opacity?: number;
  readonly map?: THREE.Texture;
  readonly side?: THREE.Side;
}
export function mat(color: number, o: MatOpts = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${o.rough ?? 0.7}|${o.metal ?? 0}|${o.emissive ?? 0}|${o.emissiveIntensity ?? 1}|${o.opacity ?? 1}|${o.map?.uuid ?? ""}|${o.side ?? 0}`;
  let m = MATS.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0, side: o.side ?? THREE.FrontSide });
    if (o.emissive !== undefined) {
      m.emissive = new THREE.Color(o.emissive);
      m.emissiveIntensity = o.emissiveIntensity ?? 1;
    }
    if (o.opacity !== undefined && o.opacity < 1) {
      m.transparent = true;
      m.opacity = o.opacity;
      m.depthWrite = false;
    }
    if (o.map) m.map = o.map;
    MATS.set(key, m);
  }
  return m;
}

/** The palette (Berón's references: warm wood, travertine, brass; the dark gym; white hospital). */
export const C = {
  roble: 0xc8a27a,
  nogal: 0x6e4a2e,
  travertino: 0xe8e0d2,
  blanco: 0xf4f4f2,
  hueso: 0xefe9df,
  cesped: 0x5f9a3a,
  oscuro: 0x1d1f22,
  goma: 0x2a2c2f,
  acero: 0x9aa0a6,
  negro: 0x16171a,
  laton: 0xb08a4a,
  vidrio: 0xbfd8e0,
  hoja: 0x3f7a3a,
  hoja2: 0x5b8f45,
  hoja3: 0x2f5f33,
  tierra: 0x5a3f2b,
  lino: 0xd8cdb9,
} as const;

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
const BALL = new THREE.SphereGeometry(1, 10, 8);

export class Kit {
  readonly g = new THREE.Group();
  readonly obst: Rect[] = [];
  readonly circ: { x: number; z: number; r: number }[] = [];
  private readonly bolas = new Map<number, THREE.Matrix4[]>();

  /** A box by its centre and size; `solido` leaves its footprint as an obstacle. */
  caja(x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material, solido = false, rotY = 0): THREE.Mesh {
    const b = new THREE.Mesh(BOX, m);
    b.scale.set(w, h, d);
    b.position.set(x, y, z);
    b.rotation.y = rotY;
    this.g.add(b);
    if (solido) {
      const c = Math.abs(Math.cos(rotY));
      const s = Math.abs(Math.sin(rotY));
      const hw = (w * c + d * s) / 2;
      const hd = (w * s + d * c) / 2;
      this.obst.push({ x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd });
    }
    return b;
  }

  /** A box by its floor footprint, from y0 to y1. */
  bloque(r: Rect, y0: number, y1: number, m: THREE.Material, solido = false): THREE.Mesh {
    return this.caja((r.x0 + r.x1) / 2, (y0 + y1) / 2, (r.z0 + r.z1) / 2, r.x1 - r.x0, y1 - y0, r.z1 - r.z0, m, solido);
  }

  cil(x: number, y: number, z: number, r: number, h: number, m: THREE.Material, solido = false, rTop = r): THREE.Mesh {
    const geo = rTop === r ? CYL : new THREE.CylinderGeometry(rTop, r, 1, 20);
    const c = new THREE.Mesh(geo, m);
    c.scale.set(rTop === r ? r : 1, h, rTop === r ? r : 1);
    c.position.set(x, y + h / 2, z);
    this.g.add(c);
    if (solido) this.circ.push({ x, z, r });
    return c;
  }

  bola(x: number, y: number, z: number, r: number, m: THREE.Material, sy = 1): THREE.Mesh {
    const b = new THREE.Mesh(BALL, m);
    b.scale.set(r, r * sy, r);
    b.position.set(x, y, z);
    this.g.add(b);
    return b;
  }

  /** Foliage: many balls of a colour become one instanced mesh at `cerrar()`. */
  hoja(x: number, y: number, z: number, r: number, color: number = C.hoja): void {
    const l = this.bolas.get(color) ?? [];
    l.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(r, r * 0.85, r)));
    this.bolas.set(color, l);
  }

  /** A potted plant (a monstera, a ficus, a palm) of height `h`. */
  maceta(x: number, z: number, h = 1.2, potColor: number = C.blanco, y = 0): void {
    this.cil(x, y, z, 0.22, 0.42, mat(potColor, { rough: 0.5 }), true, 0.26);
    const n = Math.max(3, Math.round(h * 4));
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const t = i / n;
      this.hoja(x + Math.cos(a) * 0.22 * (0.5 + t), y + 0.45 + t * (h - 0.4), z + Math.sin(a) * 0.22 * (0.5 + t), 0.16 + 0.1 * (1 - t), [C.hoja, C.hoja2, C.hoja3][i % 3]!);
    }
  }

  /** A tree: trunk and crown (m). */
  arbol(x: number, z: number, h: number, copa: number, y = 0, solido = true): void {
    this.cil(x, y, z, Math.max(0.06, copa * 0.08), h * 0.7, mat(0x6a4a30, { rough: 0.9 }), solido, Math.max(0.04, copa * 0.05));
    for (let i = 0; i < 9; i++) {
      const a = i * 2.1;
      const rr = i === 0 ? 0 : copa * 0.55;
      this.hoja(x + Math.cos(a) * rr, y + h * 0.75 + (i % 3) * copa * 0.25, z + Math.sin(a) * rr, copa * (i === 0 ? 0.7 : 0.5), [C.hoja, C.hoja2, C.hoja3][i % 3]!);
    }
  }

  /**
   * An axis-aligned wall from (x0, z0) to (x1, z1) (one of them equal), 0,15 m thick, with door gaps along it
   * ([from, to] measured along the wall from its start). Solid (obstacles) except the gaps; a lintel over each gap.
   */
  muro(x0: number, z0: number, x1: number, z1: number, alto: number, m: THREE.Material, huecos: readonly (readonly [number, number])[] = [], grosor = 0.15, dintel = 2.2): void {
    const largo = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / largo;
    const uz = (z1 - z0) / largo;
    const tramos: [number, number][] = [];
    let a = 0;
    for (const [h0, h1] of [...huecos].sort((p, q) => p[0] - q[0])) {
      if (h0 > a) tramos.push([a, h0]);
      // The lintel over the gap.
      const c = (h0 + h1) / 2;
      this.caja(x0 + ux * c, (dintel + alto) / 2, z0 + uz * c, Math.abs(ux) * (h1 - h0) + Math.abs(uz) * grosor, alto - dintel, Math.abs(uz) * (h1 - h0) + Math.abs(ux) * grosor, m);
      a = h1;
    }
    if (a < largo) tramos.push([a, largo]);
    for (const [t0, t1] of tramos) {
      const c = (t0 + t1) / 2;
      this.caja(x0 + ux * c, alto / 2, z0 + uz * c, Math.abs(ux) * (t1 - t0) + Math.abs(uz) * grosor, alto, Math.abs(uz) * (t1 - t0) + Math.abs(ux) * grosor, m, true);
    }
  }

  /** A glass wall (transparent, with mullions every `paso` m), solid. */
  cristal(x0: number, z0: number, x1: number, z1: number, alto: number, paso = 1.5, marco: number = C.negro): void {
    const largo = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / largo;
    const uz = (z1 - z0) / largo;
    this.caja((x0 + x1) / 2, alto / 2, (z0 + z1) / 2, Math.abs(ux) * largo + Math.abs(uz) * 0.04, alto, Math.abs(uz) * largo + Math.abs(ux) * 0.04, mat(C.vidrio, { opacity: 0.16, rough: 0.05, metal: 0.3 }), true);
    const mm = mat(marco, { metal: 0.6, rough: 0.4 });
    for (let s = 0; s <= largo + 1e-6; s += paso) this.caja(x0 + ux * s, alto / 2, z0 + uz * s, 0.06, alto, 0.06, mm);
    this.caja((x0 + x1) / 2, alto - 0.04, (z0 + z1) / 2, Math.abs(ux) * largo + 0.06, 0.08, Math.abs(uz) * largo + 0.06, mm);
  }

  /** A canvas texture drawn once (patterns: carved wood, a painting, a skyline). */
  static lienzo(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.Texture {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    draw(cv.getContext("2d")!);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
  }

  cerrar(): this {
    for (const [color, ms] of this.bolas) {
      const im = new THREE.InstancedMesh(BALL, mat(color, { rough: 0.85 }), ms.length);
      ms.forEach((m, i) => im.setMatrixAt(i, m));
      im.instanceMatrix.needsUpdate = true;
      this.g.add(im);
    }
    this.bolas.clear();
    return this;
  }
}

/** Is a point free of a kit's obstacles (with a body margin)? */
export function libre(k: { readonly obst: readonly Rect[]; readonly circ: readonly { x: number; z: number; r: number }[] }, x: number, z: number, m = 0.25): boolean {
  for (const r of k.obst) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return false;
  for (const c of k.circ) if (Math.hypot(x - c.x, z - c.z) < c.r + m) return false;
  return true;
}
