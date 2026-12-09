import * as THREE from "three";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import { EGG, ML_NEWBORN, pulpoAt, type PulpoLook } from "@modules/sanctuary-one/domain/pulpo";
import { esqueletoPulpo, posePulpo, proporciones, PULPO } from "@modules/fauna/data/morfologia/pulpo";
import { FiguraMorfologica } from "./morfologia";

/**
 * The octopus egg in the whales' globe and the newborn that leaves it (domain/pulpo.ts; T12, rehecho de cero): ONE
 * model all along, the morphology library's octopus (fauna/data/morfologia/pulpo.ts, `FiguraMorfologica`) with the
 * proportions of its age, from the embryo on the yolk to the paralarva that swims down through the nozzle into the sea,
 * where s1-pulpo.ts takes it over in the same place, size and pose.
 *
 * The egg hangs with its stalk up (as octopus eggs hang from the den's roof), its free end down. Inside, the embryo is
 * laid out each frame from its own bounding box: before the second reversal its mantle touches the stalk end and its
 * arms the yolk; while it turns it is centred and curled; after, its mantle is at the free end, where it hatches. It
 * always fits (s1-pulpo-huevo.test.ts checks every block inside the chorion, also while it turns).
 */

/** Where the newborn hands over to the sea's octopuses (s1-pulpo.ts): its mouth, just under the sea, under the nozzle. */
export const NACE = { x: GLOBE.x, y: WATER_Y - 8, z: GLOBE.z } as const;
/** The nozzle's top (data/globo.ts: since T39 ~200 m across, wider than the grown octopus). */
const NOZZLE_Y = GLOBE.neckTop - 2;
/** Margin inside the chorion (share of its half length). */
const MARGIN = 0.03;

/** How far out the farthest point may be (≤ 1 is inside the chorion). */
const FIT = 0.98;
/**
 * From `from`, the nearest value whose f is ≤ FIT, towards f's minimum in [lo, hi] (f convex); the minimum if none fits.
 * Continuous in f: the layout never jumps.
 */
function approach(f: (x: number) => number, from: number, lo: number, hi: number): number {
  if (f(from) <= FIT) return from;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 40; i++) {
    const m1 = a + (b - a) / 3;
    const m2 = b - (b - a) / 3;
    if (f(m1) < f(m2)) b = m2;
    else a = m1;
  }
  const best = (a + b) / 2;
  if (f(best) > FIT) return best;
  let u = from;
  let v = best;
  for (let i = 0; i < 30; i++) {
    const m = (u + v) / 2;
    if (f(m) > FIT) u = m;
    else v = m;
  }
  return v;
}

/** The points of a block (its unit geometry: an ellipsoid of radius ½ or a box of side 1) that bound it. */
const S = 0.5 / Math.sqrt(3);
const ELIPSOIDE = [[0.5, 0, 0], [-0.5, 0, 0], [0, 0.5, 0], [0, -0.5, 0], [0, 0, 0.5], [0, 0, -0.5], ...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * S, y * S, z * S])))].map((p) => new THREE.Vector3(...p));
const CAJA = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3(x * 0.5, y * 0.5, z * 0.5))));
export function puntosDe(m: THREE.Mesh): readonly THREE.Vector3[] {
  return m.geometry.type === "SphereGeometry" ? ELIPSOIDE : CAJA;
}

export class HuevoPulpo {
  /** At the egg's centre in the globe's belly. */
  readonly g = new THREE.Group();
  readonly fig = new FiguraMorfologica(PULPO);
  /** The embryo and its yolk: turns over in the second reversal, leaves at hatching. */
  readonly whole = new THREE.Group();
  readonly shell: THREE.Mesh;
  private readonly yolk: THREE.Mesh;
  private readonly cap: THREE.Mesh;
  private readonly stalk: THREE.Mesh;
  private readonly mats: Record<string, THREE.MeshStandardMaterial> = {};
  private readonly shellM: THREE.MeshStandardMaterial;
  private readonly yolkM: THREE.MeshStandardMaterial;
  private readonly capM: THREE.MeshStandardMaterial;
  /** The newborn's length, m (GLOBE.embryo), and the egg's half length and half width, m. */
  readonly u = GLOBE.embryo;
  readonly A = (EGG.length / 2) * GLOBE.embryo;
  readonly B = (EGG.width / 2) * GLOBE.embryo;
  private dias = Number.NaN;
  /** Its blocks' bounding points in whole's frame (root at the origin) and the yolk's: x, y, z. */
  private readonly pts = new Float32Array(3 * 4000);
  private npts = 0;
  private readonly box = new THREE.Box3();
  private readonly inv = new THREE.Matrix4();
  private readonly mm = new THREE.Matrix4();
  private readonly v = new THREE.Vector3();

  constructor(at: { x: number; y: number; z: number } = GLOBE.huevo) {
    this.g.name = "embrion";
    this.g.position.set(at.x, at.y, at.z);
    const M = (o: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ roughness: 0.45, transparent: true, ...o });
    // Blue and green tones, glowing a little (Berón 2026-11-22).
    this.shellM = M({ color: 0xd8f4ff, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
    this.yolkM = M({ color: 0xbfe6a0, emissive: 0x3a5a1f, emissiveIntensity: 0.45, roughness: 0.6, opacity: 0.97 });
    this.capM = M({ color: 0xa8e8c8, emissive: 0x1f5a4a, emissiveIntensity: 0.6, opacity: 0.95 });
    const ball = (m: THREE.Material, parent: THREE.Object3D): THREE.Mesh => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), m);
      parent.add(b);
      return b;
    };
    this.shell = ball(this.shellM, this.g);
    this.shell.renderOrder = 2;
    this.shell.scale.set(this.B, this.A, this.B);
    // The chorion's stalk, up (it hung from the den's roof).
    this.stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * this.u, 0.06 * this.u, 0.12 * this.u, 10), this.shellM);
    this.stalk.position.y = this.A + 0.05 * this.u;
    this.g.add(this.stalk);
    this.g.add(this.whole);
    this.yolk = ball(this.yolkM, this.whole);
    this.cap = ball(this.capM, this.g);
    this.whole.add(this.fig.root);
    // Its own materials (it fades in, its skin colours with the chromatophores, its eyes darken).
    for (const k of Object.keys(PULPO.paleta)) this.mats[k] = this.fig.materialPropio(k, { transparent: true, emissive: k === "piel" ? 0x0d4a5e : 0x000000, emissiveIntensity: 0.5 });
    for (const m of this.fig.mallas) m.frustumCulled = false;
    this.shell.frustumCulled = false;
  }

  /** Its bounding box in `whole`'s frame (the figure's root at the origin), from every block's bounding points. */
  private boxNow(): THREE.Box3 {
    this.fig.root.position.set(0, 0, 0);
    // (Measured with whole at rest: only the figure's own pose counts.)
    this.whole.position.set(0, 0, 0);
    this.whole.rotation.set(0, 0, 0);
    this.whole.updateMatrixWorld(true);
    this.inv.copy(this.whole.matrixWorld).invert();
    this.box.makeEmpty();
    let n = 0;
    for (const m of this.fig.mallas) {
      if (m.scale.x < 1e-4) continue;
      this.mm.multiplyMatrices(this.inv, m.matrixWorld);
      for (const p of puntosDe(m)) {
        this.box.expandByPoint(this.v.copy(p).applyMatrix4(this.mm));
        this.pts[n * 3] = this.v.x;
        this.pts[n * 3 + 1] = this.v.y;
        this.pts[n * 3 + 2] = this.v.z;
        n++;
      }
    }
    this.npts = n;
    return this.box;
  }

  /** The look at a moment of the egg's clock `k` and time `t` (s). */
  update(k: number, t: number): PulpoLook {
    const p = pulpoAt(k);
    const pr = proporciones(p.dias);
    // Its proportions (only when they change: every frame in the egg, once out).
    if (p.dias !== this.dias) {
      this.fig.remodelar(esqueletoPulpo(pr));
      this.dias = p.dias;
    }
    const ml = this.u * ML_NEWBORN * pr.ml;
    this.fig.root.scale.setScalar(ml);
    this.fig.aplicar(posePulpo({ brazos: p.jet > 0 ? "chorro" : "plegados", t, curva: p.curl, respira: Math.max(p.beat, p.jet), chorro: p.jet, onda: 0.4 + 0.6 * p.jet }));
    this.fig.root.visible = p.body;
    // Skin: clear at first, its chromatophores colour it (blue-green, Berón 2026-11-22); the eyes darken (stage XI).
    const appear = Math.min(1, k / 0.01);
    const skin = this.mats["piel"]!;
    skin.color.set(0xdff4f0).lerp(new THREE.Color(PULPO.paleta["piel"]!), p.chromato);
    skin.opacity = (0.55 + 0.4 * p.chromato) * appear;
    this.mats["membrana"]!.color.set(0xdff4f0).lerp(new THREE.Color(PULPO.paleta["membrana"]!), p.chromato);
    this.mats["ojo"]!.color.set(0xe8f4f4).lerp(new THREE.Color(PULPO.paleta["ojo"]!), p.eyeDark);
    this.mats["pupila"]!.color.set(0xe8f4f4).lerp(new THREE.Color(PULPO.paleta["pupila"]!), p.eyeDark);
    for (const [key, m] of Object.entries(this.mats)) if (key !== "piel") m.opacity = appear;
    // Laid out in the egg from its own blocks (whole's frame, mantle up before the turn): its mantle at the stalk end and
    // the yolk under its arms; centred while it turns; moved towards the centre as far as needed so that every block
    // (and the yolk) stays inside the chorion, the egg narrowing at its ends.
    const top = this.A * (1 - MARGIN);
    const b = p.body ? this.boxNow() : ((this.npts = 0), this.box.makeEmpty());
    const bodyLen = p.body ? b.max.y - b.min.y : 0;
    const yl = Math.max(1e-3, Math.min(p.yolk * this.u, 2 * top - bodyLen));
    const cy0 = p.body ? b.min.y - yl / 2 + 0.06 * yl : top - yl / 2;
    const atStalk = p.body ? top - b.max.y : 0;
    const lowest = p.body ? Math.min(b.min.y, cy0 - yl / 2) : 0;
    const centred = p.body ? -(b.max.y + lowest) / 2 : 0;
    const target = atStalk + (centred - atStalk) * p.curl;
    let zoff = p.body ? (-(b.max.z + b.min.z) / 2) * p.curl : 0;
    const roomAt = (y: number): number => 2 * this.B * Math.sqrt(Math.max(0, 1 - (Math.min(Math.abs(y) + yl * 0.3, this.A) / this.A) ** 2)) * 0.94;
    const yw = Math.max(1e-3, Math.min(p.yolkW * this.u, yl, roomAt(cy0 + target)));
    const th = p.turn * Math.PI;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    const pts = this.pts;
    let n = this.npts;
    if (p.yolk > 0.005)
      for (const [x, y, z] of [[yw / 2, 0, 0], [-yw / 2, 0, 0], [0, yl / 2, 0], [0, -yl / 2, 0], [0, 0, yw / 2], [0, 0, -yw / 2]] as const) {
        pts[n * 3] = x;
        pts[n * 3 + 1] = cy0 + y;
        pts[n * 3 + 2] = z;
        n++;
      }
    // The farthest point out (≤ 1 inside) with the figure moved by (off, z): convex in both (each point's term is), so
    // the places that fit form one stretch whose ends move smoothly with k: no jumps from one frame to the next.
    const worst = (off: number, z0: number): number => {
      let w = 0;
      for (let i = 0; i < n; i++) {
        const x = pts[i * 3]!;
        const y = pts[i * 3 + 1]! + off;
        const z = pts[i * 3 + 2]! + z0;
        const e = (x / this.B) ** 2 + ((c * y - sn * z) / this.A) ** 2 + ((sn * y + c * z) / this.B) ** 2;
        if (e > w) w = e;
      }
      return w;
    };
    let off = target;
    if (p.body) {
      off = approach((o) => worst(o, zoff), target, -2 * top, 2 * top);
      if (worst(off, zoff) > FIT) {
        zoff = approach((z) => worst(off, z), zoff, zoff - this.B, zoff + this.B);
        off = approach((o) => worst(o, zoff), off, -2 * top, 2 * top);
      }
    }
    this.fig.root.position.set(0, off, zoff);
    const cy = cy0 + (p.body ? off : 0);
    this.yolk.scale.set(yw / 2, yl / 2, yw / 2);
    this.yolk.position.set(0, cy, zoff);
    this.yolk.visible = p.yolk > 0.005;
    // The blastodisc: a flattened cap on the yolk, moving from the free end (down) to the stalk end (first reversal).
    this.cap.visible = p.cap > 0.001;
    const capR = (p.cap * this.u) / 2;
    const ang = Math.PI - p.capPole;
    this.cap.position.set(0, cy + Math.cos(ang) * (yl / 2), Math.sin(ang) * (yw / 2));
    this.cap.rotation.x = -p.capPole;
    this.cap.scale.set(capR, capR * 0.18, capR);
    // The second reversal: it turns over round its centre.
    this.whole.rotation.x = th;
    // Hatching, mantle first, out of the free end (down); then down by jet to the nozzle and through it into the sea.
    // Turned over, a point at height y of whole's frame is at −y in the egg's: the mouth at −off, the arm tips at −(min + off).
    const mouthIn = -off;
    const outBy = p.body ? this.A * 1.02 - (b.min.y + off) : 0;
    const mouthOut = mouthIn - outBy;
    const nozzleRel = NOZZLE_Y - this.g.position.y;
    const seaRel = NACE.y - this.g.position.y;
    const mouth = p.down <= 0 ? mouthIn - outBy * p.out : p.nozzle <= 0 ? mouthOut + (nozzleRel - mouthOut) * p.down : nozzleRel + (seaRel - nozzleRel) * p.nozzle;
    // From the egg (on the axis since T40; beside the octopus' bed in T39) over to the nozzle's axis as it swims down to it.
    const toAxis = p.down * p.down * (3 - 2 * p.down);
    this.whole.position.set((GLOBE.x - this.g.position.x) * toAxis, mouth - mouthIn, (GLOBE.z - this.g.position.z) * toAxis);
    // Into the nozzle it would squeeze (only its beak is hard); since T39 the nozzle is wider than it, so it does not.
    const squeeze = Math.min(1, GLOBE.neckWide / (0.45 * this.u));
    const s = 1 - (1 - squeeze) * Math.max(0, Math.min(1, (p.down - 0.75) / 0.25));
    this.whole.scale.set(s, 1, s);
    this.whole.visible = p.nozzle < 1;
    // The chorion: whole until hatching, then the empty shell fades; a new egg fades in.
    this.shellM.opacity = 0.16 * p.chorion * appear;
    // (The chorion stays drawn, clear, even when gone: its onBeforeRender drives the octopus every frame.)
    this.stalk.visible = p.chorion > 0.001;
    this.yolkM.opacity = 0.97 * appear;
    this.capM.opacity = 0.95 * appear;
    return p;
  }

  /** The mouth's world position (for the hand-over to the sea and the tests). */
  mouth(): THREE.Vector3 {
    this.g.updateMatrixWorld(true);
    return this.fig.root.getWorldPosition(new THREE.Vector3());
  }
}
