import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { emocionDeRonda, type AnclasCara } from "@modules/fauna/domain/expresion";
import { DRAGON_SABANA_REAL, ESCALA_DRAGON_SABANA } from "@modules/lengai/data/dragon-sabana";
import { CaraExpresiva } from "./cara-expresiva";

/**
 * THE SAVANNA'S GUARDIAN DRAGON, drawn after Berón's picture (docs/design/referencias/dragon-sabana.jpg; data:
 * modules/lengai/data/dragon-sabana.ts). Built in metres of its 11 m life body, then at the protectors' scale (×324,
 * 3,6 km from trunk to tail):
 * - its body, one continuous skin from the nape to the tail's tip over a moving spine: a deep elephant chest, the belly,
 *   the hips and a long tail, all of acacia bark (cracked lengthwise plates, grey lichen, moss on the back);
 * - its back and tail bristling with bark shards and tufts of red oat grass gone gold, the tail fringed at the sides and
 *   ending in a fan of shards;
 * - its head, an elephant's: the high domed skull, a ringed trunk that curls and sways with its two nostrils, two great
 *   ivory tusks, the Cape buffalo's horns sweeping up and back, two pairs of smaller cheek horns, a crest of shards
 *   between the horns, and the huge African ears spread like a frill, spiked at the rim, flapping when it plays;
 *   small amber eyes and the shared happy face (cara-expresiva.ts) on its lids and mouth;
 * - four thick bark legs with knobbly knees and four hooked talons each, the fore ones hanging forward, the hind trailing;
 * - its bat wings: arm, forearm, a free clawed thumb and four long fingers, the membrane between them and down to the
 *   flank, amber and veined, scalloped between the fingertips, glowing when the low sun is behind it.
 * Its flight and its dance are the dragon's of the 3 (aerial-sanctuary/domain/dragon.ts `estadoDragon`).
 */
const TAU = Math.PI * 2;
const ADELANTE = new THREE.Vector3(0, 0, 1);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ── Textures (drawn once, in the browser) ─────────────────────────────────────────────────────────────────────────

/** A small deterministic noise (no Math.random: the same dragon every time). */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function lienzo(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement | undefined {
  if (typeof document === "undefined") return undefined;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return undefined;
  draw(ctx);
  return c;
}

/** Acacia bark: grey-brown, split lengthwise into plates by dark fissures, with pale lichen and green moss here and there. */
function corteza(): { map?: THREE.Texture; bump?: THREE.Texture } {
  const W = 512;
  const H = 1024;
  let k = 1;
  const color = lienzo(W, H, (c) => {
    c.fillStyle = "#7c7a5a";
    c.fillRect(0, 0, W, H);
    // Plates: long lighter strips, each a little different.
    for (let i = 0; i < 70; i++) {
      const x = hash(k++) * W;
      const y = hash(k++) * H;
      const w = 10 + hash(k++) * 34;
      const h = 60 + hash(k++) * 200;
      const g = 85 + hash(k++) * 40;
      c.fillStyle = `rgb(${g + 14},${g + 18},${g - 6})`;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.ellipse(x, y, w / 2, h / 2, (hash(k++) - 0.5) * 0.15, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    // Fissures: dark wavy lines running lengthwise, forking.
    for (let i = 0; i < 46; i++) {
      let x = hash(k++) * W;
      let y = -20;
      c.strokeStyle = `rgba(28,20,14,${0.65 + hash(k++) * 0.3})`;
      c.lineWidth = 2 + hash(k++) * 5;
      c.beginPath();
      c.moveTo(x, y);
      while (y < H + 20) {
        y += 18 + hash(k++) * 30;
        x += (hash(k++) - 0.5) * 16;
        c.lineTo(x, y);
        if (hash(k++) < 0.05) {
          c.stroke();
          c.beginPath();
          c.moveTo(x, y);
        }
      }
      c.stroke();
    }
    // Cross cracks between the fissures (the plates).
    c.strokeStyle = "rgba(30,22,16,0.6)";
    for (let i = 0; i < 160; i++) {
      const x = hash(k++) * W;
      const y = hash(k++) * H;
      c.lineWidth = 1 + hash(k++) * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 8 + hash(k++) * 20, y + (hash(k++) - 0.5) * 8);
      c.stroke();
    }
    // Lichen: pale grey-green crusts.
    for (let i = 0; i < 90; i++) {
      const x = hash(k++) * W;
      const y = hash(k++) * H;
      const r = 3 + hash(k++) * 12;
      c.fillStyle = hash(k++) < 0.5 ? "rgba(176,182,150,0.55)" : "rgba(150,160,110,0.5)";
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    // Moss: green patches in the fissures.
    for (let i = 0; i < 60; i++) {
      const x = hash(k++) * W;
      const y = hash(k++) * H;
      c.fillStyle = `rgba(${70 + hash(k++) * 30},${92 + hash(k++) * 30},38,0.5)`;
      c.beginPath();
      c.ellipse(x, y, 4 + hash(k++) * 10, 10 + hash(k++) * 26, 0, 0, TAU);
      c.fill();
    }
  });
  k = 1;
  const relieve = lienzo(W / 2, H / 2, (c) => {
    c.fillStyle = "#808080";
    c.fillRect(0, 0, W / 2, H / 2);
    if (color) {
      c.filter = "grayscale(1) contrast(1.6)";
      c.drawImage(color, 0, 0, W / 2, H / 2);
    }
  });
  const tex = (cv: HTMLCanvasElement | undefined, srgb: boolean) => {
    if (!cv) return undefined;
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const map = tex(color, true);
  const bump = tex(relieve, false);
  return { ...(map ? { map } : {}), ...(bump ? { bump } : {}) };
}

/** The wing's membrane: amber, lighter at the trailing edge (v = 1), with veins branching from the bones (u = 0 and 1). */
function membrana(): THREE.Texture | undefined {
  const S = 512;
  let k = 7;
  const cv = lienzo(S, S, (c) => {
    const g = c.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, "#a8701e");
    g.addColorStop(0.55, "#e2aa4c");
    g.addColorStop(1, "#ffe2a4");
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    // Mottling, like a dry leaf.
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(${120 + hash(k++) * 100},${50 + hash(k++) * 50},20,0.12)`;
      c.beginPath();
      c.arc(hash(k++) * S, hash(k++) * S, 4 + hash(k++) * 22, 0, TAU);
      c.fill();
    }
    // Veins: from both sides (the bones) out across, forking towards the edge.
    const vena = (x: number, y: number, ang: number, w: number, n: number): void => {
      if (n <= 0 || w < 0.6) return;
      const l = 30 + hash(k++) * 50;
      const x2 = x + Math.cos(ang) * l;
      const y2 = y + Math.sin(ang) * l;
      c.strokeStyle = `rgba(70,28,10,${0.35 + 0.1 * w})`;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + x2) / 2 + (hash(k++) - 0.5) * 14, (y + y2) / 2, x2, y2);
      c.stroke();
      vena(x2, y2, ang + (hash(k++) - 0.5) * 0.7, w * 0.8, n - 1);
      if (hash(k++) < 0.45) vena(x2, y2, ang + (hash(k++) < 0.5 ? 0.6 : -0.6), w * 0.6, n - 2);
    };
    for (let i = 0; i < 9; i++) {
      vena(0, (i + 0.5) * (S / 9), 0.35 + (hash(k++) - 0.5) * 0.4, 3.5, 6);
      vena(S, (i + 0.5) * (S / 9), Math.PI - 0.35 + (hash(k++) - 0.5) * 0.4, 3.5, 6);
    }
  });
  if (!cv) return undefined;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── Shapes ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** A tapered curved tube (horn, tusk, talon) through `ps`, radius r0 → r1, coloured base → tip, with growth rings near the base. */
function cuerno(ps: readonly THREE.Vector3[], r0: number, r1: number, base: number, punta: number, anillos = 0): THREE.BufferGeometry {
  const curva = new THREE.CatmullRomCurve3([...ps]);
  const SEG = 24;
  const LADOS = 10;
  const g = new THREE.TubeGeometry(curva, SEG, 1, LADOS, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const cb = new THREE.Color(base);
  const cp = new THREE.Color(punta);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const seg = Math.floor(i / (LADOS + 1)) / SEG;
    const centro = curva.getPointAt(Math.min(1, seg));
    const ring = anillos ? 1 + 0.07 * Math.max(0, Math.sin(seg * anillos * TAU)) * (1 - seg) : 1;
    const r = (r0 + (r1 - r0) * Math.pow(seg, 0.8)) * ring;
    p.setXYZ(i, centro.x + (p.getX(i) - centro.x) * r, centro.y + (p.getY(i) - centro.y) * r, centro.z + (p.getZ(i) - centro.z) * r);
    c.copy(cb).lerp(cp, Math.pow(seg, 0.7));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** A limb bone from its joint along its own −y, length l, radii r0 → r1, knobbly at the ends (bark plates). */
function miembro(l: number, r0: number, r1: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, l, 14, 8);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / l + 0.5;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.18 * Math.pow(Math.abs(y - 0.5) * 2, 4) + 0.05 * Math.sin(a * 7 + y * 3);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.translate(0, -l / 2, 0);
  g.computeVertexNormals();
  return g;
}

/** A wing bone along s·x from its joint, length l. */
function hueso(l: number, r0: number, r1: number, s: 1 | -1): THREE.BufferGeometry {
  const g = miembro(l, r0, r1);
  g.rotateZ(s > 0 ? Math.PI / 2 : -Math.PI / 2);
  return g;
}

/** An African elephant's ear (its outline: the map of Africa, broad on top, the lobe hanging), spiked at its rim. */
function oreja(alto: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const P: [number, number][] = [
    [0, 0.05], [0.18, 0.42], [0.42, 0.5], [0.7, 0.44], [0.9, 0.26], [0.98, 0.02], [0.9, -0.2], [0.74, -0.32], [0.62, -0.5], [0.46, -0.62], [0.3, -0.55], [0.12, -0.3], [0, -0.1],
  ];
  s.moveTo(P[0]![0] * alto, P[0]![1] * alto);
  s.splineThru(P.slice(1).map(([x, y]) => new THREE.Vector2(x * alto, y * alto)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.025 * alto, bevelEnabled: true, bevelThickness: 0.012 * alto, bevelSize: 0.015 * alto, bevelSegments: 2, curveSegments: 10 });
  // Its folds: a few waves across it, and the rim curling back.
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / alto;
    const y = p.getY(i) / alto;
    p.setZ(i, p.getZ(i) + alto * (0.05 * Math.sin(x * 9 + y * 4) + 0.12 * x * x));
  }
  g.computeVertexNormals();
  // Its spiked rim (the frill of the picture): little bark points round the outer edge.
  const puntas: THREE.BufferGeometry[] = [g];
  const borde = s.getSpacedPoints(40);
  for (let i = 4; i < borde.length - 4; i += 2) {
    const a = borde[i]!;
    const b = borde[i + 1]!;
    const fuera = new THREE.Vector2(b.y - a.y, -(b.x - a.x)).normalize();
    const l = alto * (0.08 + 0.05 * hash(i));
    const c = new THREE.ConeGeometry(alto * 0.025, l, 5);
    c.translate(0, l / 2, 0);
    c.rotateZ(Math.atan2(fuera.y, fuera.x) - Math.PI / 2);
    const x = a.x / alto;
    const y = a.y / alto;
    c.translate(a.x, a.y, alto * (0.05 * Math.sin(x * 9 + y * 4) + 0.12 * x * x) + 0.02 * alto);
    puntas.push(c.toNonIndexed());
  }
  const m = mergeGeometries([g.index ? g.toNonIndexed() : g, ...puntas.slice(1)]);
  m.computeVertexNormals();
  return m;
}

/** The frill: a broad fan of bark (half an ellipse, its rim scalloped and spiked), its face +z, its foot at the origin. */
function golaGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const W = 1.25;
  const H = 1.25;
  s.moveTo(-W * 0.55, 0);
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1 - i / n);
    const pico = i % 2 === 0 ? 1.13 : 0.96;
    s.lineTo(Math.cos(a) * W * pico, Math.sin(a) * H * pico + 0.25);
  }
  s.lineTo(W * 0.55, 0);
  s.lineTo(-W * 0.55, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 });
  // Cupped forward a little, like a shield, with ridges radiating from its foot.
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    p.setZ(i, p.getZ(i) + 0.18 * r * r + 0.04 * Math.sin(a * 14) * r);
  }
  g.computeVertexNormals();
  return g;
}

function matGolaDe(m: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const g = m.clone();
  g.side = THREE.DoubleSide;
  g.color.setHex(0xb4b484);
  return g;
}

/** A bark shard: a flat four-sided blade, pointing +y, its broad face along z. */
function lasca(): THREE.BufferGeometry {
  const g = new THREE.ConeGeometry(0.5, 1, 4, 2);
  g.scale(0.3, 1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.35 * Math.pow(p.getY(i) + 0.5, 2));
  g.translate(0, 0.5, 0);
  g.computeVertexNormals();
  return g;
}

/** A tuft of red oat grass: thin blades splayed from one root, pointing +y. */
function mata(): THREE.BufferGeometry {
  const hojas: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const l = 0.7 + 0.5 * hash(i + 40);
    const c = new THREE.ConeGeometry(0.025, l, 3);
    c.translate(0, l / 2, 0);
    c.rotateZ((hash(i + 3) - 0.5) * 1.1);
    c.rotateY((i / 9) * TAU);
    hojas.push(c.toNonIndexed());
  }
  return mergeGeometries(hojas);
}

// ── The living skin over a spine ──────────────────────────────────────────────────────────────────────────────────

/** Its cross-section at a spine node: half width, height up and height down from the spine (m). */
interface Seccion {
  readonly w: number;
  readonly arriba: number;
  readonly abajo: number;
}

/**
 * One skin rebuilt each frame round a moving spine (the body from nape to tail; the trunk): `n` rings along a curve
 * through the nodes, each an ellipse (deeper below than above), with the bark's static relief; it also gives each ring's
 * frame, for what grows on it (shards, tufts).
 */
class Piel {
  readonly mesh: THREE.Mesh;
  private readonly pos: Float32Array;
  private readonly relieve: Float32Array;
  readonly centros: THREE.Vector3[] = [];
  readonly lados: THREE.Vector3[] = [];
  readonly arribas: THREE.Vector3[] = [];
  readonly tangentes: THREE.Vector3[] = [];
  readonly secciones: Seccion[] = [];
  private readonly curva = new THREE.CatmullRomCurve3();

  constructor(
    private readonly n: number,
    private readonly lados_: number,
    mat: THREE.Material,
    colorDe: (v: number, th: number) => THREE.Color,
    /** Relief per vertex (bark plates, or a trunk's rings). */
    relieve: (v: number, th: number) => number,
    largoUV: number,
  ) {
    const L = lados_ + 1;
    this.pos = new Float32Array(n * L * 3);
    this.relieve = new Float32Array(n * L);
    const col = new Float32Array(n * L * 3);
    const uv = new Float32Array(n * L * 2);
    for (let i = 0; i < n; i++) {
      const v = i / (n - 1);
      for (let j = 0; j < L; j++) {
        const th = (j / lados_) * TAU;
        this.relieve[i * L + j] = relieve(v, th);
        const c = colorDe(v, th);
        col.set([c.r, c.g, c.b], (i * L + j) * 3);
        uv.set([(j / lados_) * 3, v * largoUV], (i * L + j) * 2);
      }
      this.centros.push(new THREE.Vector3());
      this.lados.push(new THREE.Vector3(1, 0, 0));
      this.arribas.push(new THREE.Vector3(0, 1, 0));
      this.tangentes.push(new THREE.Vector3(0, 0, -1));
      this.secciones.push({ w: 0, arriba: 0, abajo: 0 });
    }
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < lados_; j++) {
        const a = i * L + j;
        const b = a + 1;
        idx.push(a, b, a + L, b, b + L, a + L);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
  }

  /** Lays the skin over `nodos` (in its parent's frame), each node's section from `seccion(v)` (v: 0 → 1 along). */
  poner(nodos: readonly THREE.Vector3[], seccion: (v: number) => Seccion, arribaRef = V(0, 1, 0)): void {
    this.curva.points = nodos as THREE.Vector3[];
    // (Its points moved: its arc lengths, cached by the curve, must be measured again.)
    this.curva.updateArcLengths();
    const L = this.lados_ + 1;
    const pt = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) {
      const v = i / (this.n - 1);
      this.curva.getPointAt(v, this.centros[i]!);
      const t = this.curva.getTangentAt(v, this.tangentes[i]!);
      const lado = this.lados[i]!.crossVectors(t, arribaRef);
      if (lado.lengthSq() < 1e-6) lado.set(1, 0, 0);
      lado.normalize();
      const arriba = this.arribas[i]!.crossVectors(lado, t).normalize();
      const s = seccion(v);
      this.secciones[i] = s;
      const c = this.centros[i]!;
      for (let j = 0; j < L; j++) {
        const th = (j / this.lados_) * TAU;
        const r = this.relieve[i * L + j]!;
        const sn = Math.sin(th);
        pt.copy(c)
          .addScaledVector(lado, Math.cos(th) * s.w * r)
          .addScaledVector(arriba, sn * (sn > 0 ? s.arriba : s.abajo) * r);
        this.pos.set([pt.x, pt.y, pt.z], (i * L + j) * 3);
      }
    }
    const g = this.mesh.geometry;
    (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  }

  /** The point on the skin at ring i, angle th (0: its left side, π/2: on top), and its frame. */
  sobre(i: number, th: number, out: THREE.Vector3): THREE.Vector3 {
    const s = this.secciones[i]!;
    const sn = Math.sin(th);
    return out
      .copy(this.centros[i]!)
      .addScaledVector(this.lados[i]!, Math.cos(th) * s.w)
      .addScaledVector(this.arribas[i]!, sn * (sn > 0 ? s.arriba : s.abajo));
  }
}

/** What grows on the skin: at ring `i`, angle `th`, size, leaning back by `inclina` (rad) and out by `abre`. */
interface Brote {
  readonly i: number;
  readonly th: number;
  readonly tam: THREE.Vector3;
  readonly inclina: number;
  readonly abre: number;
}

const _m = new THREE.Matrix4();
const _r = new THREE.Matrix4();
const _s = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _n = new THREE.Vector3();
const _b = new THREE.Vector3();

function brotar(im: THREE.InstancedMesh, piel: Piel, brotes: readonly Brote[]): void {
  brotes.forEach((b, k) => {
    piel.sobre(b.i, b.th, _p);
    // Its own up: out of the skin there; its forward: down the spine.
    const t = piel.tangentes[b.i]!;
    _n.copy(piel.lados[b.i]!).multiplyScalar(Math.cos(b.th)).addScaledVector(piel.arribas[b.i]!, Math.sin(b.th)).normalize();
    // (x = t × n, so that its +z is forward, towards the head, and its −z back: it leans and curls back.)
    _b.crossVectors(t, _n).normalize();
    _m.makeBasis(_b, _n, _b.clone().cross(_n).normalize());
    _r.makeRotationFromEuler(new THREE.Euler(-b.inclina, 0, b.abre));
    _s.makeScale(b.tam.x, b.tam.y, b.tam.z);
    _m.multiply(_r).multiply(_s).setPosition(_p);
    im.setMatrixAt(k, _m);
  });
  im.instanceMatrix.needsUpdate = true;
}

// ── The dragon ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Its spine at rest (life metres, +z forward): nape, neck, chest, belly, hips, then the tail. */
const CUELLO: readonly THREE.Vector3[] = [V(0, 1.55, 1.85), V(0, 1.25, 1.35), V(0, 0.85, 0.85)];
const TRONCO: readonly THREE.Vector3[] = [V(0, 0.4, 0.25), V(0, 0.05, -0.45), V(0, -0.2, -1.1), V(0, -0.4, -1.65)];
const N_COLA = 12;
const COLA_M = 7;
/** Sections along the whole spine (v from the nape, 0, to the tail's tip, 1): the neck, the elephant chest, the tail. */
const SECCION: readonly [number, Seccion][] = [
  [0, { w: 0.85, arriba: 0.85, abajo: 0.9 }],
  [0.07, { w: 1.3, arriba: 1.25, abajo: 1.35 }],
  [0.15, { w: 1.65, arriba: 1.6, abajo: 1.75 }],
  [0.24, { w: 1.65, arriba: 1.35, abajo: 1.8 }],
  [0.32, { w: 1.35, arriba: 1.05, abajo: 1.4 }],
  [0.39, { w: 0.95, arriba: 0.8, abajo: 0.9 }],
  [0.47, { w: 0.6, arriba: 0.55, abajo: 0.55 }],
  [0.7, { w: 0.36, arriba: 0.33, abajo: 0.33 }],
  [0.9, { w: 0.12, arriba: 0.1, abajo: 0.1 }],
  [1, { w: 0.02, arriba: 0.02, abajo: 0.02 }],
];

function seccionEn(v: number, aire = 1): Seccion {
  for (let i = 1; i < SECCION.length; i++) {
    const [v1, b] = SECCION[i]!;
    if (v <= v1) {
      const [v0, a] = SECCION[i - 1]!;
      const k = (v - v0) / (v1 - v0);
      const s = k * k * (3 - 2 * k);
      const lerp = (p: number, q: number) => p + (q - p) * s;
      // (It breathes: the chest swells a little.)
      const pecho = v > 0.1 && v < 0.42 ? aire : 1;
      const k2 = v < 0.45 ? 1.15 : 1;
      return { w: lerp(a.w, b.w) * pecho * k2, arriba: lerp(a.arriba, b.arriba) * pecho * k2, abajo: lerp(a.abajo, b.abajo) * pecho * k2 };
    }
  }
  return SECCION[SECCION.length - 1]![1];
}

const COLORES = {
  corteza: 0xb4ae84,
  musgo: 0x86a446,
  vientre: 0xb8a582,
  cuerno: 0x3a2e22,
  cuernoPunta: 0xd9c8a2,
  marfil: 0xeadcbc,
  marfilBase: 0xb8a47e,
  garra: 0x241c14,
  garraPunta: 0x7a6a54,
  hierba: 0xc89a48,
  hierbaRoja: 0xa8582e,
  ojo: 0xd89a2a,
  oreja: 0xb4ae84,
  boca: 0x5a3a34,
} as const;

/** The wing's bones (life m): arm, forearm and four fingers (each two phalanges), and how they spread when open. */
const ALA = {
  hombro: V(1.1, 1.55, 0.5),
  brazo: 1.7,
  antebrazo: 2.5,
  dedos: [
    { l: 4.8, abre: 0.0 },
    { l: 4.5, abre: 0.5 },
    { l: 4.0, abre: 1.0 },
    { l: 3.4, abre: 1.55 },
  ],
  /** Where the membrane meets the flank, behind the wing (by the hips). */
  flanco: V(0.9, -0.1, -2.3),
} as const;

interface AlaVista {
  readonly s: 1 | -1;
  readonly hombro: THREE.Group;
  readonly codo: THREE.Group;
  readonly muneca: THREE.Group;
  readonly dedos: { readonly base: THREE.Group; readonly medio: THREE.Group; readonly punta: THREE.Object3D }[];
  readonly membrana: THREE.Mesh;
  readonly pos: Float32Array;
}

interface PataVista {
  readonly cadera: THREE.Group;
  readonly rodilla: THREE.Group;
  readonly tobillo: THREE.Group;
  readonly dedos: THREE.Group[];
  readonly delante: boolean;
  readonly s: 1 | -1;
}

/** Each membrane panel's grid. */
const PU = 9;
const PV = 8;
const PANELES = 4;

export class DragonSabana {
  readonly root = new THREE.Group();
  /** Its body (the life-size model; the root scales it to the protectors'). */
  private readonly cuerpo = new THREE.Group();
  private readonly piel: Piel;
  private readonly trompa: Piel;
  private readonly cabeza = new THREE.Group();
  private readonly cabezaJuego = new THREE.Group();
  private readonly orejas: THREE.Group[] = [];
  private readonly alas: AlaVista[] = [];
  private readonly patas: PataVista[] = [];
  private readonly lascas: THREE.InstancedMesh;
  private readonly matas: THREE.InstancedMesh;
  private readonly brotesLasca: Brote[] = [];
  private readonly brotesMata: Brote[] = [];
  private readonly nariz: THREE.Group;
  private readonly matMembrana: THREE.MeshStandardMaterial;
  readonly cara: CaraExpresiva;
  estado: EstadoDragon;
  private ultimo = 0;
  /** How much the low sun shines through its wings now (0–1), for the live checks. */
  contraluz = 0;

  constructor(readonly ronda: RondaDragon) {
    this.root.name = "dragon-sabana";
    this.root.rotation.order = "YXZ";
    this.cuerpo.scale.setScalar(ESCALA_DRAGON_SABANA);
    // Flying nose up, its chest and head high and its tail hanging (the picture).
    this.cuerpo.rotation.x = -0.22;
    this.root.add(this.cuerpo);
    const tex = corteza();
    // (A warm glow from its own bark, so its shaded side reads olive and grey as in the picture's evening light, not black.)
    const brillo = tex.map ? { emissive: 0x6a6448, emissiveMap: tex.map, emissiveIntensity: 0.55 } : { emissive: 0x24221a };
    const matCorteza = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, ...brillo, ...(tex.map ? { map: tex.map } : {}), ...(tex.bump ? { bumpMap: tex.bump, bumpScale: 3 } : {}) });
    const matCortezaLisa = new THREE.MeshStandardMaterial({ color: COLORES.corteza, roughness: 0.95, ...brillo, ...(tex.map ? { map: tex.map } : {}), ...(tex.bump ? { bumpMap: tex.bump, bumpScale: 3 } : {}) });
    const matCuerno = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    const matPua = new THREE.MeshStandardMaterial({ color: COLORES.cuerno, roughness: 0.6 });
    const veta = membrana();
    this.matMembrana = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffc070, emissiveIntensity: 0.6, ...(veta ? { map: veta, emissiveMap: veta } : { color: 0xd27a2c }) });

    // --- Its body: one skin from the nape to the tail's tip ---
    const musgo = new THREE.Color(COLORES.musgo);
    const vientre = new THREE.Color(COLORES.vientre);
    const base = new THREE.Color(COLORES.corteza);
    this.piel = new Piel(
      110,
      26,
      matCorteza,
      (v, th) => {
        const c = base.clone().multiplyScalar(0.85 + 0.3 * hash(Math.floor(v * 60) * 31 + Math.floor(th * 4)));
        const sn = Math.sin(th);
        // Moss along the back (thicker on the shoulders), the paler belly plates.
        const m = Math.max(0, sn - 0.45) * 1.8 * (0.5 + 0.5 * hash(Math.floor(v * 40) + Math.floor(th * 6) * 7)) * (v < 0.6 ? 1 : 0.5);
        if (m > 0) c.lerp(musgo, Math.min(0.85, m));
        if (sn < -0.6 && v < 0.55) c.lerp(vientre, 0.55);
        return c;
      },
      (v, th) => 1 + 0.07 * Math.max(0, Math.sin(th * 13 + 3 * hash(Math.floor(v * 30)))) * (1 - 0.5 * v) + 0.04 * hash(Math.floor(v * 90) * 13 + Math.floor(th * 9)),
      9,
    );
    this.cuerpo.add(this.piel.mesh);

    // --- What grows on its back and tail: bark shards and red oat grass ---
    const nPiel = 110;
    for (let i = 4; i < nPiel - 2; i += 2) {
      const v = i / (nPiel - 1);
      const alto = v < 0.12 ? 0.45 : v < 0.5 ? 0.6 - 0.3 * (v - 0.12) : 0.48 * (1 - v) + 0.08;
      this.brotesLasca.push({ i, th: Math.PI / 2, tam: V(alto * 0.9, alto, alto * 0.9), inclina: 0.55, abre: 0 });
      // Shards at the shoulders and flanks, smaller, leaning out.
      if (v < 0.42 && i % 4 === 0)
        for (const s of [-1, 1]) this.brotesLasca.push({ i, th: Math.PI / 2 - s * (0.55 + 0.2 * hash(i)), tam: V(0.25, 0.3 + 0.15 * hash(i + 9), 0.25), inclina: 0.7, abre: -s * 0.5 });
      // The tail's fringe: shards out of both sides.
      if (v > 0.48 && i % 4 === 2)
        for (const s of [-1, 1]) this.brotesLasca.push({ i, th: s > 0 ? 0 : Math.PI, tam: V(0.4, 0.75 * (1.15 - v) + 0.15, 0.4), inclina: 0.9, abre: 0 });
      // Grass tufts between the shards, on the neck, back and the tail's root.
      if (v < 0.62)
        for (const d of [-0.32, 0.32]) this.brotesMata.push({ i, th: Math.PI / 2 + d + 0.1 * (hash(i * 3) - 0.5), tam: V(0.5, 0.45 + 0.3 * hash(i), 0.5), inclina: 0.35, abre: d * 0.8 });
    }
    // The tail's end: a fan of shards.
    for (let k = 0; k < 5; k++) this.brotesLasca.push({ i: nPiel - 3, th: (k / 4) * Math.PI, tam: V(0.3, 0.55, 0.3), inclina: 1.2, abre: (k / 4 - 0.5) * 1.6 });
    const geoLasca = lasca();
    const nLascas = this.brotesLasca.length;
    this.lascas = new THREE.InstancedMesh(geoLasca, matCortezaLisa, nLascas);
    const cL = new THREE.Color();
    for (let k = 0; k < nLascas; k++) this.lascas.setColorAt(k, cL.setHex(COLORES.corteza).multiplyScalar(0.75 + 0.45 * hash(k + 0.5)));
    this.matas = new THREE.InstancedMesh(mata(), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), this.brotesMata.length);
    for (let k = 0; k < this.brotesMata.length; k++) this.matas.setColorAt(k, cL.setHex(COLORES.hierba).lerp(new THREE.Color(COLORES.hierbaRoja), hash(k + 0.7)));
    for (const im of [this.lascas, this.matas]) {
      im.frustumCulled = false;
      this.cuerpo.add(im);
    }

    // --- Its head: an elephant's, with the buffalo's horns ---
    this.cuerpo.add(this.cabeza);
    this.cabeza.add(this.cabezaJuego);
    const H = this.cabezaJuego;
    const craneoG = new THREE.SphereGeometry(1, 40, 30);
    {
      const p = craneoG.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i);
        let y = p.getY(i);
        let z = p.getZ(i);
        // The domed forehead (two bumps, as an elephant's), the face sloping down into the trunk, the jaw under.
        const domo = y > 0.2 ? 1 + 0.18 * Math.max(0, 1 - Math.abs(Math.abs(x) - 0.35) * 2.5) * (y - 0.2) : 1;
        y *= domo;
        if (z > 0.2) {
          y -= 0.35 * (z - 0.2);
          x *= 1 - 0.3 * (z - 0.2);
        }
        if (y < -0.4) z *= 0.85;
        const rug = 1 + 0.03 * Math.sin(x * 23 + y * 11) * Math.sin(z * 17);
        p.setXYZ(i, x * 0.58 * rug, y * 0.6 * rug, z * 0.7 * rug);
      }
      craneoG.computeVertexNormals();
    }
    const craneo = new THREE.Mesh(craneoG, matCortezaLisa);
    craneo.position.set(0, 0.05, 0.3);
    H.add(craneo);
    // Brow ridges over the eyes, bark plates on the cheeks.
    for (const s of [-1, 1] as const) {
      const ceja = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), matCortezaLisa);
      ceja.scale.set(0.16, 0.08, 0.2);
      ceja.position.set(s * 0.4, 0.25, 0.48);
      ceja.rotation.z = -s * 0.4;
      H.add(ceja);
    }
    // The eyes: small, amber, a dark pupil, set at the sides (an elephant's), with the shared face's lids on them.
    const ojos: THREE.Group[] = [];
    for (const s of [-1, 1] as const) {
      const g = new THREE.Group();
      g.name = s < 0 ? "ojo-izq" : "ojo-der";
      g.position.set(s * 0.46, 0.13, 0.52);
      g.rotation.y = s * 0.35;
      const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), new THREE.MeshStandardMaterial({ color: COLORES.ojo, roughness: 0.25, emissive: 0x4a2a00, emissiveIntensity: 0.6 }));
      const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshStandardMaterial({ color: 0x0a0806, roughness: 0.2 }));
      pupila.position.set(s * 0.065, 0.005, 0.025);
      g.add(ojo, pupila);
      H.add(g);
      ojos.push(g);
    }
    // The ears, huge and spread like a frill behind the head, hinged at their front edge (they flap).
    const geoOreja = oreja(DRAGON_SABANA_REAL.orejaM.value);
    const matOreja = new THREE.MeshStandardMaterial({ color: COLORES.oreja, roughness: 0.9, side: THREE.DoubleSide, ...(tex.map ? { map: tex.map } : {}), ...(tex.bump ? { bumpMap: tex.bump, bumpScale: 2 } : {}) });
    for (const s of [-1, 1] as const) {
      const bisagra = new THREE.Group();
      bisagra.position.set(s * 0.45, 0.25, 0.05);
      bisagra.scale.setScalar(0.6);
      const m = new THREE.Mesh(geoOreja, matOreja);
      // Its outline drawn in x (out) and y (up): turned to stand behind the head, the outer face forward-out.
      m.rotation.set(0, Math.PI / 2, 0);
      m.scale.set(1, 1, s);
      m.position.set(0, -0.1, 0);
      const pliega = new THREE.Group();
      pliega.add(m);
      bisagra.add(pliega);
      H.add(bisagra);
      this.orejas.push(pliega);
    }
    const matMarfil = matCuerno;
    // The frill behind the horns (the picture's: a triceratops' shield of bark, its rim spiked), tilted back.
    const gola = new THREE.Mesh(golaGeo(), matGolaDe(matCortezaLisa));
    gola.position.set(0, 0.3, -0.25);
    gola.rotation.x = -0.7;
    gola.scale.setScalar(1.15);
    H.add(gola);
    // The buffalo's horns: a broad boss on the brow, sweeping out, up and back, the tips turning forward.
    const hb = DRAGON_SABANA_REAL.cuernoM.value;
    for (const s of [-1, 1] as const) {
      // (Big as in the picture: a crescent up from the brow, out and back, its tip turning forward over the face.)
      const ps = [V(s * 0.22, 0.5, 0.32), V(s * 0.5, 0.9 * hb, 0.3), V(s * 0.6, 1.45 * hb, 0.25), V(s * 0.5, 1.85 * hb, 0.5), V(s * 0.3, 1.95 * hb, 0.9)];
      H.add(new THREE.Mesh(cuerno(ps, 0.25, 0.016, COLORES.cuerno, COLORES.cuernoPunta, 7), matCuerno));
      // The boss: the horns' fused base across the brow.
      const jefe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), matCuerno.clone());
      (jefe.material as THREE.MeshStandardMaterial).vertexColors = false;
      (jefe.material as THREE.MeshStandardMaterial).color.setHex(0x4a3c2c);
      jefe.scale.set(0.24, 0.12, 0.22);
      jefe.position.set(s * 0.22, 0.5, 0.24);
      H.add(jefe);
      // Four pairs of tusks fanning out of the face, one over another (the picture's): the lowest the great ivory one,
      // down and forward and up at the tip; the higher ones shorter, more forward and up.
      const tl = DRAGON_SABANA_REAL.colmilloM.value / 1.9;
      [1.9, 1.35, 0.95].forEach((L0, j) => {
        const L = L0 * tl;
        const o = V(s * (0.26 + 0.08 * j), -0.36 + 0.2 * j, 0.6 - 0.08 * j);
        const at = (dx: number, dy: number, dz: number) => o.clone().add(V(s * dx * L, dy * L, dz * L));
        const pc = [o, at(0.1, -0.3 + 0.08 * j, 0.32), at(0.17, -0.28 + 0.1 * j, 0.72), at(0.13, 0.05 + 0.05 * j, 1.0), at(0.03, 0.42, 0.95)];
        H.add(new THREE.Mesh(cuerno(pc, 0.06 + 0.13 * (L0 / 1.9), 0.025, j === 0 ? COLORES.marfilBase : COLORES.cuerno, j === 0 ? COLORES.marfil : 0x7a6a54, j === 0 ? 0 : 3), matMarfil));
      });
    }
    // The crest between the horns: a fan of shards and tufts, the picture's mane.
    const crestaG: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 9; k++) {
      const l = lasca();
      const a = (k / 8 - 0.5) * 1.3;
      l.scale(0.32, 0.5 + 0.25 * Math.cos(a * 1.2), 0.32);
      l.rotateX(-0.6);
      l.rotateZ(a);
      l.translate(Math.sin(a) * 0.15, 0.5, 0.05 - 0.12 * Math.abs(a));
      crestaG.push(l.toNonIndexed());
    }
    H.add(new THREE.Mesh(mergeGeometries(crestaG), matCortezaLisa));
    const crestaMata = new THREE.Mesh(mata(), new THREE.MeshStandardMaterial({ color: COLORES.hierba, roughness: 0.9 }));
    crestaMata.scale.setScalar(0.6);
    crestaMata.position.set(0, 0.5, -0.1);
    H.add(crestaMata);
    // Its mouth under the trunk: the lower lip (the face's mouth lines lie along it) and a beard of hanging bark.
    const mandibula = new THREE.Group();
    mandibula.name = "mandibula";
    mandibula.position.set(0, -0.42, 0.5);
    const labio = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), new THREE.MeshStandardMaterial({ color: COLORES.boca, roughness: 0.8 }));
    labio.scale.set(0.2, 0.09, 0.24);
    mandibula.add(labio);
    for (let k = 0; k < 6; k++) {
      const b = new THREE.Mesh(lasca(), matCortezaLisa);
      b.scale.set(0.12, 0.28 + 0.1 * hash(k), 0.12);
      b.rotation.x = Math.PI - 0.3;
      b.position.set((k / 5 - 0.5) * 0.3, -0.06, -0.1 - 0.04 * k);
      mandibula.add(b);
    }
    H.add(mandibula);

    // --- The trunk: a ringed skin over its own moving spine ---
    this.trompa = new Piel(
      40,
      16,
      matCorteza,
      (v, th) => base.clone().multiplyScalar(0.78 + 0.12 * Math.sin(v * 140)).lerp(new THREE.Color(0x5a4a3a), Math.sin(th) < -0.4 ? 0.4 : 0),
      // Its rings: the wrinkles across it, deeper on top.
      (v, th) => 1 + 0.07 * Math.pow(Math.abs(Math.sin(v * 70)), 3) * (Math.sin(th) > 0 ? 1 : 0.4),
      4,
    );
    H.add(this.trompa.mesh);
    this.nariz = new THREE.Group();
    for (const s of [-1, 1]) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: 0x120c08 }));
      n.position.set(s * 0.04, 0, 0.005);
      n.scale.set(1, 1.3, 0.4);
      this.nariz.add(n);
    }
    // The «fingers» at its tip: the lip above, the one below (an African elephant's two).
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), matCortezaLisa);
      d.position.set(0, s * 0.075, 0);
      d.rotation.x = s * 0.4 + Math.PI / 2;
      this.nariz.add(d);
    }
    H.add(this.nariz);

    // --- The legs: thick bark, knobbly knees, four hooked talons ---
    const matGarra = matCuerno;
    for (const delante of [true, false])
      for (const s of [-1, 1] as const) {
        const cadera = new THREE.Group();
        cadera.position.set(s * 1.1, delante ? -0.3 : -0.65, delante ? 0.65 : -1.3);
        cadera.scale.set(2.1, 1.35, 2.1);
        const muslo = new THREE.Mesh(miembro(delante ? 0.78 : 0.9, delante ? 0.27 : 0.32, 0.19), matCortezaLisa);
        const rodilla = new THREE.Group();
        rodilla.position.y = delante ? -0.78 : -0.9;
        const rotula = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), matCortezaLisa);
        rotula.scale.set(1, 1, 1.15);
        const cana = new THREE.Mesh(miembro(0.66, 0.17, 0.13), matCortezaLisa);
        const tobillo = new THREE.Group();
        tobillo.position.y = -0.66;
        const pie = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), matCortezaLisa);
        pie.scale.set(0.2, 0.1, 0.24);
        pie.position.set(0, -0.04, 0.08);
        const dedos: THREE.Group[] = [];
        for (let k = 0; k < 4; k++) {
          const d = new THREE.Group();
          const a = (k / 3 - 0.5) * 1.1;
          d.position.set(Math.sin(a) * 0.14, -0.06, 0.18 + Math.cos(a) * 0.08);
          d.rotation.y = a * 0.6;
          const l = k === 0 || k === 3 ? 0.3 : 0.38;
          const t = [V(0, 0, 0), V(0, -0.02, l * 0.45), V(0, -0.12, l * 0.85), V(0, -0.3, l * 0.95)];
          d.add(new THREE.Mesh(cuerno(t, 0.055, 0.008, COLORES.garra, COLORES.garraPunta), matGarra));
          tobillo.add(d);
          dedos.push(d);
        }
        tobillo.add(pie);
        rodilla.add(rotula, cana, tobillo);
        cadera.add(muslo, rodilla);
        this.cuerpo.add(cadera);
        this.patas.push({ cadera, rodilla, tobillo, dedos, delante, s });
      }

    // --- The wings ---
    for (const s of [-1, 1] as const) {
      const hombro = new THREE.Group();
      hombro.rotation.order = "ZYX";
      hombro.position.set(s * ALA.hombro.x, ALA.hombro.y, ALA.hombro.z);
      hombro.add(new THREE.Mesh(hueso(ALA.brazo, 0.32, 0.22, s), matCortezaLisa));
      const codo = new THREE.Group();
      codo.rotation.order = "ZYX";
      codo.position.x = s * ALA.brazo;
      codo.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), matCortezaLisa));
      codo.add(new THREE.Mesh(hueso(ALA.antebrazo, 0.22, 0.15, s), matCortezaLisa));
      // Knobs along the forearm's leading edge (the picture's spiny wing edge).
      for (let k = 0; k < 5; k++) {
        const p = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), matPua);
        p.position.set(s * (0.25 + k * 0.28), 0.04, 0.08);
        p.rotation.x = Math.PI / 2 - 0.4;
        codo.add(p);
      }
      const muneca = new THREE.Group();
      muneca.rotation.order = "ZYX";
      muneca.position.x = s * ALA.antebrazo;
      muneca.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), matCortezaLisa));
      // The free thumb and its hooked claw, forward and up (the picture's wrist hook).
      const pulgar = [V(0, 0, 0), V(s * 0.12, 0.12, 0.2), V(s * 0.1, 0.32, 0.32), V(s * 0.0, 0.42, 0.2)];
      muneca.add(new THREE.Mesh(cuerno(pulgar, 0.07, 0.01, COLORES.garra, COLORES.cuernoPunta), matCuerno));
      const dedos = ALA.dedos.map((d) => {
        const b = new THREE.Group();
        b.rotation.order = "ZYX";
        const l1 = d.l * 0.55;
        const l2 = d.l * 0.45;
        b.add(new THREE.Mesh(hueso(l1, 0.12, 0.085, s), matCortezaLisa));
        const medio = new THREE.Group();
        medio.rotation.order = "ZYX";
        medio.position.x = s * l1;
        medio.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 6), matCortezaLisa));
        medio.add(new THREE.Mesh(hueso(l2, 0.085, 0.025, s), matCortezaLisa));
        const punta = new THREE.Object3D();
        punta.position.x = s * l2;
        medio.add(punta);
        b.add(medio);
        muneca.add(b);
        return { base: b, medio, punta };
      });
      codo.add(muneca);
      hombro.add(codo);
      this.cuerpo.add(hombro);
      // Its membrane: four panels (inner to the flank, and between the fingers), rebuilt from the bones each frame.
      const nV = PANELES * (PU + 1) * (PV + 1);
      const pos = new Float32Array(nV * 3);
      const uv = new Float32Array(nV * 2);
      const idx: number[] = [];
      for (let q = 0; q < PANELES; q++)
        for (let a = 0; a <= PU; a++)
          for (let b = 0; b <= PV; b++) {
            const k = q * (PU + 1) * (PV + 1) + a * (PV + 1) + b;
            uv.set([b / PV, a / PU], k * 2);
            if (a < PU && b < PV) {
              const n = k + PV + 1;
              if (s > 0) idx.push(k, n, k + 1, k + 1, n, n + 1);
              else idx.push(k, k + 1, n, k + 1, n + 1, n);
            }
          }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.setIndex(idx);
      const membrana = new THREE.Mesh(g, this.matMembrana);
      membrana.frustumCulled = false;
      this.cuerpo.add(membrana);
      this.alas.push({ s, hombro, codo, muneca, dedos, membrana, pos });
    }

    for (const o of [this.root]) o.traverse((m) => ((m as THREE.Mesh).castShadow = false));
    this.estado = estadoDragon(ronda, 0);
    this.pose(0, this.estado);
    this.root.updateMatrixWorld(true);
    const nodos = new Map<string, THREE.Object3D>([["ojo-izq", ojos[0]!], ["ojo-der", ojos[1]!], ["mandibula", mandibula]]);
    const anclas: AnclasCara = {
      ojos: [
        { hueso: "ojo-izq", lado: -1, r: [0.1, 0.1, 0.1] },
        { hueso: "ojo-der", lado: 1, r: [0.1, 0.1, 0.1] },
      ],
      boca: {
        hueso: "mandibula",
        lados: ([-1, 1] as const).map((s) => ({ desde: [s * 0.08, 0.03, 0.2] as const, hasta: [s * 0.22, 0.05, -0.02] as const, fuera: [s, 0, 0] as const })),
      },
    };
    this.cara = new CaraExpresiva((id) => nodos.get(id), anclas, { largoM: ronda.largo, piel: 0x7a6a56, linea: 0x1a0e08, superficie: [labio, craneo], semilla: 5 });
  }

  /** Its spine now (body frame): the neck turning with its head, the trunk's root, the tail waving. */
  private espina(t: number, juego: number): THREE.Vector3[] {
    const out: THREE.Vector3[] = [];
    const mira = 0.12 * Math.sin(TAU * 0.05 * t) * (0.6 + juego);
    CUELLO.forEach((p, i) => {
      const k = (CUELLO.length - i) / CUELLO.length;
      out.push(V(p.x + mira * k * 0.8, p.y + 0.06 * k * Math.sin(TAU * 0.07 * t), p.z));
    });
    for (const p of TRONCO) out.push(p.clone());
    const raiz = TRONCO[TRONCO.length - 1]!;
    for (let i = 1; i <= N_COLA; i++) {
      const k = i / N_COLA;
      // Waves running down it from side to side and a little up and down; its tip curling (the picture).
      const lado = 0.45 * Math.pow(k, 1.4) * Math.sin(TAU * 0.06 * t - i * 0.45) * (0.7 + 0.5 * juego);
      const arriba = 0.25 * Math.pow(k, 1.5) * Math.sin(TAU * 0.045 * t - i * 0.35) - 1.6 * Math.pow(k, 1.6) + (k > 0.78 ? 1.3 * Math.pow((k - 0.78) / 0.22, 2) : 0);
      out.push(V(raiz.x + lado, raiz.y + arriba, raiz.z - k * COLA_M));
    }
    return out;
  }

  private pose(t: number, e: EstadoDragon): void {
    const juego = e.fase === "ronda" ? 1 : 0.2;
    // Its body: the spine, the breath and what grows on it.
    const aire = 1 + 0.025 * Math.sin(TAU * 0.12 * t);
    const esp = this.espina(t, juego);
    this.piel.poner(esp, (v) => seccionEn(v, aire));
    brotar(this.lascas, this.piel, this.brotesLasca);
    brotar(this.matas, this.piel, this.brotesMata);
    // Its head on the nape, looking a little about (and at play, tossing).
    const nuca = esp[0]!;
    const cuello = esp[1]!;
    this.cabeza.position.copy(nuca);
    // Mostly level, as in the picture (its short neck rises steeply), turning a little with the neck as it sways.
    this.cabeza.quaternion.setFromUnitVectors(ADELANTE, nuca.clone().sub(cuello).normalize().multiplyScalar(0.3).add(V(0, -0.12, 1).normalize().multiplyScalar(0.7)).normalize());
    this.cabezaJuego.rotation.set(0.12 * Math.sin(TAU * 0.09 * t) * juego - 0.1, 0.25 * Math.sin(TAU * 0.04 * t + 1) * juego, 0.1 * Math.sin(TAU * 0.07 * t) * juego);
    this.cabezaJuego.position.set(0, 0.15, 0.35);
    this.cabezaJuego.scale.setScalar(1.4);
    // The ears flap (an elephant fans them; at play, faster and wider) and stand out like a frill.
    this.orejas.forEach((o, i) => {
      const s = i === 0 ? -1 : 1;
      o.rotation.y = s * (-0.45 + 0.3 * Math.sin(TAU * (0.2 + 0.25 * juego) * t + i * 0.4) * (0.4 + 0.6 * juego));
      o.rotation.x = -0.1;
    });
    // The trunk: hanging forward and down, curling up at play, swaying.
    const tn: THREE.Vector3[] = [];
    const L = DRAGON_SABANA_REAL.trompaM.value;
    let p = V(0, -0.2, 0.8);
    let ang = -1.3;
    let lado = 0;
    const N = 9;
    tn.push(p.clone());
    for (let i = 1; i <= N; i++) {
      const k = i / N;
      ang += (0.06 + 0.22 * k * (0.5 + 0.5 * Math.sin(TAU * 0.08 * t)) * (0.4 + juego)) * 0.9;
      lado += 0.07 * Math.sin(TAU * 0.1 * t - i * 0.5) * (0.5 + juego);
      const d = L / N;
      p = p.clone().add(V(Math.sin(lado) * d * 0.5, Math.sin(ang) * d, Math.cos(ang) * d));
      tn.push(p);
    }
    this.trompa.poner(tn, (v) => {
      const r = 0.24 + (0.075 - 0.24) * v;
      return { w: r, arriba: r * 0.95, abajo: r };
    }, V(0, 0, 1));
    const fin = this.trompa.centros[this.trompa.centros.length - 1]!;
    const tg = this.trompa.tangentes[this.trompa.tangentes.length - 1]!;
    this.nariz.position.copy(fin);
    this.nariz.quaternion.setFromUnitVectors(ADELANTE, tg);

    // The wings: spread on the round (beating or held), folded to the flanks when it rolls (`pliegue`).
    const pl = e.pliegue;
    const bate = e.alas - this.ronda.diedro;
    for (const a of this.alas) {
      const s = a.s;
      const lerp = (x: number, y: number) => x + (y - x) * pl;
      a.hombro.rotation.set(0, s * lerp(0.75, 1.25), s * lerp(e.alas, -0.35));
      a.codo.rotation.set(0, s * lerp(-0.85, -2.5), s * lerp(0.35 * bate, 0));
      a.muneca.rotation.set(0, s * lerp(0.15 - 0.12 * bate, 2.2), s * lerp(0.25 * bate, 0));
      a.dedos.forEach((d, i) => {
        d.base.rotation.set(0, s * lerp(ALA.dedos[i]!.abre, 0.1 + 0.08 * i), s * lerp(0.15 * bate - 0.03, -0.05));
        d.medio.rotation.set(0, s * lerp(0.05 + 0.04 * i, 0.1), s * lerp(-0.06 + 0.1 * bate, 0));
      });
    }
    // The legs: the fore ones hanging forward with their talons open, the hind ones trailing; paddling a little.
    for (const q of this.patas) {
      const r = Math.sin(TAU * 0.08 * t + (q.delante ? 0 : 1.5) + (q.s > 0 ? 0 : 0.7));
      if (q.delante) {
        q.cadera.rotation.set(-1.0 + 0.12 * r, 0, q.s * 0.15);
        q.rodilla.rotation.set(0.7 + 0.1 * r, 0, 0);
        q.tobillo.rotation.set(-0.2, 0, 0);
        q.dedos.forEach((d, i) => (d.rotation.x = -0.2 + 0.25 * Math.sin(TAU * 0.1 * t + i)));
      } else {
        q.cadera.rotation.set(0.35 + 0.08 * r, 0, q.s * 0.1);
        q.rodilla.rotation.set(0.55, 0, 0);
        q.tobillo.rotation.set(0.5, 0, 0);
        q.dedos.forEach((d) => (d.rotation.x = 0.3));
      }
    }
  }

  private readonly _w = new THREE.Vector3();
  /** A bone's point in the body's frame. */
  private enCuerpo(o: THREE.Object3D, out: THREE.Vector3): THREE.Vector3 {
    o.getWorldPosition(out);
    return this.cuerpo.worldToLocal(out);
  }

  /** The membranes from where the bones are now (the root's matrices must be current). */
  private membranas(): void {
    const S = new THREE.Vector3();
    const E = new THREE.Vector3();
    const Wr = new THREE.Vector3();
    const F = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    for (const a of this.alas) {
      this.enCuerpo(a.hombro, S);
      this.enCuerpo(a.codo, E);
      this.enCuerpo(a.muneca, Wr);
      F.set(a.s * ALA.flanco.x, ALA.flanco.y, ALA.flanco.z);
      const rayos = a.dedos.map((d) => [Wr.clone(), this.enCuerpo(d.medio, new THREE.Vector3()), this.enCuerpo(d.punta, new THREE.Vector3())] as const);
      const por = (ps: readonly THREE.Vector3[], k: number, out: THREE.Vector3): THREE.Vector3 => {
        // Along a polyline by its length.
        const ls = ps.slice(1).map((p, i) => p.distanceTo(ps[i]!));
        let d = k * ls.reduce((x, y) => x + y, 0);
        for (let i = 0; i < ls.length; i++) {
          if (d <= ls[i]! || i === ls.length - 1) return out.copy(ps[i]!).lerp(ps[i + 1]!, Math.min(1, d / (ls[i]! || 1)));
          d -= ls[i]!;
        }
        return out.copy(ps[ps.length - 1]!);
      };
      const L = new THREE.Vector3();
      const T = new THREE.Vector3();
      const P = new THREE.Vector3();
      const n = new THREE.Vector3();
      let k = 0;
      for (let q = 0; q < PANELES; q++) {
        // Panel 0: from the arm and forearm back to the flank and the last finger; the others, between two fingers.
        const borde = q === 0 ? [S, E, Wr] : rayos[q - 1]!;
        const otro = q === 0 ? [F, F.clone().lerp(rayos[3]![2], 0.5), rayos[3]![2]] : rayos[q]!;
        n.subVectors(por(borde, 1, tmp), q === 0 ? S : Wr).cross(new THREE.Vector3().subVectors(por(otro, 1, P), q === 0 ? S : Wr)).normalize();
        for (let i = 0; i <= PU; i++) {
          const u = i / PU;
          por(borde, u, L);
          por(otro, u, T);
          for (let j = 0; j <= PV; j++) {
            const b = j / PV;
            P.copy(L).lerp(T, b);
            // Scalloped between the tips (the trailing edge pulled in) and bellied a little by the air.
            const tira = Math.sin(Math.PI * (q === 0 ? u : b)) * (q === 0 ? b * b : u * u * u);
            const hacia = q === 0 ? L : Wr;
            P.lerp(hacia, 0.09 * tira);
            P.addScaledVector(n, a.s * 0.2 * Math.sin(Math.PI * b) * Math.sin(Math.PI * u));
            a.pos.set([P.x, P.y, P.z], k * 3);
            k++;
          }
        }
      }
      const g = a.membrana.geometry;
      (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      g.computeVertexNormals();
    }
    void this._w;
  }

  /**
   * Each frame, at the scene's clock (s). `sol` (unit, towards the Sun) and `ojo` (the camera, world) light its wings
   * from behind: the membrane glows when the Sun is low beyond it.
   */
  update(clock: number, sol?: THREE.Vector3, ojo?: THREE.Vector3): void {
    const e = estadoDragon(this.ronda, clock);
    this.estado = e;
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    this.root.rotation.set(-e.cabeceo, Math.atan2(e.rumbo.x, e.rumbo.z), e.alabeo);
    this.pose(clock, e);
    this.root.updateMatrixWorld(true);
    this.membranas();
    this.cara.update(clock, emocionDeRonda(e.fase), Math.max(0, clock - this.ultimo));
    this.ultimo = clock;
    if (sol && ojo) {
      const mira = this._w.set(e.en.x, e.en.y, e.en.z).sub(ojo).normalize();
      this.contraluz = Math.max(0, mira.dot(sol)) ** 2 * Math.max(0, Math.min(1, (0.5 - sol.y) * 2.5));
      this.matMembrana.emissiveIntensity = 0.55 + 0.9 * this.contraluz;
    }
  }

  /** Where its head is now (world), to look at it. */
  cabezaEn(out = new THREE.Vector3()): THREE.Vector3 {
    return this.cabeza.getWorldPosition(out);
  }
}
