import * as THREE from "three";
import { CUBE_FIGURE, JOINTS, type JointId } from "@modules/body/domain/skeleton";
import { CubeFigure, P } from "./interior/figure";
import type { Cargado, Parte } from "./persona-modelo";

/**
 * MANY PEOPLE WITH THEIR WHOLE MODELS (docs/design/macrocosmos.md §7.4): the same rigged parts one person is made of
 * (persona-modelo.ts), drawn once for everybody who shares them. The poses are read once from the game's own figure
 * (standing, a stride, casting) into a small picture of joint matrices; each instance says which row it is in, so a
 * hundred people walk at their own step in one call for each material.
 */
const FILAS_PASO = 32;
const FILA_QUIETO = FILAS_PASO;
const FILA_HECHIZO = FILAS_PASO + 1;
/** Under water: a whole round of the crawl, and one of treading. */
const FILA_NADA = FILAS_PASO + 2;
const FILA_FLOTA = FILA_NADA + FILAS_PASO;
const FILAS = FILA_FLOTA + FILAS_PASO;

/** Each joint's place at rest (feet on y = 0): the models were bound there. */
const REPOSO = (() => {
  const out = {} as Record<JointId, THREE.Vector3>;
  for (const j of CUBE_FIGURE.joints) out[j.id] = new THREE.Vector3(j.pivot.x, j.pivot.y, j.pivot.z).add(j.parent ? out[j.parent] : new THREE.Vector3());
  return out;
})();

let posturas: THREE.DataTexture | undefined;
/** A row for each pose, three texels (a matrix's rows) for each joint. */
function texturaPosturas(): THREE.DataTexture {
  if (posturas) return posturas;
  const datos = new Float32Array(FILAS * JOINTS.length * 12);
  const f = new CubeFigure();
  const m = new THREE.Matrix4();
  const guarda = (fila: number) => {
    // Eased all the way to where it is going.
    for (let i = 0; i < 40; i++) f.update(1 / 30, 14);
    f.root.updateMatrixWorld(true);
    JOINTS.forEach((id, j) => {
      const r = REPOSO[id];
      m.copy(f.articulaciones[id].matrixWorld).multiply(new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z));
      const e = m.elements;
      for (let k = 0; k < 3; k++) datos.set([e[k]!, e[4 + k]!, e[8 + k]!, e[12 + k]!], (fila * JOINTS.length * 3 + j * 3 + k) * 4);
    });
  };
  for (let i = 0; i < FILAS_PASO; i++) {
    f.walk((i / FILAS_PASO) * Math.PI * 2, 1);
    guarda(i);
  }
  f.pose("stand");
  guarda(FILA_QUIETO);
  f.poseAngles(P({ torso: 0.12, shoulderX: [-1.65, -1.35], shoulderZ: [0.1, -0.22], elbow: [-0.1, -0.5], hip: [-0.35, 0.3], knee: [0.3, 0.1] }));
  guarda(FILA_HECHIZO);
  for (const [fila, avanza] of [[FILA_NADA, true], [FILA_FLOTA, false]] as const)
    for (let i = 0; i < FILAS_PASO; i++) {
      f.swim((i / FILAS_PASO) * Math.PI * 2, avanza);
      guarda(fila + i);
    }
  posturas = new THREE.DataTexture(datos, JOINTS.length * 3, FILAS, THREE.RGBAFormat, THREE.FloatType);
  posturas.needsUpdate = true;
  return posturas;
}

/** Makes a material take each instance's pose, after whatever it already does (the fog of war). */
function conPostura<M extends THREE.Material>(m: M): M {
  const antes = m.onBeforeCompile;
  const clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r);
    s.uniforms.posturas = { value: texturaPosturas() };
    s.vertexShader = s.vertexShader
      .replace("void main() {", /* glsl */ `
        attribute vec4 huesos;
        attribute vec4 pesos;
        // Its row walking, its row otherwise, and how much of the second.
        attribute vec3 postura;
        uniform highp sampler2D posturas;
        mat4 huesoEn(float h, float fila) {
          int x = int(h + 0.5) * 3, y = int(fila + 0.5);
          return transpose(mat4(texelFetch(posturas, ivec2(x, y), 0), texelFetch(posturas, ivec2(x + 1, y), 0), texelFetch(posturas, ivec2(x + 2, y), 0), vec4(0., 0., 0., 1.)));
        }
        mat4 pielEn(float fila) {
          return huesoEn(huesos.x, fila) * pesos.x + huesoEn(huesos.y, fila) * pesos.y + huesoEn(huesos.z, fila) * pesos.z + huesoEn(huesos.w, fila) * pesos.w;
        }
        void main() {
          mat4 enPostura = postura.z <= 0.001 ? pielEn(postura.x) : postura.z >= 0.999 ? pielEn(postura.y) : pielEn(postura.x) * (1. - postura.z) + pielEn(postura.y) * postura.z;`)
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = mat3(enPostura) * objectNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = (enPostura * vec4(transformed, 1.)).xyz;");
  };
  m.customProgramCacheKey = () => `${clave}|postura`;
  return m;
}

const primero = (p: Parte): THREE.MeshStandardMaterial => (Array.isArray(p.material) ? p.material[0] : p.material) as THREE.MeshStandardMaterial;

/** Several parts as one geometry, their joints counted as the game's and each corner in its own colour. */
function junta(partes: readonly Parte[], conUv: boolean): THREE.BufferGeometry {
  const n = partes.reduce((s, p) => s + p.geometry.attributes.position!.count, 0);
  const pos = new Float32Array(n * 3);
  const nor = new Int8Array(n * 4);
  const col = new Uint8Array(n * 4);
  const hue = new Uint8Array(n * 4);
  const pes = new Uint8Array(n * 4);
  const uv = conUv ? new Float32Array(n * 2) : undefined;
  const ind: number[] = [];
  let o = 0;
  for (const p of partes) {
    const g = p.geometry;
    const [a, b, c, u, si, sw] = ["position", "normal", "color", "uv", "skinIndex", "skinWeight"].map((k) => g.attributes[k]) as (THREE.BufferAttribute | undefined)[];
    const tinte = conUv ? new THREE.Color(1, 1, 1) : primero(p).color;
    const de = p.huesos.map((h) => JOINTS.indexOf(h));
    for (let i = 0; i < a!.count; i++) {
      const q = o + i;
      pos.set([a!.getX(i), a!.getY(i), a!.getZ(i)], q * 3);
      if (b) nor.set([b.getX(i) * 127, b.getY(i) * 127, b.getZ(i) * 127], q * 4);
      const t = primero(p).vertexColors && c ? [c.getX(i), c.getY(i), c.getZ(i)] : [1, 1, 1];
      col.set([Math.min(1, t[0]! * tinte.r) * 255, Math.min(1, t[1]! * tinte.g) * 255, Math.min(1, t[2]! * tinte.b) * 255, 255], q * 4);
      for (let k = 0; k < 4; k++) {
        hue[q * 4 + k] = de[si!.getComponent(i, k)] ?? 0;
        pes[q * 4 + k] = Math.round(sw!.getComponent(i, k) * 255);
      }
      if (uv && u) uv.set([u.getX(i), u.getY(i)], q * 2);
    }
    const idx = g.index;
    for (let i = 0, m = idx ? idx.count : a!.count; i < m; i++) ind.push(o + (idx ? idx.getX(i) : i));
    o += a!.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute("color", new THREE.BufferAttribute(col, 4, true));
  g.setAttribute("huesos", new THREE.BufferAttribute(hue, 4));
  g.setAttribute("pesos", new THREE.BufferAttribute(pes, 4, true));
  if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(ind);
  return g;
}

/** `nada` and `flota`: under water, on their way (lying along it) and still. */
export type Gesto = "quieto" | "anda" | "hechizo" | "nada" | "flota";

/**
 * Everybody who shares these parts. What has no picture goes together in one call, what glows in another, and each
 * picture in its own. `viste` puts on every material what the scene asks of its own (the fog of war).
 */
export class Multitud {
  readonly root = new THREE.Group();
  /** Triangles of one of them. */
  readonly triangulos: number;
  private readonly mallas: THREE.InstancedMesh[] = [];
  private readonly pieles: THREE.InstancedMesh[] = [];
  private readonly postura: THREE.InstancedBufferAttribute;
  private readonly matrices: THREE.InstancedBufferAttribute;
  private readonly tonos: THREE.InstancedBufferAttribute;
  private n = 0;

  constructor(partes: Cargado, readonly cap: number, viste: (m: THREE.Material) => void, esPiel: (p: Parte) => boolean = () => false) {
    this.postura = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.matrices = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16);
    this.tonos = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
    for (const a of [this.postura, this.matrices, this.tonos]) a.setUsage(THREE.DynamicDrawUsage);
    const lisas = partes.filter((p) => !primero(p).map && !brilla(p));
    const luces = partes.filter(brilla);
    // Those with a picture, by picture: the two eyes share theirs.
    const porMapa = new Map<THREE.Texture, Parte[]>();
    for (const p of partes) {
      const t = primero(p).map;
      if (t && !brilla(p)) porMapa.set(t, [...(porMapa.get(t) ?? []), p]);
    }
    if (lisas.length) this.malla(junta(lisas, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), viste);
    if (luces.length) this.malla(junta(luces.map(conSuLuz), false), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), viste);
    for (const ps of porMapa.values()) {
      const m = primero(ps[0]!).clone();
      // (the scene has no picture of a sky for a metal to show)
      m.metalness = Math.min(m.metalness, 0.2);
      const malla = this.malla(junta(ps, true), m, viste);
      if (ps.some(esPiel)) this.pieles.push(malla);
    }
    for (const m of this.pieles) m.instanceColor = this.tonos;
    this.triangulos = this.mallas.reduce((s, m) => s + m.geometry.index!.count / 3, 0);
  }

  private malla(g: THREE.BufferGeometry, m: THREE.Material, viste: (m: THREE.Material) => void): THREE.InstancedMesh {
    g.setAttribute("postura", this.postura);
    viste(m);
    const malla = new THREE.InstancedMesh(g, conPostura(m), 0);
    malla.instanceMatrix = this.matrices;
    malla.frustumCulled = false;
    this.mallas.push(malla);
    this.root.add(malla);
    return malla;
  }

  /** One more this frame. `fase`: its stride (rad); `tono`: what multiplies its skin. */
  pon(m: THREE.Matrix4, gesto: Gesto, fase: number, tono?: THREE.Color): void {
    if (this.n >= this.cap) return;
    m.toArray(this.matrices.array, this.n * 16);
    const vuelta = ((fase / (Math.PI * 2)) % 1 + 1) % 1;
    const primera = gesto === "nada" ? FILA_NADA : gesto === "flota" ? FILA_FLOTA : 0;
    this.postura.setXYZ(this.n, primera + (Math.floor(vuelta * FILAS_PASO) % FILAS_PASO), gesto === "hechizo" ? FILA_HECHIZO : FILA_QUIETO, gesto === "quieto" || gesto === "hechizo" ? 1 : 0);
    if (tono) this.tonos.setXYZ(this.n, tono.r, tono.g, tono.b);
    this.n++;
  }

  /** No room for one more this frame. */
  get lleno(): boolean {
    return this.n >= this.cap;
  }

  acaba(): void {
    for (const m of this.mallas) (m.count = this.n), (m.visible = this.n > 0);
    if (this.n) for (const a of [this.postura, this.matrices, this.tonos]) a.needsUpdate = true;
    this.n = 0;
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const m of this.mallas) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
  }
}

function brilla(p: Parte): boolean {
  const m = primero(p);
  return !!m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05 && m.emissiveIntensity > 0 && !m.emissiveMap;
}
/** A glowing part, painted the colour of its light. */
function conSuLuz(p: Parte): Parte {
  const m = primero(p);
  return { ...p, material: new THREE.MeshStandardMaterial({ color: m.emissive }) };
}

/** Something hard, in the figure's place at rest, that goes whole with one joint. */
export function rigida(nombre: string, g: THREE.BufferGeometry, material: Parte["material"], hueso: JointId): Parte {
  const n = g.attributes.position!.count;
  g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(n * 4), 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4));
  if (!g.attributes.normal) g.computeVertexNormals();
  return { nombre, geometry: g, material, huesos: [hueso] };
}

/** A figure built by code (a master in human form), as parts that follow its joints whole: what hangs from each joint moves with it. */
export function partesDeFigura(f: CubeFigure): Cargado {
  f.root.updateMatrixWorld(true);
  const de = new Map<THREE.Object3D, JointId>(JOINTS.map((j) => [f.articulaciones[j], j]));
  const out: Parte[] = [];
  const m = new THREE.Matrix4();
  f.root.traverseVisible((o) => {
    const malla = o as THREE.Mesh;
    if (!malla.isMesh) return;
    let a: THREE.Object3D | null = malla;
    while (a && !de.has(a)) a = a.parent;
    const j = de.get(a ?? f.root) ?? "Hips";
    const r = REPOSO[j];
    m.copy(f.articulaciones[j].matrixWorld).invert().multiply(malla.matrixWorld).premultiply(new THREE.Matrix4().makeTranslation(r.x, r.y, r.z));
    const g = malla.geometry.clone().applyMatrix4(m);
    out.push(rigida(malla.name || "pieza", g, malla.material, j));
  });
  return out;
}
