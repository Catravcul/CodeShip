import * as THREE from "three";
import { bocanadasDeBloque, semillaDe } from "@modules/nubes/domain/cuerpo-nube";
import { destelloEn, destelloK, rayoQuebrado, type P3, type Rayo } from "@modules/nubes/domain/rayos";
import { RAYOS_DRAGON } from "@modules/nubes/data/rayos";
import type { Rol } from "@modules/fauna/data/morfologia/tipos";

/**
 * UN CUERPO DE NUBE ELÉCTRICO, DIBUJADO (D149, T114; docs/design/dragon.md §Su aspecto). Una figura de la librería de
 * morfología con `aspecto: "nube-electrica"` (el dragón) no enseña sus bloques: cada uno se rellena de bocanadas de nube
 * (modules/nubes/domain/cuerpo-nube.ts) que lo siguen al aletear, dibujadas como el cielo de nubes.ts: UNA malla
 * instanciada de bultos opacos y Lambert, blancos arriba y grises en la base, con su brillo propio (la luz que dispersa
 * una nube), sin transparencias. Encima:
 * - los ojos, que brillan (blanco amarillento, con su halo);
 * - los rayos: a intervalos al azar deterministas (domain/rayos.ts), un destello de ~0,2 s con 3–4 golpes recorre el
 *   cuerpo o salta entre las alas (líneas quebradas de luz) y alumbra la nube por dentro unos instantes: un único
 *   destello puntual reutilizado, hecho en el sombreado de la nube (sin luz de escena: añadir una recompila todos los
 *   materiales de la isla y la cuesta cada píxel);
 * - dos bigotes de luz desde el hocico, que ondean.
 * Lejos (LOD), solo un bulto por bloque. Todo cuelga de la raíz de la figura, en sus unidades.
 */

/** Lo que no se hace de nube: lo que brilla (los ojos) y lo que no se ve en una nube. */
const SIN_NUBE = new Set<Rol>(["ojo", "pupila", "parpado", "lengua", "nariz"]);
/** El radio del bulto de cada bloque en el LOD (de su caja: un poco más que la caja, 0,5). */
const NUCLEO = 0.6;
/**
 * Lejos: más allá de tantos L de la figura (su largo de hocico a cadera; el dragón entero mide 2,2 L), solo los núcleos
 * (el dragón: a más de ~23 km).
 */
const LOD_LARGOS = 14;
/** A media distancia (el dragón: a más de ~10 km), las bocanadas con menos caras (20 en vez de 80): unos pocos píxeles. */
const LOD_MEDIO = 6;
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const BOLA_TOSCA = new THREE.IcosahedronGeometry(1, 0);
const MAX_CHISPAS = 128;

export interface OpcionesNube {
  /** La bocanada más pequeña (fracción del largo L). */
  readonly rMin?: number;
  /** Cuánto del color de cada bloque (paleta) tiñe su nube (0: blanca). En la forma de una persona, algo de su ropa. */
  readonly tinte?: number;
}

/** Los caminos de sus rayos: de un hueso a otro (por dentro del cuerpo y de ala a ala), por el centro de sus bloques. */
export const CAMINOS: readonly (readonly [string, string])[] = [
  ["ala-antebrazo-izq", "ala-antebrazo-der"],
  ["ala-dedo-1-izq", "columna-0"],
  ["cuello", "cola-3"],
  ["ala-antebrazo-izq", "columna-1"],
  ["columna-0", "ala-antebrazo-der"],
  ["ala-dedo-2-der", "columna-0"],
  ["craneo", "columna-1"],
  ["ala-dedo-2-izq", "ala-dedo-3-der"],
  ["pelvis", "ala-dedo-1-der"],
  ["columna-1", "cola-6"],
];

interface Bloque {
  readonly malla: THREE.Mesh;
  readonly u: Float32Array;
  /** Cauliflower puffs' offsets from their mother (L, block frame). */
  readonly o: Float32Array;
  readonly r: Float32Array;
  readonly desde: number;
}

const tmpM = new THREE.Matrix4();
const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const Z = new THREE.Vector3(0, 0, 1);

export class CuerpoNube {
  readonly root = new THREE.Group();
  readonly nubes: THREE.InstancedMesh;
  private readonly ojos: THREE.InstancedMesh;
  private readonly halos: THREE.InstancedMesh;
  private readonly chispas: THREE.InstancedMesh;
  private readonly chispasHalo: THREE.InstancedMesh;
  private readonly bloques: Bloque[] = [];
  private readonly ojosDe: THREE.Mesh[] = [];
  private readonly porId = new Map<string, THREE.Mesh>();
  private readonly nNucleos: number;
  private readonly inv = new THREE.Matrix4();
  private readonly uFlash = { value: new THREE.Vector4(0, 0, 0, 0) };
  private readonly uFlashR = { value: 1 };
  private readonly rayos = new Map<number, Rayo>();
  private readonly semilla: number;
  private nChispas = 0;
  t = 0;
  /** Lejos de la cámara (LOD): solo un bulto por bloque. */
  lejos = false;
  /** Para las pruebas en vivo: el instante (s) que se enseña en vez del reloj (`verDestello`). */
  fijo: number | null = null;
  /** El destello de ahora (para las pruebas en vivo y la esquina). */
  destello: { readonly n: number; readonly brillo: number } | null = null;

  constructor(
    private readonly figRoot: THREE.Object3D,
    mallas: readonly THREE.Mesh[],
    private readonly paleta: (m: THREE.Mesh) => number,
    id: string,
    o: OpcionesNube = {},
  ) {
    this.root.name = "cuerpo-nube";
    this.semilla = semillaDe(id);
    const conNube = mallas.filter((m) => !SIN_NUBE.has(m.userData.rol as Rol));
    for (const m of mallas) {
      this.porId.set(m.userData.hueso as string, m);
      if (m.userData.rol === "ojo") this.ojosDe.push(m);
      m.visible = false;
    }
    this.nNucleos = conNube.length;
    let n = this.nNucleos;
    for (const m of conNube) {
      const s = (m.userData.tam as readonly [number, number, number] | undefined) ?? [m.scale.x, m.scale.y, m.scale.z];
      const bs = bocanadasDeBloque([s[0], s[1], s[2]], semillaDe(`${id}:${m.userData.hueso}`), o.rMin ?? 0.015);
      const u = new Float32Array(bs.length * 4);
      const off = new Float32Array(bs.length * 3);
      const r = new Float32Array(bs.length);
      bs.forEach((b, i) => {
        u.set([b.u[0], b.u[1], b.u[2], b.shade], i * 4);
        if (b.o) off.set(b.o, i * 3);
        r[i] = b.r;
      });
      this.bloques.push({ malla: m, u, o: off, r, desde: n });
      n += bs.length;
    }

    // The cloud: one instanced mesh of low ellipsoids (as nubes.ts), lit by the scene, its own glow greyed by each
    // puff's shade, and the flash from inside (one point, reused).
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.26 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uFlash = this.uFlash;
      sh.uniforms.uFlashR = this.uFlashR;
      sh.vertexShader = sh.vertexShader
        .replace("void main() {", "varying vec3 vNubeW;\nvoid main() {")
        .replace("#include <project_vertex>", "#include <project_vertex>\n  vNubeW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("void main() {", "varying vec3 vNubeW;\nuniform vec4 uFlash;\nuniform float uFlashR;\nvoid main() {")
        .replace(
          "vec3 totalEmissiveRadiance = emissive;",
          `vec3 totalEmissiveRadiance = emissive * vColor.rgb;
  vec3 dF = (vNubeW - uFlash.xyz) / uFlashR;
  totalEmissiveRadiance += vec3(0.85, 0.9, 1.0) * uFlash.w * exp(-dot(dF, dF));`,
        );
    };
    mat.customProgramCacheKey = () => "cuerpo-nube";
    this.nubes = new THREE.InstancedMesh(BOLA, mat, n);
    this.nubes.name = "cuerpo-nube-bocanadas";
    this.nubes.frustumCulled = false;
    const c = new THREE.Color();
    const blanco = new THREE.Color(0xffffff);
    for (let i = 0; i < this.nNucleos; i++) this.nubes.setColorAt(i, c.copy(blanco).lerp(new THREE.Color(this.paleta(conNube[i]!)), o.tinte ?? 0).multiplyScalar(0.9));
    for (const b of this.bloques) {
      const base = new THREE.Color(0xffffff).lerp(new THREE.Color(this.paleta(b.malla)), o.tinte ?? 0);
      for (let i = 0; i < b.r.length; i++) this.nubes.setColorAt(b.desde + i, c.copy(base).multiplyScalar(b.u[i * 4 + 3]!));
    }
    // LOD: far away, one puff per block; near, the puffs. Measured where it is drawn (the camera of the last frame);
    // `update` writes the ones not seen at zero size (and does not compute them).
    this.nubes.onBeforeRender = (_r, _s, cam) => {
      this.nubes.getWorldPosition(tmpV);
      const largo = this.figRoot.getWorldScale(new THREE.Vector3()).x;
      const dist = cam.position.distanceTo(tmpV);
      const lejos = dist > LOD_LARGOS * largo;
      // (The geometry takes effect from the next frame.)
      this.nubes.geometry = dist > LOD_MEDIO * largo ? BOLA_TOSCA : BOLA;
      if (lejos !== this.lejos) {
        this.lejos = lejos;
        this.update(this.t);
      }
    };

    // The eyes: glowing, with a halo.
    const luz = (color: number, o2: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false, ...o2 });
    const halo = { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false };
    this.ojos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), luz(0xfff6c8), Math.max(1, this.ojosDe.length));
    this.halos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), luz(0xffe27a, halo), Math.max(1, this.ojosDe.length));
    // Lightning and whiskers: thin glowing bars, a wider faint halo round them.
    const barra = new THREE.BoxGeometry(1, 1, 1);
    this.chispas = new THREE.InstancedMesh(barra, luz(0xf6f3ff), MAX_CHISPAS);
    this.chispasHalo = new THREE.InstancedMesh(barra, luz(0x9db6ff, { ...halo, opacity: 0.3 }), MAX_CHISPAS);
    for (const x of [this.ojos, this.halos, this.chispas, this.chispasHalo]) {
      x.frustumCulled = false;
      x.renderOrder = 2;
    }
    for (const x of [this.nubes, this.ojos, this.halos, this.chispas, this.chispasHalo]) {
      x.castShadow = false;
      x.receiveShadow = false;
    }
    this.root.add(this.nubes, this.ojos, this.halos, this.chispas, this.chispasHalo);
  }

  /** A block's matrix in the figure's frame (its node, its place, NOT its scale: the scale stays in `s`). */
  private relativa(m: THREE.Mesh, out: THREE.Matrix4): THREE.Matrix4 {
    return out.multiplyMatrices(this.inv, m.parent!.matrixWorld).multiply(tmpM.makeTranslation(m.position.x, m.position.y, m.position.z));
  }

  /** The centre of a block in the figure's frame. */
  private centro(id: string, out: THREE.Vector3): THREE.Vector3 | null {
    const m = this.porId.get(id);
    if (!m) return null;
    return out.setFromMatrixPosition(m.matrixWorld).applyMatrix4(this.inv);
  }

  /** Each frame, after the pose: the puffs follow the blocks; the eyes, the lightning (at `t`, s) and the whiskers. */
  update(t: number): void {
    this.t = t;
    if (this.fijo !== null) t = this.fijo;
    this.figRoot.updateMatrixWorld(true);
    this.inv.copy(this.figRoot.matrixWorld).invert();
    const R = new THREE.Matrix4();
    const out = new THREE.Matrix4();
    const arr = this.nubes.instanceMatrix.array as Float32Array;
    this.bloques.forEach((b, k) => {
      const m = b.malla;
      // The core: the block itself, a little smaller (it also fills between the puffs).
      if (this.lejos) out.multiplyMatrices(this.inv, m.matrixWorld).multiply(tmpM.makeScale(NUCLEO, NUCLEO, NUCLEO));
      else out.makeScale(0, 0, 0);
      out.toArray(arr, k * 16);
      if (this.lejos) {
        arr.fill(0, b.desde * 16, (b.desde + b.r.length) * 16);
        return;
      }
      this.relativa(m, R);
      const e = R.elements;
      const s = m.scale;
      for (let i = 0; i < b.r.length; i++) {
        const x = b.u[i * 4]! * s.x + b.o[i * 3]!;
        const y = b.u[i * 4 + 1]! * s.y + b.o[i * 3 + 1]!;
        const z = b.u[i * 4 + 2]! * s.z + b.o[i * 3 + 2]!;
        const r = b.r[i]!;
        const o = (b.desde + i) * 16;
        arr[o] = e[0]! * r; arr[o + 1] = e[1]! * r; arr[o + 2] = e[2]! * r; arr[o + 3] = 0;
        arr[o + 4] = e[4]! * r; arr[o + 5] = e[5]! * r; arr[o + 6] = e[6]! * r; arr[o + 7] = 0;
        arr[o + 8] = e[8]! * r; arr[o + 9] = e[9]! * r; arr[o + 10] = e[10]! * r; arr[o + 11] = 0;
        arr[o + 12] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
        arr[o + 13] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
        arr[o + 14] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
        arr[o + 15] = 1;
      }
    });
    this.nubes.instanceMatrix.needsUpdate = true;

    // Eyes: a bright core a little bigger than the eye, and its halo.
    this.ojosDe.forEach((m, i) => {
      this.centro(m.userData.hueso as string, tmpV);
      const r = Math.max(m.scale.x, m.scale.y, m.scale.z);
      this.ojos.setMatrixAt(i, tmpM.compose(tmpV, tmpQ.identity(), new THREE.Vector3().setScalar(r * 0.5)));
      this.halos.setMatrixAt(i, tmpM.compose(tmpV, tmpQ, new THREE.Vector3().setScalar(r * 1.15)));
    });
    this.ojos.count = this.halos.count = this.ojosDe.length;
    this.ojos.instanceMatrix.needsUpdate = this.halos.instanceMatrix.needsUpdate = true;

    this.nChispas = 0;
    this.bigotes(t);
    this.relampagos(t);
    this.chispas.count = this.chispasHalo.count = this.nChispas;
    this.chispas.instanceMatrix.needsUpdate = this.chispasHalo.instanceMatrix.needsUpdate = true;
  }

  /** Test hook: show (and hold) the first flash from `t` (s) on, at its first stroke; `null` lets the clock run again. */
  verDestello(t: number | null): number | null {
    if (t === null) return (this.fijo = null);
    for (let k = Math.floor(t / RAYOS_DRAGON.hueco); ; k++) {
      const d = destelloK(RAYOS_DRAGON, this.semilla, k);
      if (d.inicio >= t) return (this.fijo = d.inicio + 0.002);
    }
  }

  /** A glowing bar from a to b (figure frame), `w` wide. */
  private barra(a: THREE.Vector3, b: THREE.Vector3, w: number): void {
    if (this.nChispas >= MAX_CHISPAS) return;
    const d = tmpV.subVectors(b, a);
    const l = d.length();
    if (l < 1e-6) return;
    const q = tmpQ.setFromUnitVectors(Z, d.divideScalar(l));
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    this.chispas.setMatrixAt(this.nChispas, tmpM.compose(mid, q, new THREE.Vector3(w, w, l)));
    this.chispasHalo.setMatrixAt(this.nChispas, tmpM.compose(mid, q, new THREE.Vector3(w * 4, w * 4, l)));
    this.nChispas++;
  }

  /** Two whiskers of light from the snout, swept back and waving. */
  private bigotes(t: number): void {
    const hocico = this.porId.get("hocico") ?? this.porId.get("craneo");
    if (!hocico) return;
    const R = this.relativa(hocico, new THREE.Matrix4());
    const s = hocico.scale;
    const N = 12;
    for (const lado of [-1, 1]) {
      let prev: THREE.Vector3 | null = null;
      for (let i = 0; i <= N; i++) {
        const f = i / N;
        const onda = 0.02 * Math.sin(2 * Math.PI * (1.4 * f - 0.25 * t) + lado);
        const p = new THREE.Vector3(lado * (s.x * 0.5 + 0.06 * f + 0.04 * Math.sin(Math.PI * f)), -s.y * 0.2 - 0.03 * f + onda, s.z * 0.3 - 0.3 * f).applyMatrix4(R);
        if (prev) this.barra(prev, p, 0.0016);
        prev = p;
      }
    }
  }

  /** The flash now, if any: its bolts along their paths and the light inside the cloud. */
  private relampagos(t: number): void {
    const d = destelloEn(RAYOS_DRAGON, this.semilla, t);
    this.destello = d ? { n: d.n, brillo: d.brillo } : null;
    if (!d) {
      this.uFlash.value.w = 0;
      return;
    }
    const centro = new THREE.Vector3();
    let k = 0;
    for (const c of [d.n * 7 + 1, d.n * 3 + 4]) {
      const [ia, ib] = CAMINOS[c % CAMINOS.length]!;
      const a = this.centro(ia, new THREE.Vector3());
      const b = this.centro(ib, new THREE.Vector3());
      if (!a || !b) continue;
      let rayo = this.rayos.get(c);
      if (!rayo) {
        if (this.rayos.size > 32) this.rayos.clear();
        rayo = rayoQuebrado(this.semilla + c, 4, 2);
        this.rayos.set(c, rayo);
      }
      this.trazar(rayo, a, b, 0.0016 + 0.0012 * d.brillo);
      centro.add(a).add(b);
      k += 2;
    }
    if (!k) return;
    centro.divideScalar(k);
    // The flash lights the cloud from inside round the bolts (world frame), as a storm cloud glows.
    const w = centro.applyMatrix4(this.figRoot.matrixWorld);
    const largo = this.figRoot.getWorldScale(new THREE.Vector3()).x;
    this.uFlash.value.set(w.x, w.y, w.z, 2.2 * d.brillo);
    this.uFlashR.value = 0.35 * largo;
  }

  private trazar(r: Rayo, a: THREE.Vector3, b: THREE.Vector3, w: number): void {
    const eje = new THREE.Vector3().subVectors(b, a);
    const l = eje.length();
    const e0 = eje.clone().normalize();
    const e1 = new THREE.Vector3().crossVectors(e0, Math.abs(e0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
    const e2 = new THREE.Vector3().crossVectors(e0, e1);
    const en = (p: P3) => a.clone().addScaledVector(eje, p[0]).addScaledVector(e1, p[1] * l).addScaledVector(e2, p[2] * l);
    const linea = (ps: readonly P3[], ancho: number) => {
      for (let i = 1; i < ps.length; i++) this.barra(en(ps[i - 1]!), en(ps[i]!), ancho);
    };
    linea(r.tronco, w);
    for (const rama of r.ramas) linea(rama, w * 0.6);
  }
}
