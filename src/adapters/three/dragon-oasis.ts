import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { ESCALA_DRAGON_OASIS, RONDA_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { despierto, enSuCamino } from "@modules/oasis/domain/dragon";
import { descargar, montarGlb } from "./descarga";

/**
 * THE OASIS'S GUARDIAN DRAGON, DRAWN: Berón's plate (docs/design/oasis.md), modelled by tools/blender/dragon_oasis.py
 * (public/modelos/dragon-oasis.glb: metres of the plate, +Z forward, +Y up, standing, its tail straight back). Its whole
 * spine lies along its way (modules/oasis/domain/dragon.ts), still: it does not swim in the air (Berón 2026-12-30), only a
 * breath runs down it; its legs are gathered, its little wings half open, and its gills and tendrils wave as the olm's do.
 */
const TAU = Math.PI * 2;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

export const MODELO_DRAGON_OASIS = `${import.meta.env.BASE_URL}modelos/dragon-oasis.glb`;

/** Its spine's joints, from its middle to its head and to its tail's tip, with where each is along it (m of the model). */
const DELANTE = [["vientre", 0.42], ["pecho", 0.86], ["cuello", 1.32], ["cuello2", 1.56], ["cuello3", 1.72], ["cabeza", 1.86]] as const;
const COLAS = 22;
const COLA = Array.from({ length: COLAS }, (_, i) => [`cola${i + 1}`, -0.28 - (3.77 * i) / (COLAS - 1)] as const);
/** Its neck stands up in the model: flying, it stretches ahead (rad each joint gives, about X). */
const ESTIRA: Readonly<Record<string, number>> = { cuello: 0.3, cuello2: 0.22, cuello3: 0.05, cabeza: -0.42 };
/** The breath that runs down it (an eel's stroke would be 0.1): how far each joint swings (rad) at the tail's tip, and how long it is (m of the model). */
const ONDA = { rad: 0.014, largo: 3.4 } as const;

let carga: Promise<GLTF> | undefined;
function cargar(): Promise<GLTF> {
  if (!carga) {
    carga = descargar(MODELO_DRAGON_OASIS, montarGlb);
    // One that failed is asked for again the next time.
    carga.catch(() => (carga = undefined));
  }
  return carga;
}

interface Hueso {
  readonly b: THREE.Object3D;
  /** Its rest turn, and its parent's in the model (to turn the model's axes into its own). */
  readonly q0: THREE.Quaternion;
  readonly padreInv: THREE.Quaternion;
}
const _q = new THREE.Quaternion();
const _e = new THREE.Vector3();

/** Its own colours given back a little, the cavern's light bounced on it: its shaded side is seen, and not grey. */
function propia(m: THREE.MeshStandardMaterial): void {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.38;");
  };
  m.customProgramCacheKey = () => "dragon-oasis";
}

export class DragonOasis {
  readonly root = new THREE.Group();
  private readonly huesos = new Map<string, Hueso>();
  /** Resolves when the model is on, or failed (then there is nothing to see). */
  readonly listo: Promise<void>;
  private ultimo = 0;

  constructor() {
    this.root.name = "dragon-oasis";
    this.root.rotation.order = "YXZ";
    this.root.scale.setScalar(ESCALA_DRAGON_OASIS);
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : cargar().then(
            // (Bones of its own: the catalogue and its scene may both show it.)
            (g) => this.montar(clone(g.scene)),
            (err: unknown) => console.warn("dragon-oasis: no se pudo cargar el modelo", err),
          );
  }
  get montado(): boolean {
    return this.huesos.size > 0;
  }

  private montar(modelo: THREE.Object3D): void {
    // The joint its tail and its trunk both start from is its middle: the root stands there.
    modelo.position.y = -0.71;
    modelo.updateMatrixWorld(true);
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        // (Skinned: its bounds are the rest pose's.)
        m.frustumCulled = false;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.name === "membrana") mat.side = THREE.DoubleSide;
        if (mat.name === "ojo") {
          mat.emissive = new THREE.Color(0xffa030);
          mat.emissiveIntensity = 0.9;
        } else propia(mat);
      }
      if ((o as THREE.Bone).isBone) this.huesos.set(o.name, { b: o, q0: o.quaternion.clone(), padreInv: o.parent ? o.parent.getWorldQuaternion(new THREE.Quaternion()).invert() : new THREE.Quaternion() });
    });
    this.root.add(modelo);
    this.update(this.ultimo);
  }

  /** A bone at its rest pose turned by `giros`: [axis in model space at rest, angle (rad)], outermost first. */
  private girar(nombre: string, ...giros: readonly (readonly [THREE.Vector3, number])[]): void {
    const h = this.huesos.get(nombre);
    if (!h) return;
    h.b.quaternion.copy(h.q0);
    for (const [eje, ang] of giros) h.b.quaternion.premultiply(_q.setFromAxisAngle(_e.copy(eje).applyQuaternion(h.padreInv), ang));
  }

  /** Where it is and how its body lies at the scene's clock `t` (s). */
  update(t: number): void {
    this.ultimo = t;
    const K = ESCALA_DRAGON_OASIS;
    const vivo = despierto(t);
    const { en, rumbo } = enSuCamino(t, 0);
    const yaw = (r: { x: number; z: number }) => Math.atan2(r.x, r.z);
    const alza = (r: { y: number }) => Math.asin(Math.max(-1, Math.min(1, r.y)));
    this.root.position.set(en.x, en.y, en.z);
    // Banked a little into its turn, rocking.
    this.root.rotation.set(-alza(rumbo), yaw(rumbo), 0.1 + 0.05 * Math.sin(t * 0.21));
    if (!this.montado) return;
    const w = (TAU * t) / RONDA_DRAGON_OASIS.ondaS;
    const onda = (s: number, amp: number) => amp * (0.35 + 0.65 * vivo) * Math.sin((TAU * s) / ONDA.largo + w);
    // From its middle out: each joint turns what its way turns between the one before and it.
    const tira = (juntas: readonly (readonly [string, number])[], haciaAtras: boolean): void => {
      let [y0, x0] = [yaw(rumbo), alza(rumbo)];
      juntas.forEach(([n, s], i) => {
        const sig = juntas[i + 1]?.[1] ?? s + (haciaAtras ? -0.4 : 0.6);
        const r = enSuCamino(t, ((s + sig) / 2) * K).rumbo;
        const [y1, x1] = [yaw(r), alza(r)];
        const dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
        const amp = haciaAtras ? ONDA.rad * (0.35 + (0.65 * i) / juntas.length) : 0.008;
        this.girar(n, [X, -(x1 - x0) + (ESTIRA[n] ?? 0)], [Y, dy + onda(s, amp)]);
        [y0, x0] = [y1, x1];
      });
    };
    tira(DELANTE, false);
    tira(COLA, true);
    // (Asleep, its jaw closed; on its round it now and then calls.)
    this.girar("quijada", [X, vivo * 0.22 * Math.max(0, Math.sin(t * 0.37) - 0.55)]);
    for (const [l, s] of [["_der", 1], ["_izq", -1]] as const) {
      const f = s > 0 ? 0 : 0.8;
      this.girar(`ala_brazo${l}`, [Z, s * (0.12 + 0.04 * vivo * Math.sin(w * 0.5 + f))], [Y, s * 0.3]);
      this.girar(`ala_mano${l}`, [Z, s * 0.05 * vivo * Math.sin(w * 0.5 + f - 0.9)]);
      // Its legs gathered back along its flanks, giving a little with each wave.
      const p = 0.02 * Math.sin(w * 0.5 + f);
      for (const [q, m, c, e] of [["del", 1.05, 0.55, 0.9], ["tras", 1.15, 0.35, 1.0]] as const) {
        this.girar(`muslo_${q}${l}`, [X, m + p], [Z, -s * 0.2]);
        this.girar(`canilla_${q}${l}`, [X, c - p]);
        this.girar(`pie_${q}${l}`, [X, e + p]);
      }
      // Its gills and tendrils, swept back and waving.
      for (const [i, h] of ["a", "b", "c", "d"].entries()) this.girar(`hebra_${h}${l}`, [X, -0.22 + 0.13 * Math.sin(w * 1.3 - i * 0.8 + f)], [Y, s * 0.1 * Math.sin(w * 0.9 - i * 0.7)]);
    }
  }

  cabezaEn(out = new THREE.Vector3()): THREE.Vector3 {
    return (this.huesos.get("cabeza")?.b ?? this.root).getWorldPosition(out);
  }
}
