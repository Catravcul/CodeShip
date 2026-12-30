import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Quat } from "@core/math/quat";
import { Vec3 } from "@core/math/vec3";
import type { AsanaData, ReachEnd } from "@modules/body/domain/asana";
import { AsanaPlayer } from "@modules/body/domain/asana-player";
import { MotionPlayer, type ExerciseMotionData } from "@modules/body/domain/exercise-motion";
import { contactHeights } from "@modules/body/domain/body-solver";
import { posturaVuelo, type Rumbo } from "@modules/magia/domain/impulso";
import type { Outfit } from "@modules/sanctuary-one/domain/ropa";
import { DOMENICA_LOOK, lookOf, type Look } from "@modules/sanctuary-one/data/looks";
import { CUBE_FIGURE, JOINTS, type BodyPose, type JointId, type JointSpec } from "@modules/body/domain/skeleton";
import { headGear } from "./figure-gear";
import { articulacionesDe, modeloDePersona, modeloSobre, ponerHombros, urlModeloPersona, type PersonaModelada } from "../persona-modelo";
import { uniformeSobre, urlUniformePara, vestirModelo } from "../uniforme-modelo";
import type { CuerpoPropio } from "../cuerpo-propio";
import {
  beardGeo, bootGeo, chestGeo, ellipsoid, faceGeo, forearmGeo, hairGeo, handGeo, headGeo, lathe, lumbarGeo, moustacheGeo, neckGeo, overGeo, shoulderOverGeo, pelvisGeo, puffForeGeo, shinGeo, shoeGeo, skirtGeo, thighGeo, upperArmGeo,
  type BodyShape,
} from "./figure-parts";

/** What dress() needs of a person's look (sanctuary-one/data/looks.ts `Look`, without height and source). */
export type FigureLook = Omit<Look, "height" | "source">;

/** Paints a mesh's own material. */
const paintMesh = (m: THREE.Mesh, c: number) => (m.material as THREE.MeshStandardMaterial).color.setHex(c);

const mix = (a: number, b: number, k: number): number => {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};

/** Joint angles (radians) of the cube figure. Figure faces +Z; limbs hang along −Y from their pivot. */
export interface PoseAngles {
  rootY: number; // pelvis height
  rootX: number; // whole-body pitch (π/2 = lying face down)
  torso: number; // + bends forward, − arches back
  headX: number;
  headY: number;
  headZ: number;
  shoulderX: [number, number]; // − raises the arm forward/up
  shoulderZ: [number, number]; // opens (+ for left, − for right)
  elbow: [number, number]; // − bends the forearm forward
  hip: [number, number]; // − leg forward, + leg back
  knee: [number, number]; // + bends the knee
  /** Optional: the leg opened out (+ left, − right; the fight's stances, modules/combate). */
  hipZ?: [number, number];
  /** Optional: the whole body tipped to a side (+ to her right: flying). */
  rootZ?: number;
}

const STAND: PoseAngles = { rootY: 0.95, rootX: 0, torso: 0, headX: 0, headY: 0, headZ: 0, shoulderX: [0, 0], shoulderZ: [0.08, -0.08], elbow: [0, 0], hip: [0, 0], knee: [0, 0] };
/** A pose: standing, with some joints changed. */
export const P = (o: Partial<PoseAngles>): PoseAngles => ({ ...STAND, ...o });

/** A jump at full effort: crouch with the arms swung back, explode with them thrown up, tuck, reach down, absorb. */
const JUMP_POSES = {
  agacharse: P({ rootY: 0.66, torso: 0.6, headX: -0.3, hip: [-1.05, -1.05], knee: [1.6, 1.6], shoulderX: [1.0, 1.0], elbow: [-0.2, -0.2] }),
  impulso: P({ rootY: 0.97, torso: -0.1, headX: -0.35, hip: [0.15, 0.15], knee: [0.05, 0.05], shoulderX: [-2.9, -2.9], shoulderZ: [0.15, -0.15], elbow: [-0.1, -0.1] }),
  recoger: P({ rootY: 0.95, torso: 0.15, headX: -0.2, hip: [-1.3, -1.3], knee: [1.9, 1.9], shoulderX: [-1.8, -1.8], shoulderZ: [0.3, -0.3], elbow: [-0.5, -0.5] }),
  bajar: P({ rootY: 0.95, torso: 0.1, headX: 0.1, hip: [-0.5, -0.5], knee: [0.5, 0.5], shoulderX: [-1.3, -1.3], shoulderZ: [0.45, -0.45], elbow: [-0.3, -0.3] }),
  amortiguar: P({ rootY: 0.72, torso: 0.5, headX: -0.1, hip: [-0.95, -0.95], knee: [1.4, 1.4], shoulderX: [-1.2, -1.2], shoulderZ: [0.3, -0.3], elbow: [-0.4, -0.4] }),
} as const;

/** Shapes of the yoga data `pose` keys (approximate, like Cold Sanctuary's cube rig). */
export const POSES: Record<string, PoseAngles> = {
  stand: STAND,
  // A final boss in peace: planted, the open hands a little away from the body (her sheet; his, closer).
  serena: P({ rootY: 0.935, shoulderX: [0.04, 0.04], shoulderZ: [0.34, -0.34], elbow: [-0.24, -0.24], hipZ: [0.17, -0.17] }),
  firme: P({ rootY: 0.943, shoulderX: [0.04, 0.04], shoulderZ: [0.2, -0.2], elbow: [-0.2, -0.2], hipZ: [0.11, -0.11] }),
  // A final boss in the freed form: wide on the feet, the clawed hands away from the body (his sheets).
  imponente: P({ rootY: 0.93, torso: 0.05, headX: -0.03, shoulderX: [0.1, 0.1], shoulderZ: [0.43, -0.43], elbow: [-0.4, -0.4], hipZ: [0.19, -0.19] }),
  // The same, stooping forward with the head low (the man's sheet).
  acechante: P({ rootY: 0.938, torso: 0.3, headX: -0.2, shoulderX: [-0.2, -0.2], shoulderZ: [0.4, -0.4], elbow: [-0.28, -0.28], hip: [-0.06, -0.06], hipZ: [0.17, -0.17], knee: [0.06, 0.06] }),
  prayer: P({ shoulderX: [-0.35, -0.35], shoulderZ: [-0.35, 0.35], elbow: [-2.0, -2.0] }),
  "arms-up": P({ torso: -0.15, headX: -0.25, shoulderX: [-3.0, -3.0], shoulderZ: [0, 0] }),
  fold: P({ rootY: 0.92, torso: 2.3, headX: 0.3, shoulderX: [-2.1, -2.1] }),
  lunge: P({ rootY: 0.52, torso: -0.15, headX: -0.3, hip: [-1.45, 0.75], knee: [1.5, 1.35], shoulderX: [-0.2, -0.2] }),
  plank: P({ rootY: 0.36, rootX: 1.35, shoulderX: [-1.35, -1.35], headX: 0.1 }),
  "eight-limbs": P({ rootY: 0.28, rootX: 1.2, torso: 0.35, shoulderX: [-0.4, -0.4], elbow: [-1.9, -1.9], hip: [0.2, 0.2], knee: [0.4, 0.4] }),
  cobra: P({ rootY: 0.12, rootX: Math.PI / 2, torso: -1.0, headX: -0.4, shoulderX: [-0.9, -0.9], elbow: [-0.3, -0.3] }),
  "down-dog": P({ rootY: 0.98, torso: 2.25, headX: 0.2, shoulderX: [-3.0, -3.0], shoulderZ: [0, 0], hip: [0.65, 0.65] }),
  "neck-down": P({ headX: 0.65 }),
  "neck-up": P({ headX: -0.6 }),
  "neck-turn": P({ headY: 0.9 }),
  "neck-tilt": P({ headZ: 0.55 }),
  "neck-circle": P({ headX: 0.3, headZ: -0.45 }),
  // Padmasana (lotus), approximated with the rig's hinges: thighs forward, shins folded back under them, hands on the knees.
  // Doménica sits like this on a mat to open the general settings (docs/design/habitaculo.md §Ajustes).
  lotus: P({ rootY: 0.17, headX: 0.05, hip: [-1.5, -1.5], knee: [2.7, 2.7], shoulderX: [-0.55, -0.55], shoulderZ: [0.3, -0.3], elbow: [-0.7, -0.7] }),
  // Neutral body posture in microgravity (NASA-STD-3000): arms float forward, hips and knees bend.
  float: P({ torso: 0.15, headX: 0.15, shoulderX: [-0.9, -0.9], shoulderZ: [0.35, -0.35], elbow: [-0.7, -0.7], hip: [-0.7, -0.7], knee: [1.0, 1.0] }),
  shoulders: P({ shoulderZ: [0.25, -0.25], shoulderX: [0.25, 0.25] }),
  // Moving about in zero g (docs/design/ingravidez.md). Holding a rail: one arm up to it, legs loose.
  hold: P({ torso: 0.1, headX: -0.2, shoulderX: [-2.2, -0.9], shoulderZ: [0.05, -0.35], elbow: [-0.25, -0.7], hip: [-0.4, -0.25], knee: [0.6, 0.4] }),
  // Pushing off: arms swept back toward the rail behind her, body straightening.
  push: P({ torso: -0.05, headX: -0.5, shoulderX: [0.5, 0.5], shoulderZ: [0.15, -0.15], elbow: [-0.2, -0.2], hip: [0.05, 0.05], knee: [0.1, 0.1] }),
  // Gliding head first («Superman»): body extended, arms forward, head up to see where she goes.
  glide: P({ torso: -0.05, headX: -0.6, shoulderX: [-2.95, -2.95], shoulderZ: [0.12, -0.12], elbow: [-0.1, -0.1], hip: [0.05, 0.05], knee: [0.15, 0.15] }),
  // Reaching for a rail as it comes: arms out ahead, knees tucking to soak up the stop.
  reach: P({ torso: 0.15, headX: -0.4, shoulderX: [-2.5, -2.3], shoulderZ: [0.2, -0.2], elbow: [-0.35, -0.35], hip: [-0.6, -0.6], knee: [0.9, 0.9] }),
  // Braced on a bare wall with both hands.
  brace: P({ torso: 0.2, headX: -0.1, shoulderX: [-1.6, -1.6], shoulderZ: [0.25, -0.25], elbow: [-0.9, -0.9], hip: [-0.5, -0.5], knee: [0.8, 0.8] }),
  // Sanctuary 3's training posts (adapters/three/s3-stage.ts). Seated on a chair or a couch's edge: pelvis 0,5 m over the feet.
  sit: P({ rootY: 0.5, hip: [-1.55, -1.55], knee: [1.55, 1.55], shoulderX: [-0.35, -0.35], elbow: [-0.9, -0.9] }),
  // Seated, one arm out to the front (a folder handed over, the arm for the cuff).
  "sit-reach": P({ rootY: 0.5, hip: [-1.55, -1.55], knee: [1.55, 1.55], shoulderX: [-1.35, -0.35], shoulderZ: [0.15, -0.08], elbow: [-0.15, -0.9] }),
  // Seated and light-headed (hypoxia): head tilted, shoulders dropped.
  "sit-dizzy": P({ rootY: 0.5, torso: 0.25, headX: 0.25, headZ: 0.35, hip: [-1.55, -1.55], knee: [1.55, 1.55], shoulderX: [-0.2, -0.5], elbow: [-0.3, -1.2] }),
  // On her back (the ECG): the whole body pitched back, arms by her sides.
  supine: P({ rootY: 0.12, rootX: -Math.PI / 2, shoulderZ: [0.12, -0.12] }),
  // Swimming freestyle, face down.
  swim: P({ rootY: 0.1, rootX: Math.PI / 2, headX: -0.3, shoulderX: [-2.9, 0.4], elbow: [-0.1, -0.3], hip: [0.1, -0.1], knee: [0.15, 0.15] }),
  // Treading water: upright, arms sculling out to the sides, legs bent.
  tread: P({ torso: 0.05, shoulderX: [-0.5, -0.5], shoulderZ: [0.9, -0.9], elbow: [-0.4, -0.4], hip: [-0.5, 0.2], knee: [0.9, 0.5] }),
  // One arm out to the front, standing (pressing the suit's check, handing over).
  "reach-one": P({ shoulderX: [-1.35, 0], shoulderZ: [0.1, -0.08], elbow: [-0.2, 0] }),
  // Reclined in a seat, legs raised (the centrifuge's gondola, a capsule's couch): Gx goes chest to back.
  "sit-recline": P({ rootY: 0.5, rootX: -0.75, headX: 0.3, hip: [-1.3, -1.3], knee: [1.1, 1.1], shoulderX: [-0.6, -0.6], elbow: [-0.9, -0.9] }),
  // Seated with both hands on the controls in front (a simulator, the robotics desk).
  "sit-hands": P({ rootY: 0.5, hip: [-1.55, -1.55], knee: [1.55, 1.55], shoulderX: [-1.05, -1.05], shoulderZ: [0.12, -0.12], elbow: [-0.75, -0.75] }),
  // Standing with both hands on a desk's controls.
  "stand-hands": P({ torso: 0.1, headX: 0.15, shoulderX: [-0.95, -0.95], shoulderZ: [0.12, -0.12], elbow: [-0.85, -0.85] }),
  // Kneeling upright on the ice, hands to the front (the meteorite, the stove, the radio).
  kneel: P({ rootY: 0.5, torso: 0.3, headX: 0.25, hip: [0, 0], knee: [1.57, 1.57], shoulderX: [-1.0, -1.0], shoulderZ: [0.15, -0.15], elbow: [-0.6, -0.6] }),
  // Astride a snowmobile's seat, hands on the bar.
  ride: P({ rootY: 1.05, torso: 0.15, hip: [-1.2, -1.2], knee: [1.5, 1.5], shoulderX: [-1.2, -1.2], shoulderZ: [0.2, -0.2], elbow: [-0.5, -0.5] }),
  // Face down on the ice, up on the elbows (the photo of a meteorite).
  prone: P({ rootY: 0.18, rootX: Math.PI / 2, headX: -0.7, shoulderX: [-2.4, -2.4], elbow: [-1.2, -1.2] }),
  // Holding a clipboard in front and writing on it.
  write: P({ headX: 0.3, shoulderX: [-0.9, -0.7], shoulderZ: [0.25, -0.25], elbow: [-1.3, -1.4] }),
};

/** A garment's or gear's rounded block (outfits, the breathing mask): a box with soft edges. */
function box(w: number, h: number, d: number, color: number, y: number): THREE.Mesh {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.3), new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  m.position.y = y;
  return m;
}

const skinMat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.62 });
const clothMat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.82 });
const hairMat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide });
const VERTEX = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
const part = (g: THREE.BufferGeometry, m: THREE.Material, y = 0) => {
  const x = new THREE.Mesh(g, m);
  x.position.y = y;
  return x;
};

/**
 * A person (Berón 2026-11-28: faces, bodies and clothes like the design sheets) on Cold Sanctuary's skeleton
 * (`CubeHumanoid`): pelvis → lumbar → chest → neck → head; chest → scapula → shoulder → elbow → wrist; pelvis → hip →
 * knee → ankle. Gestures (`pose`, `poseAngles`, `walk`) move the original nine; `asana` hands the whole skeleton to the
 * body module's `AsanaPlayer` (IK, grounding, breath; docs/design/esqueleto.md). The drawn parts are sculpted
 * (figure-parts.ts) but sized to the old cubes, so every posture's contacts are the same. The name stays for the many
 * levels that use it.
 */
export class CubeFigure {
  readonly root = new THREE.Group();
  /** The lumbar spine (Cold Sanctuary's `Back`): gestures bend the torso here. */
  protected readonly torso = new THREE.Group();
  private readonly chest = new THREE.Group();
  private readonly neck = new THREE.Group();
  protected readonly head = new THREE.Group();
  private readonly scapulae: THREE.Group[] = [];
  private readonly shoulders: THREE.Group[] = [];
  private readonly elbows: THREE.Group[] = [];
  private readonly wrists: THREE.Group[] = [];
  private readonly hips: THREE.Group[] = [];
  private readonly knees: THREE.Group[] = [];
  private readonly ankles: THREE.Group[] = [];
  private current: PoseAngles = { ...STAND, shoulderX: [0, 0], shoulderZ: [...STAND.shoulderZ], elbow: [0, 0], hip: [0, 0], knee: [0, 0] };
  protected target: PoseAngles = STAND;
  /** Only created when she does yoga (the other figures never pay for it). */
  private player?: AsanaPlayer;
  private asanaMode = false;
  /** An exercise on a machine, played round and round on the skeleton (body/domain/exercise-motion.ts). */
  private mover?: MotionPlayer;

  private mask?: THREE.Group;
  /** The parts that clothes and build change (dress(), wear()). */
  private readonly skinParts: { pelvis?: THREE.Mesh; lumbar?: THREE.Mesh; chestBox?: THREE.Mesh; headBox?: THREE.Mesh; neck?: THREE.Mesh; upper: THREE.Mesh[]; fore: THREE.Mesh[]; hands: THREE.Mesh[]; thigh: THREE.Mesh[]; shin: THREE.Mesh[]; foot: THREE.Mesh[] } = { upper: [], fore: [], hands: [], thigh: [], shin: [], foot: [] };
  /** Everything dress() drew (removed when she is dressed again). */
  private drawn: THREE.Object3D[] = [];
  /** The look's own garments over the body (a corset, a vest, boots): hidden while an outfit is worn. */
  private garments: THREE.Object3D[] = [];

  /**
   * The breathing mask of the tree-buildings' water (Cold Sanctuary's BreathingMask, Berón 2026-11-03 and 11-19):
   * a full-face mask over nose and mouth with its hose to a small bottle on the back (a rebreather), worn while
   * swimming.
   */
  wearMask(on: boolean): void {
    if (!on && !this.mask) return;
    if (!this.mask) {
      const m = new THREE.Group();
      m.add(box(0.17, 0.12, 0.07, 0x1f8fa3, 0.09).translateZ(0.1));
      m.add(box(0.15, 0.06, 0.02, 0xbfefff, 0.14).translateZ(0.135));
      m.add(box(0.03, 0.03, 0.2, 0x222a30, 0.06).translateX(0.1).translateZ(0.02));
      this.head.add(m);
      const bottle = box(0.1, 0.3, 0.1, 0xf2b134, 0.02).translateZ(-0.17);
      this.chest.add(bottle);
      m.userData.bottle = bottle;
      this.mask = m;
    }
    this.mask.visible = on;
    (this.mask.userData.bottle as THREE.Object3D).visible = on;
  }

  /**
   * A plain person: skin, clothes (top and trousers), hair; `longHair` long hair (Doménica's lavender, from her
   * portrait). `dress(look)` gives anyone their own face, build, hair and clothes.
   */
  constructor(skin = 0xe0b48c, suit = 0x3d6fa8, hair = 0x3a2a1e, longHair = false) {
    this.root.add(this.torso);
    this.chest.position.y = 0.29;
    this.torso.add(this.chest);
    this.neck.position.y = 0.26;
    this.chest.add(this.neck);
    this.neck.add(this.head);
    this.head.position.y = 0.03;
    for (const side of [1, -1]) {
      const scap = new THREE.Group();
      scap.position.set(0.08 * side, 0.23, 0);
      this.chest.add(scap);
      const sh = new THREE.Group();
      sh.position.set(0.17 * side, 0, 0);
      const el = new THREE.Group();
      el.position.y = -0.3;
      sh.add(el);
      const wrist = new THREE.Group();
      wrist.position.y = -0.28;
      el.add(wrist);
      scap.add(sh);
      this.scapulae.push(scap);
      this.shoulders.push(sh);
      this.elbows.push(el);
      this.wrists.push(wrist);
      const hip = new THREE.Group();
      hip.position.set(0.1 * side, -0.06, 0);
      const knee = new THREE.Group();
      knee.position.y = -0.44;
      const ankle = new THREE.Group();
      ankle.position.y = -0.42;
      knee.add(ankle);
      hip.add(knee);
      this.root.add(hip);
      this.hips.push(hip);
      this.knees.push(knee);
      this.ankles.push(ankle);
    }
    this.dress({ hairStyle: longHair ? "largo" : "corto", hair, skin, eyes: 0x4a3222, beard: "ninguna", build: 0, top: suit, pants: suit, shoes: 0x222222, jaw: longHair ? 0.7 : 0.8, feminine: longHair });
    this.apply();
  }

  /**
   * Dress the figure as one person (sanctuary-one/data/looks.ts, from Cold Sanctuary's CubeHair and CubeFace and the
   * design sheets): the body by build and shape, the clothes on each part (top, sleeves, trousers, shorts or a
   * skirt, shoes or boots) and their own garments (a vest, a corset, a high collar), the face (eyes in their colour,
   * lids and lashes, brows, nose, lips, jaw, beard) and the hair by its style, with glasses, cap, beanie, turban,
   * stole, necklace, earrings and a nose ring. Height is the caller's (the figure's group).
   */
  /** The head's joint (T74: the dialogue's portrait puts its mouth and lids on it). */
  get cabeza(): THREE.Group {
    return this.head;
  }

  dress(l: FigureLook): void {
    // A new look drops the Blender model (and any still loading): it was someone else's.
    this.cargaModelo++;
    this.modelo?.parent?.remove(this.modelo);
    this.modelo = undefined;
    this.propio = undefined;
    for (const o of this.drawn) o.parent?.remove(o);
    this.drawn = [];
    this.garments = [];
    this.wornKey = "";
    this.bare = undefined;
    const sp = this.skinParts;
    sp.upper.length = sp.fore.length = sp.hands.length = sp.thigh.length = sp.shin.length = sp.foot.length = 0;
    const fem = !!l.feminine;
    const shape: BodyShape = { feminine: fem, build: l.build, curves: l.curves ?? (fem ? 0.4 : 0), baggy: l.baggy, puff: l.puff };
    const put = <T extends THREE.Object3D>(parent: THREE.Object3D, o: T, garment = false): T => {
      parent.add(o);
      this.drawn.push(o);
      if (garment) this.garments.push(o);
      return o;
    };
    const top = l.top;
    const skirt = l.skirt;
    // The body.
    sp.pelvis = put(this.root, part(pelvisGeo(shape), clothMat(l.pants)));
    sp.lumbar = put(this.torso, part(lumbarGeo(shape), clothMat(top)));
    sp.chestBox = put(this.chest, part(chestGeo(shape), clothMat(top)));
    sp.neck = put(this.neck, part(neckGeo(shape), skinMat(l.skin)));
    for (const i of [0, 1] as const) {
      sp.upper.push(put(this.shoulders[i]!, part(upperArmGeo(shape), clothMat(l.sleeveless ? l.skin : top))));
      sp.fore.push(put(this.elbows[i]!, part(forearmGeo(shape), clothMat(l.sleeves ?? l.skin))));
      sp.hands.push(put(this.elbows[i]!, part(handGeo(shape), skinMat(l.skin))));
      sp.thigh.push(put(this.hips[i]!, part(thighGeo(shape), clothMat(skirt && !skirt.tights ? l.skin : l.pants))));
      sp.shin.push(put(this.knees[i]!, part(shinGeo(shape), clothMat(l.shorts || (skirt && !skirt.tights) ? l.skin : l.pants))));
      sp.foot.push(put(this.ankles[i]!, part(shoeGeo(), clothMat(l.shoes))));
    }
    // The look's garments.
    if (l.puff && l.sleeves !== undefined) for (const e of this.elbows) put(e, part(puffForeGeo(shape), clothMat(l.sleeves)), true);
    if (skirt) put(this.root, part(skirtGeo(skirt.len, skirt.flare ?? 1.35), new THREE.MeshStandardMaterial({ color: skirt.color, roughness: 0.85, side: THREE.DoubleSide })), true);
    if (l.boots !== undefined) for (const kn of this.knees) put(kn, part(bootGeo(shape), clothMat(l.boots)), true);
    const vest = l.jacket ?? l.vest;
    if (vest !== undefined) {
      // Open down the front, so the top shows between its fronts.
      put(this.chest, part(overGeo(shape, "chest", -0.04, 0.2, 1.04, 0.55), clothMat(vest)), true);
      put(this.chest, part(shoulderOverGeo(shape), clothMat(vest)), true);
      if (l.corset === undefined) put(this.torso, part(overGeo(shape, "lumbar", 0.03, 0.33, 1.06, 0.5), clothMat(vest)), true);
      if (l.fleece !== undefined) put(this.chest, part(new THREE.TorusGeometry(0.075, 0.025, 5, 12).rotateX(Math.PI / 2).scale(1.3, 1, 1).translate(0, 0.25, -0.005), clothMat(l.fleece)), true);
      if (l.jacket !== undefined) {
        for (const u of sp.upper) paintMesh(u, l.jacket);
        for (const f of sp.fore) paintMesh(f, l.jacket);
      }
    }
    if (l.corset !== undefined) {
      put(this.torso, part(overGeo(shape, "lumbar", 0.03, 0.3, 1.05), clothMat(l.corset)), true);
      if (l.trim !== undefined) for (const y of [0.045, 0.285]) put(this.torso, part(overGeo(shape, "lumbar", y - 0.01, y + 0.01, 1.075), clothMat(l.trim)), true);
    }
    if (l.collar !== undefined) put(this.neck, part(lathe([[0.0, 0.05], [0.07, 0.047], [0.075, 0]], 1, 10), clothMat(l.collar)), true);
    if (l.tie !== undefined) put(this.chest, part(new THREE.BoxGeometry(0.028, 0.2, 0.01).translate(0, 0.12, 0.108), clothMat(l.tie)), true);
    if (l.torn) for (const kn of this.knees) put(kn, part(ellipsoid(0.03, 0.035, 0.02, 0, -0.02, 0.055), skinMat(l.skin)), true);
    if (l.belt !== undefined) put(this.torso, part(new THREE.TorusGeometry(0.158 * (1 + l.build * 0.55), 0.012, 3, 14).rotateX(Math.PI / 2).scale(1, 1, 0.68).translate(0, 0.02, 0), clothMat(l.belt)), true);
    if (l.stole !== undefined) put(this.chest, box(0.42, 0.06, 0.26, l.stole, 0.18).rotateZ(0.5), true);
    if (l.necklace !== undefined) put(this.chest, part(new THREE.TorusGeometry(0.06, 0.004, 3, 12).rotateX(Math.PI / 2 - 0.5).translate(0, 0.24, 0.045), clothMat(l.necklace)));
    // The head: skin, the face's features, the hair, and what is worn on it.
    sp.headBox = put(this.head, part(headGeo(l.jaw, fem), skinMat(l.skin)));
    const beard = l.beard !== "ninguna";
    const lips = l.lips ?? mix(l.skin, 0xa0504a, fem ? 0.55 : 0.35);
    put(this.head, part(faceGeo({ jaw: l.jaw, feminine: fem, eyes: l.eyes, brows: l.hairStyle === "turbante" || l.hairStyle === "rapado" ? mix(l.hair, 0x2a2420, 0.5) : l.hair, lips, skin: l.skin, bearded: beard && l.beard !== "de-dias" }), VERTEX()));
    put(this.head, part(hairGeo({ style: l.hairStyle, jaw: l.jaw, bangs: l.bangs, frontLocks: l.frontLocks, parted: l.parted }), hairMat(l.hairStyle === "turbante" ? mix(l.hair, l.skin, 0.3) : l.hair)));
    if (beard) put(this.head, part(beardGeo(l.beard, l.jaw), hairMat(l.beard === "de-dias" ? mix(l.hair, l.skin, 0.72) : l.hair)));
    if (l.moustache) put(this.head, part(moustacheGeo(l.jaw), hairMat(l.hair)));
    const gear = headGear(l);
    if (gear) put(this.head, part(gear, VERTEX()));
  }
  /** The person's Blender model (persona-modelo.ts), skinned on this figure's joints, once it has loaded. */
  private modelo?: THREE.Object3D;
  private modeloDe?: PersonaModelada;
  /** The player's own character, when the model is theirs (cuerpo-propio.ts). */
  private propio?: CuerpoPropio;
  /** Their size against the figure's 1.78 m (`ponerTalla`). */
  private talla = 1;
  /** The skeleton the asanas and the exercises are solved on: the figure's, or with the shoulders of the model on show. */
  private readonly esqueleto: { joints: readonly JointSpec[] } = { joints: CUBE_FIGURE.joints };
  private cargaModelo = 0;
  /** Settles once the model is on (or could not be fetched, and the sculpted figure stays). */
  modeloListo: Promise<void> = Promise.resolve();

  /**
   * Dress the figure in `nombre`'s Blender model, if they have one (tools/blender/personajes.py): it loads in the
   * background, and meanwhile (or if it cannot load) the sculpted figure stays. Call after dress().
   */
  modelar(nombre: string): void {
    const id = modeloDePersona(nombre);
    if (!id) return;
    this.modeloPedido = id;
    this.poner(modeloSobre(id, (this.jointMap ??= this.joints())), id);
  }

  /** The same with a character the player made. */
  modelarCon(c: CuerpoPropio): void {
    this.propio = c;
    this.poner(c.modelo((this.jointMap ??= this.joints())));
  }

  /** Someone taller or shorter, the feet still on the floor: the pelvis goes up with the legs. */
  ponerTalla(k: number): void {
    this.talla = k;
    this.root.scale.setScalar(k);
    this.apply();
  }

  private poner(carga: Promise<THREE.Object3D | undefined>, id?: PersonaModelada): void {
    const token = ++this.cargaModelo;
    this.esperaModelo = true;
    this.modeloListo = carga.then((m) => {
      if (token !== this.cargaModelo) return;
      this.esperaModelo = false;
      if (!m) return;
      this.root.add(m);
      this.modelo = m;
      this.modeloDe = id;
      this.uniformes.clear();
      this.verModelo();
      this.vestirUniforme();
    });
  }

  /** The outfit worn now (wear()), its modelled uniforms by id (loaded once per figure) and the one on show. */
  private outfit?: Outfit;
  private uniformes = new Map<string, Promise<THREE.Object3D | undefined>>();
  private uniformeVisto?: THREE.Object3D;
  private cargaUniforme = 0;
  private modeloPedido?: PersonaModelada;
  private esperaModelo = false;
  private esperaUniforme = false;

  /** Whether her Blender model, or the uniform she has to wear on it, is still on its way. */
  get esperando(): boolean {
    return this.esperaModelo || this.esperaUniforme;
  }

  /** The files her look needs now (descarga.ts tells how they go); "" is a uniform's, unknown until her model is here. */
  get archivos(): readonly string[] {
    if (this.propio) return this.propio.archivos(this.outfit?.uniforme);
    if (!this.modeloPedido) return [];
    const u = this.outfit?.uniforme;
    const uniforme = !u ? undefined : this.modelo ? urlUniformePara(this.modelo, u) : "";
    return [urlModeloPersona(this.modeloPedido), ...(uniforme === undefined ? [] : [uniforme])];
  }

  /**
   * The outfit's modelled uniform (uniforme-modelo.ts) on the Blender model, once both have loaded: meanwhile, or for
   * an older model, the sculpted figure wears the outfit's colours and pieces.
   */
  private vestirUniforme(): void {
    const id = this.outfit?.uniforme;
    const m = this.modelo;
    const token = ++this.cargaUniforme;
    this.esperaUniforme = !!id && !!m;
    if (!id || !m) {
      this.mostrarUniforme(undefined, undefined);
      return;
    }
    let p = this.uniformes.get(id);
    if (!p) {
      const j = (this.jointMap ??= this.joints());
      p = this.propio ? this.propio.uniforme(id, j) : uniformeSobre(m, id, j);
      this.uniformes.set(id, p);
    }
    void p.then((u) => {
      if (token !== this.cargaUniforme) return;
      this.esperaUniforme = false;
      if (!u) this.uniformes.delete(id); // worn again, it is asked for again
      this.mostrarUniforme(u, u ? id : undefined);
    });
  }

  private mostrarUniforme(u: THREE.Object3D | undefined, id: Outfit["uniforme"]): void {
    if (this.uniformeVisto && this.uniformeVisto !== u) this.uniformeVisto.visible = false;
    this.uniformeVisto = u;
    if (u) {
      if (!u.parent) this.root.add(u);
      u.visible = true;
    }
    if (this.modelo && this.propio) this.propio.vestir(this.modelo, id);
    else if (this.modelo) vestirModelo(this.modelo, id);
    this.verModelo();
  }

  /** Whether the Blender model is on (it is, unless an outfit is worn: work clothes go on the sculpted figure). */
  get conModelo(): boolean {
    return !!this.modelo && this.modelo.visible;
  }

  private verModelo(): void {
    // the model shows out of work, or at work in its modelled uniform; work clothes otherwise go on the sculpted figure
    const usar = !!this.modelo && (!this.wornKey || !!this.uniformeVisto);
    if (this.modelo) this.modelo.visible = usar;
    // (their own shoulders; the sculpted figure is made on the figure's)
    const quien = usar ? this.modeloDe : undefined;
    ponerHombros((this.jointMap ??= this.joints()), quien);
    this.esqueleto.joints = articulacionesDe(quien);
    const garment = new Set(this.garments);
    for (const o of this.drawn) o.visible = !usar && !(this.wornKey && garment.has(o));
    for (const o of this.worn) o.visible = !usar;
  }

  /** The clothes put on by `wear` (removed on the next wear). */
  private worn: THREE.Object3D[] = [];
  private wornKey = "";
  private bare?: Map<THREE.Mesh, number>;

  /**
   * Put on an outfit (sanctuary-one/domain/ropa.ts: work clothes, a period's dress): repaints the segments and adds its
   * pieces (a tunic over the hips, a cloak, an apron or coat, a hat, gloves). `undefined` takes them off again. Calling
   * it every frame with the same outfit does nothing.
   */
  wear(o: Outfit | undefined): void {
    const key = o ? o.label + o.top + o.pants : "";
    if (key === this.wornKey) return;
    this.wornKey = key;
    this.outfit = o;
    const sp = this.skinParts;
    const col = (m: THREE.Mesh | undefined) => (m ? (m.material as THREE.MeshStandardMaterial).color.getHex() : 0);
    const segs = [sp.lumbar, sp.chestBox, sp.pelvis, ...sp.upper, ...sp.fore, ...sp.thigh, ...sp.shin, ...sp.foot, ...sp.hands].filter((m): m is THREE.Mesh => !!m);
    // Her own colours, to go back to when the outfit comes off.
    this.bare ??= new Map(segs.map((m) => [m, col(m)]));
    for (const [m, c] of this.bare) paintMesh(m, c);
    for (const w of this.worn) w.parent?.remove(w);
    this.worn = [];
    // Her own garments (a corset, a vest, boots) go under the outfit.
    for (const g of this.garments) g.visible = !o;
    const paint = (m: THREE.Mesh | undefined, c: number) => m && paintMesh(m, c);
    const skin = col(sp.headBox);
    if (o) {
      for (const m of [sp.lumbar, sp.chestBox]) paint(m, o.top);
      for (const m of sp.upper) paint(m, o.sleeveless ? skin : o.top);
      for (const m of sp.fore) paint(m, o.sleeves ?? skin);
      paint(sp.pelvis, o.pants);
      for (const m of sp.thigh) paint(m, o.robe && !o.robe.long ? skin : o.pants);
      for (const m of sp.shin) paint(m, o.shorts || o.robe ? skin : o.pants);
      for (const m of sp.foot) paint(m, o.shoes);
    }
    this.vestirUniforme();
    this.verModelo();
    if (!o) return;
    const put = (parent: THREE.Object3D, m: THREE.Object3D) => {
      parent.add(m);
      this.worn.push(m);
      return m;
    };
    if (o.robe) {
      // A tunic: from the waist down, a little wider than the hips, to the knee or the ankle; its border below.
      const len = o.robe.long ? 0.92 : 0.46;
      put(this.root, box(0.42, len, 0.28, o.robe.color, -0.02 - len / 2 + 0.08));
      if (o.robe.border !== undefined) put(this.root, box(0.43, 0.05, 0.29, o.robe.border, -0.02 - len + 0.1));
    }
    if (o.cloak !== undefined) {
      // A cloak over the left shoulder and down the back, slanting across the chest.
      put(this.chest, box(0.42, 0.42, 0.06, o.cloak, -0.02).translateZ(-0.13));
      put(this.chest, box(0.14, 0.5, 0.24, o.cloak, 0.0).translateX(0.17).rotateZ(-0.12));
    }
    if (o.apron !== undefined) {
      put(this.chest, box(0.3, 0.24, 0.02, o.apron, 0.13).translateZ(0.12));
      put(this.root, box(0.34, 0.44, 0.02, o.apron, -0.16).translateZ(0.12));
    }
    if (o.coat !== undefined) {
      // A long open coat: its two fronts and back over the torso and down to the knee, its sleeves.
      for (const sx of [-1, 1]) put(this.chest, box(0.14, 0.3, 0.24, o.coat, 0.12).translateX(0.13 * sx));
      put(this.root, box(0.42, 0.5, 0.26, o.coat, -0.22));
      for (const u of sp.upper) paint(u, o.coat);
      for (const f of sp.fore) paint(f, o.coat);
    }
    if (o.hat) {
      const h = o.hat;
      if (h.kind === "cocinero") {
        put(this.head, box(0.24, 0.06, 0.24, h.color, 0.3));
        put(this.head, box(0.22, 0.2, 0.22, h.color, 0.43));
      } else if (h.kind === "quirofano") put(this.head, box(0.25, 0.09, 0.25, h.color, 0.28));
      else if (h.kind === "casco") {
        put(this.head, box(0.27, 0.12, 0.27, h.color, 0.32));
        put(this.head, box(0.29, 0.02, 0.33, h.color, 0.27).translateZ(0.02));
      } else if (h.kind === "petaso") {
        put(this.head, box(0.42, 0.02, 0.42, h.color, 0.29));
        put(this.head, box(0.2, 0.08, 0.2, h.color, 0.33));
      } else if (h.kind === "corona") put(this.head, box(0.25, 0.04, 0.25, h.color, 0.28));
      else {
        put(this.head, box(0.25, 0.07, 0.25, h.color, 0.29));
        put(this.head, box(0.2, 0.015, 0.1, h.color, 0.26).translateZ(0.16));
      }
    }
    if (o.gloves !== undefined) for (const h of sp.hands) paint(h, o.gloves);
  }

  pose(key: string): void {
    this.leaveAsana();
    this.leaveMotion();
    this.target = POSES[key] ?? STAND;
  }

  /** Ease toward explicit joint angles (procedural motions such as hand over hand). */
  poseAngles(a: PoseAngles): void {
    this.leaveAsana();
    this.leaveMotion();
    this.target = a;
  }

  /**
   * Move into a yoga asana (Cold Sanctuary's data, src/modules/body): smooth transition, IK hands and
   * feet, resting on the floor, breathing. `transitionS` is how long the move takes.
   */
  asana(a: AsanaData, transitionS = 3): void {
    if (!this.player) this.player = new AsanaPlayer(this.esqueleto, { transitionS });
    if (!this.asanaMode) this.player.startFrom(this.readPose());
    this.mover = undefined;
    this.asanaMode = true;
    this.player.play(a);
  }

  /**
   * Exercise on a machine (the T2's stride, the CEVIS's pedalling, the ARED's squat): the skeleton plays the
   * motion's cycle until another gesture or asana; `pace` speeds it (a hard interval).
   */
  exercise(m: ExerciseMotionData): void {
    if (this.mover?.motion === m) return;
    const from = this.readPose();
    this.leaveAsana();
    this.mover = new MotionPlayer(this.esqueleto, m, from);
  }

  /** The exercise being played and where in its cycle (the machine's moving parts follow it). */
  get exercising(): { readonly motion: ExerciseMotionData; readonly phase: number; pace: number } | undefined {
    return this.mover;
  }

  /** The asana she is in (undefined outside yoga). */
  get currentAsana(): AsanaData | undefined {
    return this.asanaMode ? this.player?.asana : undefined;
  }

  /** Inhale or exhale while in an asana. */
  get breath(): "inhala" | "exhala" | undefined {
    return this.asanaMode ? this.player?.phase : undefined;
  }

  /** In an asana and fully arrived in it. */
  get asanaArrived(): boolean {
    return this.asanaMode && !!this.player?.arrived;
  }

  /** How high hands (palms) and soles are over the floor she stands on, in metres (asanas only). */
  contacts(): Record<ReachEnd, number> | undefined {
    return this.asanaMode && this.player ? contactHeights(this.esqueleto, this.player.body.world) : undefined;
  }

  /** The wrist of hand 0 (left) or 1 (right): what she holds hangs from it. */
  hand(i: 0 | 1): THREE.Group {
    return this.wrists[i]!;
  }

  /** The head: what she wears on it (a mask, a helmet) hangs from it. */
  get headNode(): THREE.Group {
    return this.head;
  }

  /** The chest: a badge or the ECG's electrodes go on it. */
  get chestNode(): THREE.Group {
    return this.chest;
  }

  /** World position of a hand (0 or 1), from the current joint angles; the caller updates world matrices. */
  handWorld(i: 0 | 1, out: THREE.Vector3): THREE.Vector3 {
    return this.elbows[i]!.localToWorld(out.set(0, -0.28, 0));
  }

  /** Walking gait: `phase` advances with distance, `amount` 0 (standing) … 1 (full stride). */
  walk(phase: number, amount: number): void {
    this.leaveAsana();
    this.leaveMotion();
    const s = Math.sin(phase) * 0.55 * amount;
    const k = Math.max(0, Math.sin(phase + Math.PI / 2)) * 0.6 * amount;
    const k2 = Math.max(0, -Math.sin(phase + Math.PI / 2)) * 0.6 * amount;
    this.target = P({ hip: [-s, s], knee: [k, k2], shoulderX: [s * 0.8, -s * 0.8], elbow: [-0.25 * amount, -0.25 * amount] });
  }

  /**
   * Sprinting flat out (domain/effort.ts): trunk leaning ~17°, the swing thigh driven up to ~75°, the heel kicked to
   * the seat, elbows at 90° pumping hard against the legs, and the pelvis bouncing at each flight phase. Ease it fast
   * (update with a high `k`) so the cycle shows.
   */
  run(phase: number): void {
    this.leaveAsana();
    this.leaveMotion();
    const leg = (p: number) => ({ hip: -0.4 - 0.9 * Math.sin(p), knee: 0.35 + 1.75 * Math.max(0, Math.cos(p)) });
    const a = leg(phase);
    const b = leg(phase + Math.PI);
    const arm = 1.0 * Math.sin(phase);
    this.target = P({ rootY: 0.9 + 0.06 * Math.abs(Math.cos(phase)), torso: 0.3, headX: -0.25, hip: [a.hip, b.hip], knee: [a.knee, b.knee], shoulderX: [arm, -arm], shoulderZ: [0.12, -0.12], elbow: [-1.6, -1.6] });
  }

  /**
   * Swimming (Berón 2026-11-19: «falta animación de nado»). Moving: front crawl face down, one arm over the water while
   * the other pulls under her, a flutter kick from the hips. Still: treading water upright, hands sculling and legs
   * in an eggbeater kick. Ease it fast (update with a high `k`).
   */
  swim(phase: number, moving: boolean): void {
    this.leaveAsana();
    this.leaveMotion();
    const kick = 0.3 * Math.sin(phase * 3);
    if (moving) {
      const arm = (p: number) => -((((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)));
      const a = arm(phase);
      const b = arm(phase + Math.PI);
      const bend = (x: number) => (x < -Math.PI ? -0.9 : -0.15);
      this.target = P({ rootY: 0.15, rootX: Math.PI / 2, headX: -0.35, headY: 0.4 * Math.sin(phase), shoulderX: [a, b], shoulderZ: [0.15, -0.15], elbow: [bend(a), bend(b)], hip: [kick, -kick], knee: [0.25 + 0.2 * Math.max(0, kick), 0.25 + 0.2 * Math.max(0, -kick)] });
    } else {
      const sc = 0.35 * Math.sin(phase * 2);
      this.target = P({ torso: 0.1, headX: -0.1, shoulderX: [-0.6, -0.6], shoulderZ: [0.7 + sc, -0.7 - sc], elbow: [-0.5, -0.5], hip: [-0.9 + kick, -0.9 - kick], knee: [1.3 - kick, 1.3 + kick] });
    }
  }

  /**
   * Flying (Berón 2026-12-30: «el vuelo no será nadando […] se mueven por el aire sin necesidad de moverse»;
   * modules/magia/domain/impulso.ts): no limb moves her. Still, going up or down, upright; going somewhere, leaning that way
   * (`rumbo`, ahead or to a side of where she faces), the arms a little open and back, the legs together, only her
   * breath and a slow sway. `t`: her clock, s.
   */
  fly(t: number, rumbo: Rumbo, rapido = false): void {
    this.leaveAsana();
    this.leaveMotion();
    const { inclina, ladea } = posturaVuelo(rumbo, rapido);
    const va = Math.max(0, inclina);
    const aire = Math.sin(t * 1.5);
    this.target = P({
      rootY: 0.95 + 0.02 * aire, rootX: inclina, rootZ: ladea,
      torso: -0.04 + 0.015 * aire, headX: -0.55 * va,
      shoulderX: [0.12 + 0.45 * va, 0.12 + 0.45 * va], shoulderZ: [0.42 - 0.18 * va + 0.03 * aire, -0.42 + 0.18 * va - 0.03 * aire], elbow: [-0.3 + 0.15 * va, -0.3 + 0.15 * va],
      hip: [0.06, -0.22 + 0.2 * va], knee: [0.12, 0.5 - 0.3 * va],
    });
  }

  /**
   * Swimming in deep water, up or down too: `swim` with her body laid along her way (`climb`, rad: up +, down −, from the
   * horizontal) at her middle's height; in the fast gears (`superhero`) both arms reach ahead and only a slow kick is
   * left. Still: treading water.
   */
  bucea(phase: number, moving: boolean, o: { climb?: number; superhero?: boolean } = {}): void {
    this.swim(phase, moving);
    if (!moving) return;
    const climb = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, o.climb ?? 0));
    const t = { ...this.target, rootY: 0.9, rootX: Math.PI / 2 - climb };
    if (o.superhero) {
      const kick = 0.12 * Math.sin(phase * 1.5);
      this.target = { ...t, headX: -0.55, headY: 0, shoulderX: [-3.0, -3.0], shoulderZ: [0.12, -0.12], elbow: [-0.05, -0.05], hip: [kick, -kick], knee: [0.15, 0.15] };
    } else this.target = t;
  }

  /** A full-effort jump's stage (domain/effort.ts JumpStage). */
  jump(stage: "agacharse" | "impulso" | "recoger" | "bajar" | "amortiguar"): void {
    this.leaveAsana();
    this.leaveMotion();
    this.target = JUMP_POSES[stage];
  }

  /** Ease toward the target pose; `k` = fraction per second. */
  update(dt: number, k = 3): void {
    if (this.mover) {
      if (this.root.visible) this.write(this.mover.update(dt).pose);
      return;
    }
    if (this.asanaMode && this.player) {
      if (this.root.visible) this.write(this.player.update(dt).pose);
      return;
    }
    const a = 1 - Math.exp(-k * dt);
    const c = this.current;
    const t = this.target;
    const lerp = (x: number, y: number) => x + (y - x) * a;
    c.rootY = lerp(c.rootY, t.rootY);
    c.rootX = lerp(c.rootX, t.rootX);
    c.rootZ = lerp(c.rootZ ?? 0, t.rootZ ?? 0);
    c.torso = lerp(c.torso, t.torso);
    c.headX = lerp(c.headX, t.headX);
    c.headY = lerp(c.headY, t.headY);
    c.headZ = lerp(c.headZ, t.headZ);
    for (const key of ["shoulderX", "shoulderZ", "elbow", "hip", "knee"] as const) for (const i of [0, 1] as const) c[key][i] = lerp(c[key][i], t[key][i]);
    const hz = (c.hipZ ??= [0, 0]);
    for (const i of [0, 1] as const) hz[i] = lerp(hz[i], t.hipZ?.[i] ?? 0);
    this.apply();
  }

  private apply(): void {
    const c = this.current;
    this.root.position.y = c.rootY * this.talla;
    this.root.rotation.x = c.rootX;
    this.root.rotation.z = c.rootZ ?? 0;
    this.torso.rotation.x = c.torso;
    this.head.rotation.set(c.headX, c.headY, c.headZ);
    for (const i of [0, 1] as const) {
      this.shoulders[i]!.rotation.set(c.shoulderX[i], 0, c.shoulderZ[i]);
      this.elbows[i]!.rotation.x = c.elbow[i];
      this.hips[i]!.rotation.set(c.hip[i], 0, c.hipZ?.[i] ?? 0);
      this.knees[i]!.rotation.x = c.knee[i];
    }
  }

  // --- Asanas: the skeleton's joints on the figure's groups -------------------------------------

  /** Its joints' groups, to hang a model of one's own on them (personaje.ts) or read a pose from them (multitud.ts). */
  get articulaciones(): Readonly<Record<JointId, THREE.Group>> {
    return (this.jointMap ??= this.joints());
  }

  private joints(): Record<JointId, THREE.Group> {
    const [l, r] = [0, 1] as const;
    return {
      Hips: this.root, Back: this.torso, Chest: this.chest, Neck: this.neck, Head: this.head,
      ScapulaLeft: this.scapulae[l]!, ScapulaRight: this.scapulae[r]!, ShoulderLeft: this.shoulders[l]!, ShoulderRight: this.shoulders[r]!,
      ForearmLeft: this.elbows[l]!, ForearmRight: this.elbows[r]!, HandLeft: this.wrists[l]!, HandRight: this.wrists[r]!,
      ThighLeft: this.hips[l]!, ThighRight: this.hips[r]!, ShinLeft: this.knees[l]!, ShinRight: this.knees[r]!, FootLeft: this.ankles[l]!, FootRight: this.ankles[r]!,
    };
  }

  private jointMap?: Record<JointId, THREE.Group>;

  /** The figure as it stands now, as a skeleton pose (so the first asana starts from here). */
  private readPose(): BodyPose {
    const g = (this.jointMap ??= this.joints());
    const rot = {} as Record<JointId, Quat>;
    for (const j of JOINTS) {
      const q = g[j].quaternion;
      rot[j] = new Quat(q.w, q.x, q.y, q.z);
    }
    return { rot, pelvis: new Vec3(this.root.position.x / this.talla, this.root.position.y / this.talla, this.root.position.z / this.talla), hipX: Math.abs(this.hips[0]!.position.x) };
  }

  private write(p: BodyPose): void {
    const g = (this.jointMap ??= this.joints());
    for (const j of JOINTS) {
      const q = p.rot[j];
      g[j].quaternion.set(q.x, q.y, q.z, q.w);
    }
    this.root.position.set(p.pelvis.x * this.talla, p.pelvis.y * this.talla, p.pelvis.z * this.talla);
    this.hips[0]!.position.x = p.hipX;
    this.hips[1]!.position.x = -p.hipX;
  }

  private leaveMotion(): void {
    if (!this.mover) return;
    this.mover = undefined;
    this.asanaMode = true;
    this.leaveAsana();
  }

  /** Back to the gestures: the joints they do not drive go back to rest. */
  private leaveAsana(): void {
    if (!this.asanaMode) return;
    this.asanaMode = false;
    for (const g of [this.chest, this.neck, ...this.scapulae, ...this.wrists, ...this.ankles]) g.quaternion.identity();
    this.root.position.set(0, this.root.position.y, 0);
    this.hips[0]!.position.x = 0.1;
    this.hips[1]!.position.x = -0.1;
    this.root.rotation.set(0, 0, 0);
    this.torso.rotation.set(0, 0, 0);
    for (const i of [0, 1] as const) {
      this.elbows[i]!.rotation.set(0, 0, 0);
      this.hips[i]!.rotation.set(0, 0, 0);
      this.knees[i]!.rotation.set(0, 0, 0);
    }
    this.apply();
  }
}

/**
 * A person dressed as themself by name (looks.ts): Doménica, Nevaeh, Kushal, the sanctuary's people; those modelled in
 * Blender wear their model once it loads (`modelo` false keeps the sculpted figure: the portraits draw their own mouth
 * and lids on its head).
 */
export function personFigure(name: string, modelo = true): CubeFigure {
  const f = new CubeFigure();
  f.dress(name === "Doménica" ? DOMENICA_LOOK : lookOf(name));
  if (modelo) f.modelar(name);
  return f;
}
