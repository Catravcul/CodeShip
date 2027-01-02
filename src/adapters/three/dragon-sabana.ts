import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { emocionDeRonda, type AnclasCara } from "@modules/fauna/domain/expresion";
import { ESCALA_DRAGON_SABANA } from "@modules/lengai/data/dragon-sabana";
import { CaraExpresiva } from "./cara-expresiva";
import { descargar, montarGlb } from "./descarga";

/**
 * THE SAVANNA'S GUARDIAN DRAGON, modelled in Blender after Berón's picture and blueprints (docs/design/referencias/
 * dragon-sabana*.jpg; data: modules/lengai/data/dragon-sabana.ts). The model is built from code by
 * tools/blender/dragon_sabana.py and exported as public/modelos/dragon-sabana.glb (rebuild: see that script's header),
 * at the blueprints' measures (18.5 m long, 24 m of wings):
 * - a massive armoured body (DR-03, DR-07, DR-08): a deep keeled chest under chevron plates, rows of cracked stone plates
 *   with worn ochre rims, dorsal thorns to 0.8 m, shoulder horns; a tail (DR-06) with thorns above, below and at its sides;
 * - the head: an open jaw with teeth, ivory tusks, the main horns swept back, four secondary and four lesser horns, a
 *   mane of leaf-shaped bark plates, amber eyes; the shared happy face (cara-expresiva.ts) on its eyes and mouth;
 * - four armoured legs (DR-05), four knuckled toes and a dew claw on each foot, out of broad flanks, gathered as it flies;
 * - bat wings (DR-04) of amber veined leather with a worn edge: four fingers from the wrist, two struts from the elbow and
 *   a thumb, glowing when the low sun is behind them.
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

/** The finger bones of each wing in the model: four from the wrist and two struts from the elbow (DR-04). */
const DEDOS_MUNECA = [1, 2, 3, 4] as const;
const DEDOS_CODO = [5, 6] as const;

/**
 * Its legs gathered in flight (DR-13; Berón 2026-12-18: «se deberían recoger hacia el centro del cuerpo y así cubriría zonas
 * vitales además de ganar aerodinámica»): folded under the chest and the belly, the feet together along its keel. Each
 * joint's turns from its hanging rest (rad): about the model's X, then inwards (the thighs about Z, the shins about Y).
 * The same as in tools/blender/dragon_sabana.py `RECOGIDA`, its «vuelo» check view.
 */
const RECOGIDA = {
  musloDel: [-0.03, -0.72],
  canillaDel: [0.62, -0.06],
  pieDel: 2.05,
  musloTras: [-0.42, -0.95],
  canillaTras: [0.87, -0.02],
  pieTras: 2.3,
} as const;

/**
 * Its wings folded for the roll (`pliegue` 1), like a bat's: the elbow back, the wrist forward by the shoulder and the
 * fingers gathered into a fan along the flank, so neither crosses its back. Each bone's turns from the spread rest (rad):
 * about the model's Z, then Y; the struts from the elbow, about X, then Y.
 */
const PLEGADA = {
  brazo: [-0.43, 1.01],
  antebrazo: [-0.62, -2.14],
  mano: [-0.21, 2.63],
  dedos: { 1: [-0.01, 0.01], 2: [0.03, -0.41], 3: [0.16, -0.85], 4: [0.54, -1.1], 5: [0.35, -0.66], 6: [0.42, -1.06] },
  puntas: { 1: [0.25, -0.45], 2: [0.31, -0.29], 3: [0.31, -0.1], 4: [-0.25, -0.22], 5: [0.24, -0.18], 6: [0.28, -0.01] },
} as const;

/** Its wings' elevation at rest in the model (rad): the pose adds the rest of its round's angle. */
const DIEDRO_MODELO = 0.14;

let carga: Promise<GLTF> | undefined;
/** The model, fetched once. */
function cargar(): Promise<GLTF> {
  if (!carga) {
    carga = descargar(MODELO_DRAGON_SABANA, montarGlb);
    // One that failed is asked for again the next time.
    carga.catch(() => (carga = undefined));
  }
  return carga;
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
  /** Whether its model is on. */
  get montado(): boolean {
    return this.huesos.size > 0;
  }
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
            // A copy with bones of its own: in a war of two savannas there are two of them.
            (g) => this.montar(clone(g.scene)),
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
            // A warm glow from its own bark, so its shaded side reads as grey and olive stone (DR-08).
            mat.emissive = new THREE.Color(0x6a6448);
            mat.emissiveMap = mat.map;
            mat.emissiveIntensity = 0.45;
          }
          // Its irises bright under the brow's shade (they multiply their painted colours; the slit stays dark).
          if (mat.name === "ojo") mat.color.setScalar(2.2);
          if (mat.name === "membrana") {
            mat.side = THREE.DoubleSide;
            mat.emissive = new THREE.Color(0xffd090);
            mat.emissiveIntensity = 0.4;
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
    for (const n of ["ojo-izq", "ojo-der"]) {
      const o = modelo.getObjectByName(n);
      if (o) nodos.set(n, o);
    }
    // No drawn mouth: its jaws stand wide open (DR-002) and the jaw bone itself plays.
    const anclas: AnclasCara = {
      ojos: [
        { hueso: "ojo-izq", lado: -1, r: [0.065, 0.08, 0.1] },
        { hueso: "ojo-der", lado: 1, r: [0.065, 0.08, 0.1] },
      ],
    };
    if (nodos.size === 2) this.cara = new CaraExpresiva((id) => nodos.get(id), anclas, { largoM: this.ronda.largo, piel: 0x7a6a56, linea: 0x1a0e08, sinArco: true, semilla: 5 });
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
    // Heavy flight (DR-09, DR-13): each joint follows the one before it, a part of a beat late, so the wing bends as it
    // pushes the air; on the way up the wrist gives and the wing half folds, then it opens for the next push.
    const T = 1 / this.ronda.aleteoHz;
    const { diedro, aleteoAmp, alabeoMax } = this.ronda;
    const batida = (atraso: number): number => (e.fase === "ronda" ? estadoDragon(this.ronda, t - atraso * T).alas - diedro : 0);
    const bate = e.alas - diedro;
    const [bAnte, bMano, bDedos] = [batida(0.07), batida(0.13), batida(0.19)];
    const sube = aleteoAmp > 0 ? Math.max(0, Math.min(1, (batida(-0.05) - batida(0.05)) / (0.62 * aleteoAmp))) ** 2 : 0;
    // The body answers the push: up as the wings come down.
    this.cuerpo.position.y = aleteoAmp > 0 ? -0.35 * ESCALA_DRAGON_SABANA * (batida(0.1) / aleteoAmp) : 0;
    for (const [suf, s] of [["_der", 1], ["_izq", -1]] as const) {
      // Up and down about its length (+Z); folding: swept back to the flanks (about +Y) and down.
      this.girar(`ala_brazo${suf}`, [Z, s * ((e.alas - DIEDRO_MODELO) * (1 - pl) + PLEGADA.brazo[0] * pl)], [Y, s * (PLEGADA.brazo[1] * pl + 0.1 * sube * (1 - pl))]);
      this.girar(`ala_antebrazo${suf}`, [Z, s * ((bAnte - bate + 0.3 * bAnte - 0.12 * sube) * (1 - pl) + PLEGADA.antebrazo[0] * pl)], [Y, s * (PLEGADA.antebrazo[1] * pl - 0.22 * sube * (1 - pl))]);
      this.girar(`ala_mano${suf}`, [Z, s * ((bMano - bAnte + 0.2 * bMano - 0.18 * sube) * (1 - pl) + PLEGADA.mano[0] * pl)], [Y, s * (PLEGADA.mano[1] * pl + 0.34 * sube * (1 - pl))]);
      for (const i of DEDOS_MUNECA) this.girar(`dedo${i}a${suf}`, [Z, s * ((bDedos - bMano + 0.1 * bDedos - 0.03) * (1 - pl) + PLEGADA.dedos[i][0] * pl)], [Y, s * PLEGADA.dedos[i][1] * pl]);
      // (The struts hang from the upper arm: they yield to the air.)
      for (const i of DEDOS_CODO) this.girar(`dedo${i}a${suf}`, [X, 0.3 * (bAnte - bate) * (1 - pl) + PLEGADA.dedos[i][0] * pl], [Y, s * PLEGADA.dedos[i][1] * pl]);
      // Their outer halves straighten as the fan closes.
      for (const i of DEDOS_MUNECA) this.girar(`dedo${i}b${suf}`, [Z, s * PLEGADA.puntas[i][0] * pl], [Y, s * PLEGADA.puntas[i][1] * pl]);
      for (const i of DEDOS_CODO) this.girar(`dedo${i}b${suf}`, [X, PLEGADA.puntas[i][0] * pl], [Y, s * PLEGADA.puntas[i][1] * pl]);
      // The ears fan (an elephant's; at play, faster and wider).
      this.girar(`oreja${suf}`, [Y, s * 0.28 * Math.sin(TAU * (0.2 + 0.25 * juego) * t + (s > 0 ? 0 : 0.4)) * (0.4 + 0.6 * juego)]);
      // The legs, gathered as it flies, give a little with each beat.
      const col = 0.06 * bDedos;
      const r = Math.sin(TAU * 0.08 * t + (s > 0 ? 0 : 0.7));
      this.girar(`muslo_del${suf}`, [X, RECOGIDA.musloDel[0] + 0.03 * r + col], [Z, s * RECOGIDA.musloDel[1]]);
      this.girar(`canilla_del${suf}`, [X, RECOGIDA.canillaDel[0] - 0.04 * r + col], [Y, s * RECOGIDA.canillaDel[1]]);
      this.girar(`pie_del${suf}`, [X, RECOGIDA.pieDel + 0.1 * Math.sin(TAU * 0.1 * t + s)]);
      const r2 = Math.sin(TAU * 0.08 * t + 1.5 + (s > 0 ? 0 : 0.7));
      this.girar(`muslo_tras${suf}`, [X, RECOGIDA.musloTras[0] + 0.03 * r2 + col], [Z, s * RECOGIDA.musloTras[1]]);
      this.girar(`canilla_tras${suf}`, [X, RECOGIDA.canillaTras[0] + col], [Y, s * RECOGIDA.canillaTras[1]]);
      this.girar(`pie_tras${suf}`, [X, RECOGIDA.pieTras + 0.08 * Math.sin(TAU * 0.1 * t + s + 1)]);
    }
    // The neck and head look about; the tail waves, more at play.
    const mira = 0.12 * Math.sin(TAU * 0.05 * t) * (0.6 + juego);
    this.girar("cuello", [Y, mira * 0.35], [X, 0.04 * Math.sin(TAU * 0.07 * t) - 0.03 * bMano]);
    this.girar("cuello2", [Y, mira * 0.35], [X, 0.03 * Math.sin(TAU * 0.07 * t + 0.3) - 0.02 * bMano]);
    this.girar("cabeza", [Y, mira * 0.3], [X, 0.05 * Math.sin(TAU * 0.07 * t + 0.6) * juego]);
    // The jaw: a little open as it flies, wider (a happy call) when it plays.
    this.girar("quijada", [X, 0.04 + 0.12 * juego * Math.max(0, Math.sin(TAU * 0.09 * t))]);
    // The chest heaves with each beat, and the neck gives it back, so the head stays still on its prey.
    this.girar("pecho", [X, 0.05 * bMano + 0.01 * Math.sin(TAU * 0.12 * t)]);
    // The tail (DR-011: 10.5 m; DR-014: 20 bones) waves, the wave running to its tip; the per-bone swing scales
    // with the bone count so the whole tail bends as much whatever the rig.
    let n = 0;
    while (this.huesos.has(`cola${n + 1}`)) n++;
    const k = 12 / Math.max(1, n);
    // It steers with it: the tail swings to the inside of its turn (never with a whole roll), and lifts late after each beat.
    const timon = 0.03 * k * Math.max(-alabeoMax, Math.min(alabeoMax, e.alabeo));
    const golpe = 0.045 * k * batida(0.3);
    for (let i = 1; i <= n; i++) {
      this.girar(`cola${i}`, [Y, 0.05 * k * Math.sin(TAU * 0.12 * t - i * 0.45 * k) * (0.6 + juego) + timon], [X, 0.025 * k * Math.sin(TAU * 0.09 * t - i * 0.4 * k) + golpe]);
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
      if (this.matMembrana) this.matMembrana.emissiveIntensity = 0.38 + 0.9 * this.contraluz;
    }
  }

  /** Where its head is now (world), to look at it. */
  cabezaEn(out = new THREE.Vector3()): THREE.Vector3 {
    return this.cabeza.getWorldPosition(out);
  }
}
