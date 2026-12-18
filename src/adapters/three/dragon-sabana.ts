import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { emocionDeRonda, type AnclasCara } from "@modules/fauna/domain/expresion";
import { ESCALA_DRAGON_SABANA } from "@modules/lengai/data/dragon-sabana";
import { CaraExpresiva } from "./cara-expresiva";

/**
 * THE SAVANNA'S GUARDIAN DRAGON, modelled in Blender after Berón's picture and blueprints (docs/design/referencias/
 * dragon-sabana*.jpg; data: modules/lengai/data/dragon-sabana.ts). The model is built from code by
 * tools/blender/dragon_sabana.py and exported as public/modelos/dragon-sabana.glb (rebuild: see that script's header),
 * at the blueprints' measures (18.5 m long, 24 m of wings):
 * - a massive armoured body of overlapping bark scales and plates (colour and normal textures), dorsal spines and gold
 *   grass along the back, a 10.5 m tail with spines and side fringes;
 * - the head: an open jaw with teeth, ivory tusks, the main horns swept back, four secondary and four lesser horns, a
 *   mane of leaf-shaped bark plates, amber eyes; the shared happy face (cara-expresiva.ts) on its eyes and mouth;
 * - four thick armoured legs with hooked talons, the fore ones forward, the hind ones trailing;
 * - bat wings of golden veined membrane, four clawed fingers and a thumb, glowing when the low sun is behind them.
 * Its skeleton (spine, neck, head and jaw, mane, wings and fingers, legs, tail) is posed here each frame from its flight
 * and dance, the dragon's of the 3 (aerial-sanctuary/domain/dragon.ts `estadoDragon`).
 * Model space: life metres, +Z forward, +Y up, the origin at the wings' roots; the root scales it to the protectors'.
 */
const TAU = Math.PI * 2;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

/** The model's address (public/modelos/), under the site's base. */
export const MODELO_DRAGON_SABANA = `${import.meta.env.BASE_URL}modelos/dragon-sabana.glb`;

/** Its wings' elevation at rest in the model (rad): the pose adds the rest of its round's angle. */
const DIEDRO_MODELO = 0.14;

let carga: Promise<GLTF> | undefined;
/** The model, fetched once. */
function cargar(): Promise<GLTF> {
  return (carga ??= new GLTFLoader().loadAsync(MODELO_DRAGON_SABANA));
}

interface Hueso {
  readonly b: THREE.Object3D;
  /** Its rest rotation, and its parent's (model space) to turn model axes into its own. */
  readonly q0: THREE.Quaternion;
  readonly padreInv: THREE.Quaternion;
}

const _q = new THREE.Quaternion();
const _e = new THREE.Vector3();

export class DragonSabana {
  readonly root = new THREE.Group();
  /** Its body (the life-size model; scaled to the protectors'). */
  private readonly cuerpo = new THREE.Group();
  /** Where its head is: a stand-in until the model has loaded, then its head bone. */
  private cabeza: THREE.Object3D = new THREE.Object3D();
  private readonly huesos = new Map<string, Hueso>();
  private matMembrana?: THREE.MeshStandardMaterial;
  /** The shared expressive face, once the model has loaded. */
  cara?: CaraExpresiva;
  estado: EstadoDragon;
  /** Resolves when the model is on (or failed: then it stays the stand-in). */
  readonly listo: Promise<void>;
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
    this.cabeza.position.set(0, 0.3, 2.2);
    this.cuerpo.add(this.cabeza);
    this.estado = estadoDragon(ronda, 0);
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : cargar().then(
            (g) => this.montar(g.scene),
            (err: unknown) => console.warn("dragon-sabana: no se pudo cargar el modelo", err),
          );
  }

  /** Puts the loaded model on: its materials tuned for the savanna's light, its bones and its face. */
  private montar(modelo: THREE.Object3D): void {
    modelo.updateMatrixWorld(true);
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = false;
        m.receiveShadow = false;
        // Skinned: its bounds are the rest pose's; it is always somewhere big in the sky.
        m.frustumCulled = false;
        for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) {
          if ((mat.name === "corteza" || mat.name === "placa") && mat.map) {
            // A warm glow from its own bark, so its shaded side reads olive and grey as in the picture's evening light.
            mat.emissive = new THREE.Color(0x6a6448);
            mat.emissiveMap = mat.map;
            mat.emissiveIntensity = 0.5;
          }
          if (mat.name === "membrana") {
            mat.side = THREE.DoubleSide;
            mat.emissive = new THREE.Color(0xffd090);
            mat.emissiveIntensity = 0.55;
            this.matMembrana = mat;
          }
        }
      }
      if ((o as THREE.Bone).isBone) {
        const padreInv = o.parent ? o.parent.getWorldQuaternion(new THREE.Quaternion()).invert() : new THREE.Quaternion();
        this.huesos.set(o.name, { b: o, q0: o.quaternion.clone(), padreInv });
      }
    });
    this.cuerpo.remove(this.cabeza);
    this.cabeza = this.huesos.get("cabeza")?.b ?? this.cabeza;
    this.cuerpo.add(modelo);
    const nodos = new Map<string, THREE.Object3D>();
    for (const n of ["ojo-izq", "ojo-der", "mandibula"]) {
      const o = modelo.getObjectByName(n);
      if (o) nodos.set(n, o);
    }
    const anclas: AnclasCara = {
      ojos: [
        { hueso: "ojo-izq", lado: -1, r: [0.1, 0.1, 0.1] },
        { hueso: "ojo-der", lado: 1, r: [0.1, 0.1, 0.1] },
      ],
      boca: {
        hueso: "mandibula",
        lados: ([-1, 1] as const).map((s) => ({ desde: [s * 0.08, 0.03, 0.2] as const, hasta: [s * 0.24, 0.06, -0.04] as const, fuera: [s, 0, 0] as const })),
      },
    };
    if (nodos.size === 3) this.cara = new CaraExpresiva((id) => nodos.get(id), anclas, { largoM: this.ronda.largo, piel: 0x7a6a56, linea: 0x1a0e08, semilla: 5 });
    this.pose(this.ultimo, this.estado);
  }

  /** A bone at its rest pose turned by `giros`: [axis in model space at rest, angle (rad)], outermost first. */
  private girar(nombre: string, ...giros: readonly (readonly [THREE.Vector3, number])[]): void {
    const h = this.huesos.get(nombre);
    if (!h) return;
    h.b.quaternion.copy(h.q0);
    for (const [eje, ang] of giros) {
      if (ang === 0) continue;
      _e.copy(eje).applyQuaternion(h.padreInv);
      h.b.quaternion.premultiply(_q.setFromAxisAngle(_e, ang));
    }
  }

  /** Its skeleton now: wings beating or folding, the legs paddling, the tail, the neck, the trunk and the ears. */
  private pose(t: number, e: EstadoDragon): void {
    if (this.huesos.size === 0) return;
    const juego = e.fase === "ronda" ? 1 : 0.2;
    const pl = e.pliegue;
    const bate = e.alas - this.ronda.diedro;
    for (const [suf, s] of [["_der", 1], ["_izq", -1]] as const) {
      // Up and down about its length (+Z); folding: swept back to the flanks (about +Y) and down.
      this.girar(`ala_brazo${suf}`, [Z, s * ((e.alas - DIEDRO_MODELO) * (1 - pl) - 0.45 * pl)], [Y, s * 0.9 * pl]);
      this.girar(`ala_antebrazo${suf}`, [Z, s * 0.35 * bate * (1 - pl)], [Y, -s * 1.5 * pl]);
      this.girar(`ala_mano${suf}`, [Z, s * 0.25 * bate * (1 - pl)], [Y, s * 1.9 * pl]);
      for (let i = 1; i <= 4; i++) this.girar(`dedo${i}a${suf}`, [Z, s * (0.15 * bate - 0.03) * (1 - pl)], [Y, s * 0.12 * i * pl]);
      // The ears fan (an elephant's; at play, faster and wider).
      this.girar(`oreja${suf}`, [Y, s * 0.28 * Math.sin(TAU * (0.2 + 0.25 * juego) * t + (s > 0 ? 0 : 0.4)) * (0.4 + 0.6 * juego)]);
      // The legs paddle a little: the fore ones forward, the hind ones trailing.
      const r = Math.sin(TAU * 0.08 * t + (s > 0 ? 0 : 0.7));
      this.girar(`muslo_del${suf}`, [X, 0.12 * r]);
      this.girar(`canilla_del${suf}`, [X, -0.1 * r]);
      this.girar(`pie_del${suf}`, [X, 0.15 * Math.sin(TAU * 0.1 * t + s)]);
      const r2 = Math.sin(TAU * 0.08 * t + 1.5 + (s > 0 ? 0 : 0.7));
      this.girar(`muslo_tras${suf}`, [X, 0.08 * r2]);
    }
    // The neck and head look about; the tail waves, more at play.
    const mira = 0.12 * Math.sin(TAU * 0.05 * t) * (0.6 + juego);
    this.girar("cuello", [Y, mira * 0.35], [X, 0.04 * Math.sin(TAU * 0.07 * t)]);
    this.girar("cuello2", [Y, mira * 0.35], [X, 0.03 * Math.sin(TAU * 0.07 * t + 0.3)]);
    this.girar("cabeza", [Y, mira * 0.3], [X, 0.05 * Math.sin(TAU * 0.07 * t + 0.6) * juego]);
    // The jaw: a little open as it flies, wider (a happy call) when it plays.
    this.girar("quijada", [X, 0.04 + 0.12 * juego * Math.max(0, Math.sin(TAU * 0.09 * t))]);
    this.girar("pecho", [X, 0.02 * Math.sin(TAU * 0.12 * t)]);
    // The tail (DR-011: 10.5 m; DR-014: 20 bones) waves, the wave running to its tip; the per-bone swing scales
    // with the bone count so the whole tail bends as much whatever the rig.
    let n = 0;
    while (this.huesos.has(`cola${n + 1}`)) n++;
    const k = 12 / Math.max(1, n);
    for (let i = 1; i <= n; i++) {
      this.girar(`cola${i}`, [Y, 0.05 * k * Math.sin(TAU * 0.12 * t - i * 0.45 * k) * (0.6 + juego)], [X, 0.025 * k * Math.sin(TAU * 0.09 * t - i * 0.4 * k)]);
    }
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
    this.cara?.update(clock, emocionDeRonda(e.fase), Math.max(0, clock - this.ultimo));
    this.ultimo = clock;
    if (sol && ojo) {
      const mira = _e.set(e.en.x, e.en.y, e.en.z).sub(ojo).normalize();
      this.contraluz = Math.max(0, mira.dot(sol)) ** 2 * Math.max(0, Math.min(1, (0.5 - sol.y) * 2.5));
      if (this.matMembrana) this.matMembrana.emissiveIntensity = 0.5 + 0.9 * this.contraluz;
    }
  }

  /** Where its head is now (world), to look at it. */
  cabezaEn(out = new THREE.Vector3()): THREE.Vector3 {
    return this.cabeza.getWorldPosition(out);
  }
}
