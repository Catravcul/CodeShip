import * as THREE from "three";
import { bocanadasDeBloque, detalleNube, semillaDe, type DetalleNube } from "@modules/nubes/domain/cuerpo-nube";
import { destelloEn, destelloK, rayoQuebrado, type P3, type Rayo } from "@modules/nubes/domain/rayos";
import { ARCOS_COLMILLOS, RAYOS_DRAGON } from "@modules/nubes/data/rayos";
import { aLoMenos, arcosEn, luzBoca, type Colmillo } from "@modules/nubes/domain/boca";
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
 * - dos bigotes de luz desde el hocico, que ondean;
 * - D158 (T116) y D159 (T122): la boca abierta, llena de rayos por dentro (Berón: «no es que los dientes sean
 *   brillantes tal cual sino que el interior está lleno de rayos»): dos filas de colmillos DE NUBE (el material de las
 *   bocanadas, no emisivos) que se recortan contra la luz eléctrica de la boca y la garganta; esa luz chisporrotea siempre
 *   y late con los destellos de dentro del cuerpo (domain/boca.ts `luzBoca`, el mismo reloj), alumbra por dentro la nube
 *   de alrededor de la boca (un segundo punto en el sombreado), con rayitos que crepitan en la garganta, y de vez en
 *   cuando un arco pequeño rebota entre los colmillos (`arcosEn`). Lo que brilla no mide menos de unos píxeles a la
 *   distancia de la cámara (`aLoMenos`): se ve desde los pisos del reino.
 * El detalle (LOD), por lo que ocupa una bocanada en pantalla a la distancia real a la cámara (domain/cuerpo-nube.ts
 * `detalleNube`): cerca, las bocanadas con coliflor; a media distancia, sin ella (y más lejos, de 36 caras); lejos, un
 * bulto por bloque, su propia malla. Todo cuelga de la raíz de la figura, en sus unidades.
 */

/** Lo que no se hace de nube: lo que brilla (los ojos) y lo que no se ve en una nube. */
const SIN_NUBE = new Set<Rol>(["ojo", "pupila", "parpado", "lengua", "nariz"]);
/** D158: el hueco de la boca (su bloque «boca») tampoco: la boca abierta se ve por dentro, con su luz. */
const HUECO = new Set(["boca"]);
/** El radio del bulto de cada bloque en el LOD (de su caja: un poco más que la caja, 0,5). */
const NUCLEO = 0.6;
const BOLA = new THREE.IcosahedronGeometry(1, 1);
/** A media distancia: un dodecaedro (36 caras), más redondo que el icosaedro de 20 a igual coste. */
const BOLA_TOSCA = new THREE.DodecahedronGeometry(1, 0);
/** Lejos, el bulto de cada bloque (20 caras). */
const BOLA_NUCLEO = new THREE.IcosahedronGeometry(1, 0);
/** D158: los dientes por fila y lado (dos filas, arriba y abajo; nuestro, de la imagen). */
const DIENTES = 7;
const MAX_CHISPAS = 200;
/** D159: cada cuánto cambian de forma los rayitos de la garganta (s; nuestro). */
const CREPITA = 0.08;
/** D159: el color de dentro de la boca: azul eléctrico cuando solo chisporrotea, blanco azulado cuando late el rayo. */
const DENTRO_BASE = new THREE.Color(0x3a5cf0);
const DENTRO_PICO = new THREE.Color(0xb4ccff);

/** D159: a soft round glow (white in the middle, fading to nothing at the edge), made once in memory. */
let disco: THREE.DataTexture | undefined;
function discoSuave(): THREE.DataTexture {
  if (disco) return disco;
  const n = 64;
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
      const a = Math.max(0, 1 - r) ** 2;
      d.set([255, 255, 255, Math.round(255 * a)], (y * n + x) * 4);
    }
  disco = new THREE.DataTexture(d, n, n);
  disco.needsUpdate = true;
  return disco;
}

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
  /** 1: a cauliflower puff (hidden at middle distance). */
  readonly hijo: Uint8Array;
  /** Each puff's slot in the mesh (the mothers first, then the cauliflower). */
  readonly slot: Uint32Array;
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
  /** D158, D159: its cloud fangs and the light inside its open mouth and throat (only a figure with a jaw and a snout). */
  private readonly dientes?: THREE.InstancedMesh;
  private readonly bocaLuz?: THREE.Mesh;
  private readonly gargantaLuz?: THREE.Mesh;
  /** D159: the glow of the lightning inside, seen through the cloud of the head (a soft disc facing the camera). */
  private readonly bocaHalo?: THREE.Sprite;
  /** D159: the camera, in the figure's frame (last frame). */
  private readonly camFig = new THREE.Vector3(0, 0, 1e6);
  /** D159: each fang's tip (figure frame), by row, side and index, for the arcs. */
  private readonly puntas = new Map<string, THREE.Vector3>();
  private readonly uBoca = { value: new THREE.Vector4(0, 0, 0, 0) };
  private readonly uBocaR = { value: 1 };
  /** D159: what a physical pixel measures at the camera's distance, in figure units (for the minimum sizes). */
  private unidadPx = 0;
  /** La luz de la boca ahora (0…1; para las pruebas en vivo). */
  luzBoca = 0;
  /** The mean puff radius (figure units), for the LOD. */
  private readonly rMedio: number;
  private readonly bloques: Bloque[] = [];
  private readonly ojosDe: THREE.Mesh[] = [];
  private readonly porId = new Map<string, THREE.Mesh>();
  private readonly nNucleos: number;
  /** The far cores (one per block). */
  readonly nucleos: THREE.InstancedMesh;
  /** How many puffs are mothers (the first slots). */
  private readonly nMadres: number;
  private readonly inv = new THREE.Matrix4();
  private readonly uFlash = { value: new THREE.Vector4(0, 0, 0, 0) };
  private readonly uFlashR = { value: 1 };
  private readonly rayos = new Map<number, Rayo>();
  private readonly semilla: number;
  private nChispas = 0;
  t = 0;
  /** El detalle de ahora (LOD, por la distancia real a la cámara): «lejos», solo un bulto por bloque. */
  detalle: DetalleNube = "cerca";
  get lejos(): boolean {
    return this.detalle === "lejos";
  }
  set lejos(v: boolean) {
    this.detalle = v ? "lejos" : "cerca";
  }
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
    const conNube = mallas.filter((m) => !SIN_NUBE.has(m.userData.rol as Rol) && !HUECO.has(m.userData.hueso as string));
    for (const m of mallas) {
      this.porId.set(m.userData.hueso as string, m);
      if (m.userData.rol === "ojo") this.ojosDe.push(m);
      m.visible = false;
    }
    this.nNucleos = conNube.length;
    // D158: the slots: first every block's puffs (the mothers), then their cauliflower (the children), so that at middle
    // distance the mesh draws only the first `nMadres` (the rest are not even sent); the cores are their own mesh.
    const todas = conNube.map((m) => {
      const s = (m.userData.tam as readonly [number, number, number] | undefined) ?? [m.scale.x, m.scale.y, m.scale.z];
      return { m, bs: bocanadasDeBloque([s[0], s[1], s[2]], semillaDe(`${id}:${m.userData.hueso}`), o.rMin ?? 0.015) };
    });
    this.nMadres = todas.reduce((a, t) => a + t.bs.filter((b) => !b.o).length, 0);
    let madre = 0;
    let hija = this.nMadres;
    for (const { m, bs } of todas) {
      const u = new Float32Array(bs.length * 4);
      const off = new Float32Array(bs.length * 3);
      const r = new Float32Array(bs.length);
      const hijo = new Uint8Array(bs.length);
      const slot = new Uint32Array(bs.length);
      bs.forEach((b, i) => {
        u.set([b.u[0], b.u[1], b.u[2], b.shade], i * 4);
        if (b.o) {
          off.set(b.o, i * 3);
          hijo[i] = 1;
          slot[i] = hija++;
        } else slot[i] = madre++;
        r[i] = b.r;
      });
      this.bloques.push({ malla: m, u, o: off, r, hijo, slot });
    }
    const n = hija;

    let suma = 0;
    let cuenta = 0;
    for (const b of this.bloques)
      for (let i = 0; i < b.r.length; i++)
        if (!b.hijo[i]) {
          suma += b.r[i]!;
          cuenta++;
        }
    this.rMedio = cuenta ? suma / cuenta : 0.02;

    // The cloud: one instanced mesh of low ellipsoids (as nubes.ts), lit by the scene, its own glow greyed by each
    // puff's shade, and the flash from inside (one point, reused).
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.26 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uFlash = this.uFlash;
      sh.uniforms.uFlashR = this.uFlashR;
      sh.uniforms.uBoca = this.uBoca;
      sh.uniforms.uBocaR = this.uBocaR;
      sh.vertexShader = sh.vertexShader
        .replace("void main() {", "varying vec3 vNubeW;\nvoid main() {")
        .replace("#include <project_vertex>", "#include <project_vertex>\n  vNubeW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("void main() {", "varying vec3 vNubeW;\nuniform vec4 uFlash;\nuniform float uFlashR;\nuniform vec4 uBoca;\nuniform float uBocaR;\nvoid main() {")
        .replace(
          "vec3 totalEmissiveRadiance = emissive;",
          `vec3 totalEmissiveRadiance = emissive * vColor.rgb;
  vec3 dF = (vNubeW - uFlash.xyz) / uFlashR;
  totalEmissiveRadiance += vec3(0.85, 0.9, 1.0) * uFlash.w * exp(-dot(dF, dF));
  vec3 dB = (vNubeW - uBoca.xyz) / uBocaR;
  totalEmissiveRadiance += vec3(0.18, 0.36, 1.0) * uBoca.w * exp(-dot(dB, dB));`,
        );
    };
    mat.customProgramCacheKey = () => "cuerpo-nube";
    this.nubes = new THREE.InstancedMesh(BOLA, mat, n);
    this.nubes.name = "cuerpo-nube-bocanadas";
    this.nubes.frustumCulled = false;
    // Far away (LOD), one rough puff per block, its own small mesh.
    this.nucleos = new THREE.InstancedMesh(BOLA_NUCLEO, mat, Math.max(1, this.nNucleos));
    this.nucleos.name = "cuerpo-nube-nucleos";
    this.nucleos.frustumCulled = false;
    this.nucleos.visible = false;
    const c = new THREE.Color();
    const blanco = new THREE.Color(0xffffff);
    for (let i = 0; i < this.nNucleos; i++) this.nucleos.setColorAt(i, c.copy(blanco).lerp(new THREE.Color(this.paleta(conNube[i]!)), o.tinte ?? 0).multiplyScalar(0.9));
    for (const b of this.bloques) {
      const base = new THREE.Color(0xffffff).lerp(new THREE.Color(this.paleta(b.malla)), o.tinte ?? 0);
      for (let i = 0; i < b.r.length; i++) this.nubes.setColorAt(b.slot[i]!, c.copy(base).multiplyScalar(b.u[i * 4 + 3]!));
    }

    // The eyes: glowing, with a halo.
    const luz = (color: number, o2: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false, ...o2 });
    const halo = { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false };
    this.ojos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), luz(0xfff6c8), Math.max(1, this.ojosDe.length));
    this.halos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), luz(0xffe27a, halo), Math.max(1, this.ojosDe.length));
    // Lightning and whiskers: thin glowing bars, a wider faint halo round them.
    const barra = new THREE.BoxGeometry(1, 1, 1);
    this.chispas = new THREE.InstancedMesh(barra, luz(0xf6f3ff), MAX_CHISPAS);
    this.chispasHalo = new THREE.InstancedMesh(barra, luz(0x9db6ff, { ...halo, opacity: 0.3 }), MAX_CHISPAS);
    // LOD (D158): by what a puff measures on the screen, in its physical pixels, at its real distance from the camera
    // (domain `detalleNube`). Measured on the eyes (always drawn, whatever the detail) with this frame's camera.
    const tam = new THREE.Vector2();
    this.ojos.onBeforeRender = (r, _s, cam) => {
      this.figRoot.getWorldPosition(tmpV);
      const largo = this.figRoot.getWorldScale(new THREE.Vector3()).x;
      const dist = cam.position.distanceTo(tmpV);
      const fov = cam instanceof THREE.PerspectiveCamera ? (cam.fov * Math.PI) / 180 : Math.PI / 3;
      const pxRad = r.getDrawingBufferSize(tam).y / 2 / Math.tan(fov / 2);
      this.unidadPx = dist / pxRad / Math.max(largo, 1e-9);
      this.camFig.copy(cam.position).applyMatrix4(this.inv);
      const d = detalleNube(this.rMedio * largo, dist, pxRad);
      if (d !== this.detalle) {
        this.detalle = d;
        this.update(this.t);
      }
    };
    // D159: the open mouth's fangs, OF CLOUD (the puffs' material: white, not glowing, lit from inside by the mouth's
    // light), and the electric glow inside the mouth and the throat.
    if (this.porId.has("mandibula") && this.porId.has("hocico")) {
      const cono = new THREE.ConeGeometry(0.5, 1, 7, 2);
      cono.translate(0, 0.5, 0);
      this.dientes = new THREE.InstancedMesh(cono, mat, DIENTES * 4);
      this.dientes.name = "cuerpo-nube-dientes";
      for (let i = 0; i < DIENTES * 4; i++) this.dientes.setColorAt(i, c.setScalar(0.97));
      this.bocaLuz = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), luz(DENTRO_BASE.getHex(), { transparent: true, opacity: 0.92 }));
      this.bocaLuz.name = "cuerpo-nube-boca";
      this.gargantaLuz = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), luz(0x2438b8, { transparent: true, opacity: 0.9 }));
      this.gargantaLuz.name = "cuerpo-nube-garganta";
      this.bocaHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: discoSuave(), color: 0x3a5cff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
      this.bocaHalo.name = "cuerpo-nube-boca-halo";
      this.root.add(this.dientes, this.gargantaLuz, this.bocaLuz, this.bocaHalo);
    }
    for (const x of [this.ojos, this.halos, this.chispas, this.chispasHalo, ...(this.dientes ? [this.dientes] : []), ...(this.bocaLuz ? [this.bocaLuz] : []), ...(this.gargantaLuz ? [this.gargantaLuz] : []), ...(this.bocaHalo ? [this.bocaHalo] : [])]) {
      x.frustumCulled = false;
      x.renderOrder = 2;
    }
    for (const x of [this.nubes, this.nucleos, this.ojos, this.halos, this.chispas, this.chispasHalo]) {
      x.castShadow = false;
      x.receiveShadow = false;
    }
    this.root.add(this.nubes, this.nucleos, this.ojos, this.halos, this.chispas, this.chispasHalo);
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
    const lejos = this.detalle === "lejos";
    const sinHijos = this.detalle === "medio" || this.detalle === "tosco";
    // D158: what is drawn at this detail (the cores far away; the mothers alone at middle distance; all near).
    this.nucleos.visible = lejos;
    this.nubes.visible = !lejos;
    this.nubes.count = sinHijos ? this.nMadres : (this.nubes.instanceMatrix.count);
    this.nubes.geometry = this.detalle === "tosco" ? BOLA_TOSCA : BOLA;
    this.bloques.forEach((b, k) => {
      const m = b.malla;
      if (lejos) {
        // The core: the block itself, a little bigger than its box.
        this.nucleos.setMatrixAt(k, out.multiplyMatrices(this.inv, m.matrixWorld).multiply(tmpM.makeScale(NUCLEO, NUCLEO, NUCLEO)));
        return;
      }
      this.relativa(m, R);
      const e = R.elements;
      const s = m.scale;
      for (let i = 0; i < b.r.length; i++) {
        if (sinHijos && b.hijo[i]) continue;
        const x = b.u[i * 4]! * s.x + b.o[i * 3]!;
        const y = b.u[i * 4 + 1]! * s.y + b.o[i * 3 + 1]!;
        const z = b.u[i * 4 + 2]! * s.z + b.o[i * 3 + 2]!;
        const o = b.slot[i]! * 16;
        const r = b.r[i]!;
        arr[o] = e[0]! * r; arr[o + 1] = e[1]! * r; arr[o + 2] = e[2]! * r; arr[o + 3] = 0;
        arr[o + 4] = e[4]! * r; arr[o + 5] = e[5]! * r; arr[o + 6] = e[6]! * r; arr[o + 7] = 0;
        arr[o + 8] = e[8]! * r; arr[o + 9] = e[9]! * r; arr[o + 10] = e[10]! * r; arr[o + 11] = 0;
        arr[o + 12] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
        arr[o + 13] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
        arr[o + 14] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
        arr[o + 15] = 1;
      }
    });
    if (lejos) this.nucleos.instanceMatrix.needsUpdate = true;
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
    this.boca(t);
    this.chispas.count = this.chispasHalo.count = this.nChispas;
    this.chispas.instanceMatrix.needsUpdate = this.chispasHalo.instanceMatrix.needsUpdate = true;
  }

  /**
   * D158, D159: its open mouth, full of lightning inside: cloud fangs along the snout's underside and the jaw's top,
   * pointing at each other, against an electric glow between the jaws and down the throat that crackles all the time and
   * beats with the body's flashes (`luzBoca`), with small bolts crackling in the throat, and arcs that bounce from fang
   * to fang now and then (`arcosEn`). What glows is never smaller than a few pixels (seen from the floors of the realm).
   */
  private boca(t: number): void {
    const H = this.porId.get("hocico");
    const M = this.porId.get("mandibula");
    if (!this.dientes || !this.bocaLuz || !this.gargantaLuz || !H || !M) return;
    const RH = this.relativa(H, new THREE.Matrix4());
    const RM = this.relativa(M, new THREE.Matrix4());
    const sh = H.scale;
    const sm = M.scale;
    const largo = Math.max(sh.y, sm.y) * 0.8;
    const ancho = largo * 0.4;
    const px = this.unidadPx;
    let k = 0;
    const abajo = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
    const q = new THREE.Quaternion();
    const rq = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    const up = new THREE.Vector3();
    for (const [R, s, signo, fila] of [[RH, sh, -1, 0], [RM, sm, 1, 1]] as const) {
      R.decompose(tmpV, rq, sc);
      for (const lado of [-1, 1] as const)
        for (let i = 0; i < DIENTES; i++) {
          const f = (i + 0.5) / DIENTES;
          // Along the jaw's edge, from the back (−z) to the tip, the front ones closer to the middle (a U); the fangs
          // (the 2nd from the front) longer.
          const p = new THREE.Vector3(lado * s.x * (0.42 - 0.22 * f * f), signo * s.y * 0.5, s.z * (f - 0.55)).applyMatrix4(R);
          const l = largo * (i === DIENTES - 2 ? 1.5 : i % 2 ? 0.8 : 1.05) * (1 - 0.25 * f);
          q.copy(rq);
          if (signo < 0) q.multiply(abajo);
          this.dientes.setMatrixAt(k++, tmpM.compose(p, q, new THREE.Vector3(ancho, l, ancho)));
          this.puntas.set(`${fila}${lado}${i}`, p.clone().add(up.set(0, 1, 0).applyQuaternion(q).multiplyScalar(l * 0.92)));
        }
    }
    this.dientes.count = k;
    this.dientes.visible = this.detalle !== "lejos";
    this.dientes.instanceMatrix.needsUpdate = true;
    // The light inside: between the snout's underside and the jaw's top, and down the throat (behind the jaws).
    const a = new THREE.Vector3(0, -sh.y * 0.5, 0).applyMatrix4(RH);
    const b = new THREE.Vector3(0, sm.y * 0.5, 0).applyMatrix4(RM);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const luz = luzBoca(RAYOS_DRAGON, this.semilla, t);
    this.luzBoca = luz;
    const hueco = Math.max(a.distanceTo(b), sh.y * 0.6);
    const minR = px * 3;
    this.bocaLuz.position.copy(mid);
    this.bocaLuz.quaternion.copy(rq);
    this.bocaLuz.scale.set(aLoMenos(sh.x * 0.42, px, 4), aLoMenos(hueco * 0.42, px, 3), aLoMenos(sh.z * 0.6, px, 4));
    (this.bocaLuz.material as THREE.MeshBasicMaterial).color.copy(DENTRO_BASE).lerp(DENTRO_PICO, luz);
    const garganta = new THREE.Vector3(0, -sh.y * 0.45, -sh.z * 0.75).applyMatrix4(RH);
    this.gargantaLuz.position.copy(garganta);
    this.gargantaLuz.quaternion.copy(rq);
    this.gargantaLuz.scale.set(aLoMenos(sh.x * 0.36, px, 4), aLoMenos(hueco * 0.38, px, 3), aLoMenos(sh.z * 0.7, px, 5));
    (this.gargantaLuz.material as THREE.MeshBasicMaterial).color.setHex(0x2438b8).lerp(DENTRO_BASE, luz);
    // Its glow through the cloud of the head: a soft disc on the near side of the head (pulled towards the camera, so
    // the head's own puffs do not hide it), bigger and brighter as it beats; never under ~16 px (seen from the floors).
    if (this.bocaHalo) {
      const centroH = mid.clone().lerp(garganta, 0.4);
      const haciaCam = this.camFig.clone().sub(centroH);
      const dCam = haciaCam.length();
      this.bocaHalo.position.copy(centroH).addScaledVector(haciaCam.normalize(), Math.min(sh.z * 0.9, dCam * 0.5));
      this.bocaHalo.scale.setScalar(aLoMenos(sh.z * 1.9 * (0.75 + 0.5 * luz), px, 16));
      this.bocaHalo.material.opacity = 0.08 + 0.3 * luz;
    }
    // It lights the cloud round the mouth from inside (the fangs too, which stand out against it).
    const w = mid.clone().lerp(garganta, 0.3).applyMatrix4(this.figRoot.matrixWorld);
    const escala = this.figRoot.getWorldScale(new THREE.Vector3()).x;
    this.uBoca.value.set(w.x, w.y, w.z, 0.45 * luz);
    this.uBocaR.value = Math.max(sh.z * 0.8, minR) * escala;
    // Small bolts crackling in the throat and the mouth (new shapes every CREPITA s), brighter as it beats.
    const ancho0 = aLoMenos(0.0007 + 0.0008 * luz, px, 1.2);
    const c = Math.floor(t / CREPITA);
    for (let j = 0; j < 2; j++) {
      const sem = this.semilla + 1000 + (c * 2 + j) * 7919;
      const fin = new THREE.Vector3(
        sh.x * 0.35 * Math.sin(sem * 0.37),
        -sh.y * (0.45 + 0.25 * Math.sin(sem * 0.61)),
        sh.z * (0.1 + 0.35 * Math.abs(Math.sin(sem * 0.23))),
      ).applyMatrix4(RH);
      this.trazar(rayoQuebrado(sem, 2, j === 0 ? 1 : 0), garganta, fin, ancho0);
    }
    // The flash's bolt inside the mouth, from the throat to the tip of the snout.
    const brillo = this.destello?.brillo ?? 0;
    if (brillo > 0) {
      const punta = new THREE.Vector3(0, -sh.y * 0.4, sh.z * 0.5).applyMatrix4(RH);
      let rayo = this.rayos.get(-1);
      if (!rayo) {
        rayo = rayoQuebrado(this.semilla + 99, 3, 1);
        this.rayos.set(-1, rayo);
      }
      this.trazar(rayo, garganta, punta, aLoMenos(0.0012 + 0.001 * brillo, px, 1.5));
    }
    // The arcs that bounce from fang to fang (from tip to tip).
    for (const arco of arcosEn(ARCOS_COLMILLOS, RAYOS_DRAGON, this.semilla, t, DIENTES)) {
      const pa = this.punta(arco.de);
      const pb = this.punta(arco.a);
      if (!pa || !pb) continue;
      this.trazar(rayoQuebrado(this.semilla + 5000 + arco.n * 8 + arco.salto, 2, 0, 0.3), pa, pb, aLoMenos(0.0014 + 0.0014 * arco.brillo, px, 3)); // E3: thicker, ≥3 px
    }
  }

  private punta(c: Colmillo): THREE.Vector3 | undefined {
    return this.puntas.get(`${c.fila}${c.lado}${c.i}`);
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
