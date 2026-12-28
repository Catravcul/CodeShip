import * as THREE from "three";
import { MAPA } from "@modules/macrocosmos/data/mapa";
import type { Burbuja } from "@modules/macrocosmos/domain/partida";
import { SUBTERRANEO, SUMERGIDO, type Terreno } from "@modules/macrocosmos/domain/terreno";

/**
 * THE WATER OF A WAR (Berón 2026-12-27; docs/design/macrocosmos.md §7.7): which patches of the field lie under water, as a
 * small picture the fog's shader looks up (guerra-niebla.ts); the natural barrier, a curtain of falling water that stands
 * where the sea of one side meets the air of another; and the bubbles of the buildings raised in the other's medium.
 * How it looks is ours. Every rule is the match's (terreno.ts `inunda`, partida.ts `burbujaEn`).
 */
/** How tall the curtain is (m): it is looked at from above, so any taller hides who crosses it. */
const CORTINA_M = 15;
/** Each stretch of the curtain's picture (m), and how fast its water falls (pictures per second). */
const PANO_M = 18;
const CAE = 0.35;
/** How high over the ground a water building floats on land, in its bubble (m): its foot; the bubble goes a little lower. */
export const FLOTA_BURBUJA = 5.5;

/** The mask of a medium (the water, unless told) at each cell, softened, 0 to 1. */
export function suaviza(t: Terreno, medio: number = SUMERGIDO): Float32Array {
  const n = t.lado;
  let a = Float32Array.from(t.mar, (v) => (v === medio ? 1 : 0));
  for (let v = 0; v < 3; v++) {
    const b = a.slice();
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const k = j * n + i;
      b[k] = a[k]! * 0.25 + (a[k - 1]! + a[k + 1]! + a[k - n]! + a[k + n]!) * 0.125 + (a[k - n - 1]! + a[k - n + 1]! + a[k + n - 1]! + a[k + n + 1]!) * 0.0625;
    }
    a = b;
  }
  return a;
}

/** The line where the softened mask is a half: the shore's stretches, each a pair of points (marching squares). */
export function orilla(t: Terreno, m: Float32Array): readonly (readonly [number, number, number, number])[] {
  const n = t.lado;
  const out: [number, number, number, number][] = [];
  const R = t.radio + 24;
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const [x0, z0, x1, z1] = [t.medio(i), t.medio(j), t.medio(i + 1), t.medio(j + 1)];
    if (Math.hypot(x0, z0) > R) continue;
    const [a, b, c, d] = [m[j * n + i]!, m[j * n + i + 1]!, m[(j + 1) * n + i + 1]!, m[(j + 1) * n + i]!];
    const corta = (p: number, q: number) => (0.5 - p) / (q - p);
    const ps: [number, number][] = [];
    if (a > 0.5 !== b > 0.5) ps.push([x0 + (x1 - x0) * corta(a, b), z0]);
    if (b > 0.5 !== c > 0.5) ps.push([x1, z0 + (z1 - z0) * corta(b, c)]);
    if (d > 0.5 !== c > 0.5) ps.push([x0 + (x1 - x0) * corta(d, c), z1]);
    if (a > 0.5 !== d > 0.5) ps.push([x0, z0 + (z1 - z0) * corta(a, d)]);
    for (let q = 0; q + 1 < ps.length; q += 2) out.push([...ps[q]!, ...ps[q + 1]!]);
  }
  return out;
}

/** The falling water, as a picture that repeats: threads of light on nearly nothing, foam at its head and its foot. */
function pano(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(255,255,255,0.34)";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) {
    const [x, y, l] = [(i * 47.3) % 128, (i * 83.7) % 128, 24 + ((i * 31) % 60)];
    g.fillStyle = `rgba(255,255,255,${0.12 + ((i * 7) % 5) * 0.08})`;
    // (twice, so that a thread cut by the edge goes on at the other)
    for (const dy of [0, -128]) g.fillRect(x, y + dy, 1 + (i % 3), l);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/**
 * A bubble 1 of radius: clear in the middle and bright at its rim, with a gleam. The camera never turns (guerra-vista.ts
 * `CAMARA_FUGA`), so the rim is painted once for all, for one who looks from `fuga` back for each 1 up.
 */
function pompa(fuga: number, centro: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 5);
  const p = g.attributes.position!;
  const mira = new THREE.Vector3(0, 1, fuga).normalize();
  const luz = new THREE.Vector3(-0.45, 0.85, 0.3).normalize();
  const v = new THREE.Vector3();
  const col = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const borde = (1 - Math.max(0, v.dot(mira))) ** 2.2;
    const brillo = Math.max(0, v.dot(luz)) ** 60;
    const k = Math.min(1, borde * 0.6 + brillo);
    col.set([0.72 + 0.28 * k, 0.9 + 0.1 * k, 1, Math.min(0.95, centro + borde * 0.62 + brillo * 0.8)], i * 4);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  for (const k of ["normal", "uv"]) g.deleteAttribute(k);
  return g;
}
/** The bubbles, by what they are full of: of air, clear; of water, bluer all over. Only buildings have one: the people are sorcerers, and need none (Berón 2026-12-28). */
export const formaBurbuja = (de: Burbuja, fuga: number): THREE.BufferGeometry => pompa(fuga, de === "agua" ? 0.3 : 0.07);
export const materialBurbuja = (de: Burbuja): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color: de === "agua" ? 0x46b4f0 : 0xd6f4ff, vertexColors: true, transparent: true, depthWrite: false });

const _r = new THREE.Vector3();
const _g = new THREE.Euler();
/** Where something `alto` tall stands when it leans forward by `cabeceo` (rad) about its middle, as those who swim do: leaves its turn in `q` and its feet's place in `v`. */
export function inclina(v: THREE.Vector3, q: THREE.Quaternion, x: number, y: number, z: number, yaw: number, cabeceo: number, alto: number): void {
  q.setFromEuler(_g.set(cabeceo, yaw, 0, "YXZ"));
  v.set(x, y + alto / 2, z).sub(_r.set(0, alto / 2, 0).applyQuaternion(q));
}

/** How big the bubble round a building must be: its half width, its half height and how high its middle is, for one so wide (from its middle) and so tall. */
export function tallaBurbuja(ancho: number, alto: number): { readonly r: number; readonly ry: number; readonly y: number } {
  // Wide enough at its foot (0,6 of the way down) for all it stands on, and closed well over its top.
  return { r: ancho * 1.28, ry: alto * 0.75, y: alto * 0.45 };
}

export class MarGuerra {
  readonly mascara: { readonly tex: THREE.DataTexture; readonly ladoM: number };
  /** The curtain, where water and air meet. */
  readonly cortina: THREE.Mesh | undefined;
  private readonly tela: THREE.CanvasTexture | undefined;

  constructor(t: Terreno) {
    const m = suaviza(t);
    const tex = new THREE.DataTexture(Uint8Array.from(m, (v) => v * 255), t.lado, t.lado, THREE.RedFormat, THREE.UnsignedByteType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
    this.mascara = { tex, ladoM: t.lado * MAPA.celdaM };
    // (where no side is of the sea, the barrier runs round the land of the one from under the earth)
    const deMar = t.mar.some((v) => v === SUMERGIDO);
    if (t.barrera) this.cortina = this.cuelga(orilla(t, deMar ? m : suaviza(t, SUBTERRANEO)), (this.tela = pano()));
  }

  private cuelga(tramos: ReturnType<typeof orilla>, map: THREE.Texture): THREE.Mesh {
    // Heights of each strip and how much is seen there: foam at the foot, thin in the middle, a bright lip on top.
    const FILAS = [[0, 1, 1], [1.2, 0.62, 0.75], [CORTINA_M * 0.5, 0.42, 0.2], [CORTINA_M - 1.4, 0.55, 0.45], [CORTINA_M, 1, 1]] as const;
    const n = FILAS.length;
    const pos = new Float32Array(tramos.length * 2 * n * 3);
    const uv = new Float32Array(tramos.length * 2 * n * 2);
    const col = new Float32Array(tramos.length * 2 * n * 4);
    const idx: number[] = [];
    const [agua, espuma, c] = [new THREE.Color(0x3fb0e0), new THREE.Color(0xe9fbff), new THREE.Color()];
    tramos.forEach(([ax, az, bx, bz], q) => {
      [[ax, az], [bx, bz]].forEach(([x, z], e) => {
        FILAS.forEach(([y, alfa, blanco], f) => {
          const k = (q * 2 + e) * n + f;
          pos.set([x!, y, z!], k * 3);
          // (by where it stands, so neighbours fit without knowing each other)
          uv.set([(x! + z! * 0.73) / PANO_M, y / PANO_M], k * 2);
          c.copy(agua).lerp(espuma, blanco);
          col.set([c.r, c.g, c.b, alfa], k * 4);
        });
      });
      for (let f = 0; f < n - 1; f++) {
        const [a, b] = [q * 2 * n + f, (q * 2 + 1) * n + f];
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.name = "barrera-agua";
    m.renderOrder = 3;
    return m;
  }

  frame(t: number): void {
    if (this.tela) this.tela.offset.y = (t * CAE) % 1;
  }

  dispose(): void {
    this.mascara.tex.dispose();
    this.tela?.dispose();
    this.cortina?.geometry.dispose();
    (this.cortina?.material as THREE.Material | undefined)?.dispose();
  }
}
