import * as THREE from "three";
import { MAPA } from "@modules/macrocosmos/data/mapa";
import type { Burbuja } from "@modules/macrocosmos/domain/partida";
import { SUBTERRANEO, SUMERGIDO, type Terreno } from "@modules/macrocosmos/domain/terreno";

/**
 * THE WATER OF A WAR (Berón 2026-12-27; docs/design/macrocosmos.md §7.7): which patches of the field lie under water, as a
 * small picture the fog's shader looks up (guerra-niebla.ts); which lie inside the earth; the natural barrier, a curtain of falling water that
 * stands where the sea of one side meets another medium, and of rising dust and steam where the underground meets the open air; and the bubbles of the buildings raised in the other's medium.
 * How it looks is ours. Every rule is the match's (terreno.ts `inunda`, partida.ts `burbujaEn`).
 */
/** How tall the curtain is (m): it is looked at from above, so any taller hides who crosses it. */
const CORTINA_M = 15;
/** Each stretch of the curtain's picture (m), and how fast its water falls (pictures per second). */
const PANO_M = 18;
const CAE = 0.35;
/** How high over the ground a water building floats on land, in its bubble (m): its foot; the bubble goes a little lower. */
export const FLOTA_BURBUJA = 4.2;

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

/** The curtain's colours, its water and its foam; where the open air meets the underground, dust and steam that rise from the rock. */
const DE_AGUA = { cuerpo: 0x3fb0e0, borde: 0xe9fbff, denso: 1, cae: CAE, nombre: "barrera-agua" } as const;
const DE_ROCA = { cuerpo: 0xd98a3a, borde: 0xfff0cc, denso: 1.7, cae: -0.12, nombre: "barrera-roca" } as const;
type Cortina = typeof DE_AGUA | typeof DE_ROCA;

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
/** The bubbles, by what they are full of: of air, clear; of water, bluer all over. The buildings raised in the other's medium have one, and so do the people of every role but the warrior's, under water (Berón 2026-12-30 17:05). */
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

/** How far apart the fangs of the dry barrier stand (m). */
const CADA_M = 9;
function colmillos(tramos: ReturnType<typeof orilla>): THREE.InstancedMesh {
  const sitios: THREE.Matrix4[] = [];
  const puestos = new Map<string, readonly [number, number][]>();
  const celda = (v: number) => Math.floor(v / CADA_M);
  for (const [x, z] of tramos) {
    const cerca = [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => puestos.get(`${celda(x) + a}|${celda(z) + b}`) ?? []));
    if (cerca.some(([a, b]) => Math.hypot(a - x, b - z) < CADA_M)) continue;
    const k = `${celda(x)}|${celda(z)}`;
    puestos.set(k, [...(puestos.get(k) ?? []), [x, z]]);
    const e = 0.8 + 0.7 * Math.abs(Math.sin(x * 12.9 + z * 78.2));
    sitios.push(new THREE.Matrix4().makeRotationY(x + z).scale(new THREE.Vector3(e, e * 1.3, e)).setPosition(x, -0.3, z));
  }
  const g = new THREE.ConeGeometry(1.5, 8, 7, 4).translate(0, 4, 0).toNonIndexed();
  const p = g.attributes.position!;
  const [pie, punta, c] = [new THREE.Color(0x4a3550), new THREE.Color(0xf0c878), new THREE.Color()];
  g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => c.copy(pie).lerp(punta, p.getY(i) / 8).toArray()).flat(), 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), sitios.length);
  sitios.forEach((s, i) => m.setMatrixAt(i, s));
  m.computeBoundingSphere();
  m.name = "barrera-colmillos";
  return m;
}

export class MarGuerra {
  readonly mascara: { readonly tex: THREE.DataTexture; readonly ladoM: number };
  /** The curtains, where two media meet: of water round the sea, of dust and steam between the open air and the underground. */
  readonly cortinas: readonly THREE.Mesh[];
  /** The fangs of rock at the foot of the dry one, a mouth of cave: stalagmites every so often, with room to walk between. */
  readonly colmillos: THREE.InstancedMesh | undefined;
  private readonly telas: { readonly tela: THREE.CanvasTexture; readonly cae: number }[] = [];
  /** Whether there is water, or only the underground. */
  readonly agua: boolean;

  constructor(t: Terreno) {
    const m = suaviza(t);
    const cueva = suaviza(t, SUBTERRANEO);
    // Red, the water; green, the underground.
    const tex = new THREE.DataTexture(Uint8Array.from({ length: m.length * 2 }, (_, i) => (i % 2 ? cueva : m)[i >> 1]! * 255), t.lado, t.lado, THREE.RGFormat, THREE.UnsignedByteType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
    this.mascara = { tex, ladoM: t.lado * MAPA.celdaM };
    this.agua = t.mar.some((v) => v === SUMERGIDO);
    const seca = orilla(t, cueva).filter(([x, z]) => m[Math.max(0, t.celda(x, z))]! < 0.2);
    this.cortinas = t.barrera ? [this.cuelga(orilla(t, m), DE_AGUA), this.cuelga(seca, DE_ROCA)].flatMap((c) => c ?? []) : [];
    if (t.barrera && seca.length) this.colmillos = colmillos(seca);
  }

  private cuelga(tramos: ReturnType<typeof orilla>, como: Cortina): THREE.Mesh | undefined {
    if (!tramos.length) return undefined;
    const map = pano();
    this.telas.push({ tela: map, cae: como.cae });
    // Heights of each strip and how much is seen there: foam at the foot, thin in the middle, a bright lip on top.
    const FILAS = [[0, 1, 1], [1.2, 0.62, 0.75], [CORTINA_M * 0.5, 0.42, 0.2], [CORTINA_M - 1.4, 0.55, 0.45], [CORTINA_M, 1, 1]] as const;
    const n = FILAS.length;
    const pos = new Float32Array(tramos.length * 2 * n * 3);
    const uv = new Float32Array(tramos.length * 2 * n * 2);
    const col = new Float32Array(tramos.length * 2 * n * 4);
    const idx: number[] = [];
    const [agua, espuma, c] = [new THREE.Color(como.cuerpo), new THREE.Color(como.borde), new THREE.Color()];
    tramos.forEach(([ax, az, bx, bz], q) => {
      [[ax, az], [bx, bz]].forEach(([x, z], e) => {
        FILAS.forEach(([y, alfa, blanco], f) => {
          const k = (q * 2 + e) * n + f;
          pos.set([x!, y, z!], k * 3);
          // (by where it stands, so neighbours fit without knowing each other)
          uv.set([(x! + z! * 0.73) / PANO_M, y / PANO_M], k * 2);
          c.copy(agua).lerp(espuma, blanco);
          col.set([c.r, c.g, c.b, alfa * como.denso], k * 4);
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
    m.name = como.nombre;
    m.renderOrder = 3;
    return m;
  }

  frame(t: number): void {
    for (const { tela, cae } of this.telas) tela.offset.y = (t * cae) % 1;
  }

  dispose(): void {
    this.mascara.tex.dispose();
    for (const { tela } of this.telas) tela.dispose();
    for (const c of [...this.cortinas, ...(this.colmillos ? [this.colmillos] : [])]) {
      c.geometry.dispose();
      (c.material as THREE.Material).dispose();
    }
  }
}
