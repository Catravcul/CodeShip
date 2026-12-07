import * as THREE from "three";
import { BEE_EGG, BEE_LIFE, CELL, LARVA, beeAt, larvaShape, type BeeLook } from "@modules/aerial-sanctuary/domain/abeja";
import type { PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";

/**
 * The bee's cell drawn (docs/design/pupa-abeja.md): under the hollow pyramid's apex a giant worker cell of wax hangs
 * from its wax stalk, mouth down, translucent (its six walls a clear tube with their edges drawn), with the Asian
 * honeybee worker inside from egg to adult (domain/abeja.ts): egg, embryo, larva, prepupa, pupa, adult, every part a
 * box of one instanced mesh (one draw call), posed each frame from the look of that moment; its wax cap seals it from
 * day 8, and the adult chews through it, crawls out downwards and flies down to her perch on the island, where she
 * lives on as a member (s3-abeja.ts draws her from then). About six draw calls.
 */
const BEE_BOXES = 96;

/** Eye colour of the pupa, by stage (white, pink, purple, brown: Jay 1962). */
const EYE = [0xf2eee4, 0xe8a8b8, 0x8a4a8a, 0x4a2a1a].map((c) => new THREE.Color(c));
const PEARL = new THREE.Color(0xf4f0e4);
const DARK = new THREE.Color(0x2a1c10);
const BAND = new THREE.Color(0x9a6a28);
const LARVA_HEAD = new THREE.Color(0xeadcb0);
const Z = new THREE.Vector3(0, 0, 1);
const AX = new THREE.Vector3();
const AY = new THREE.Vector3();

export class BeePupaView {
  readonly root = new THREE.Group();
  private readonly bee: THREE.InstancedMesh;
  private readonly cap: THREE.Mesh;
  private n = 0;
  /** The cell's frame: its bottom's middle (up, under the stalk), axis +z to its mouth (down), in world m. */
  private readonly cell = new THREE.Matrix4();
  private readonly M = new THREE.Matrix4();
  private readonly P = new THREE.Matrix4();
  private readonly R = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly c = new THREE.Color();
  /** The adult's length here, m (the cell's depth over CELL.depth). */
  private readonly L: number;

  constructor(private readonly p: PupaPlan) {
    this.L = p.cell.beeLength;
    this.root.name = "pupa-abeja";
    const L = this.L;
    const w = CELL.width * L;
    const d = CELL.depth * L;
    const r = w / Math.sqrt(3);
    // The cell hangs: its axis (+z in its frame) down, its bottom up under the stalk, its mouth down.
    const C = p.cell;
    this.e.set(Math.PI / 2, 0, 0);
    this.q.setFromEuler(this.e);
    this.cell.compose(new THREE.Vector3(C.x, C.top, C.z), this.q, new THREE.Vector3(1, 1, 1));
    const tube = new THREE.CylinderGeometry(r, r, d, 6, 1, true).rotateX(Math.PI / 2).rotateZ(Math.PI / 6).translate(0, 0, d / 2);
    const own = new THREE.Mesh(tube, new THREE.MeshStandardMaterial({ color: 0xd89a30, roughness: 0.4, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
    own.applyMatrix4(this.cell);
    own.name = "pupa-abeja-celda";
    own.renderOrder = 4;
    this.root.add(own);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(tube), new THREE.LineBasicMaterial({ color: 0xa07a28 }));
    edges.applyMatrix4(this.cell);
    edges.name = "pupa-abeja-aristas";
    this.root.add(edges);
    // Its wax stalk up to the apex (as a queen cell hangs from its comb), wider where it meets the roof, and the
    // cell's floor (the rhombi of a real cell: flat here) closing its top.
    const wax = new THREE.MeshStandardMaterial({ color: 0xc89a40, roughness: 0.7, flatShading: true });
    const stalkH = C.apexY - C.top;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.3, stalkH, 6).rotateY(Math.PI / 6), wax);
    stalk.position.set(C.x, C.top + stalkH / 2, C.z);
    stalk.name = "pupa-abeja-pie";
    this.root.add(stalk);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.6, 6).rotateY(Math.PI / 6), wax);
    floor.position.set(C.x, C.top + 0.3, C.z);
    floor.name = "pupa-abeja-fondo";
    this.root.add(floor);
    // The wax cap (slightly domed in a worker's cell: a flat hexagon here), translucent so the pupa shows through.
    this.cap = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.2, 6).rotateX(Math.PI / 2).rotateZ(Math.PI / 6), new THREE.MeshStandardMaterial({ color: 0xd8b058, roughness: 0.8, transparent: true, opacity: 0.55, depthWrite: false }));
    this.cap.name = "pupa-abeja-operculo";
    this.cap.matrixAutoUpdate = false;
    this.root.add(this.cap);
    // The bee (egg, larva, pupa, adult): boxes posed each frame.
    this.bee = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }), BEE_BOXES);
    this.bee.name = "pupa-abeja-abeja";
    this.bee.frustumCulled = false;
    this.bee.setColorAt(0, PEARL);
    this.root.add(this.bee);
  }

  /** One box in the cell's frame (adult lengths: `u` along the axis from the bottom, `v` up, `w` across), rotated. */
  private box(frame: THREE.Matrix4, u: number, v: number, w: number, su: number, sv: number, sw: number, color: THREE.Color, rx = 0, ry = 0, rz = 0): void {
    if (this.n >= BEE_BOXES) return;
    const L = this.L;
    this.e.set(rx, ry, rz);
    this.q.setFromEuler(this.e);
    this.P.compose(this.v.set(w * L, v * L, u * L), this.q, this.s.set(Math.max(1e-3, sw * L), Math.max(1e-3, sv * L), Math.max(1e-3, su * L)));
    this.M.multiplyMatrices(frame, this.P);
    this.bee.setMatrixAt(this.n, this.M);
    this.bee.setColorAt(this.n, color);
    this.n++;
  }

  /** One segment in the cell's frame (adult lengths), its long side (`su`) along `dir` (in the frame's w, v, u). */
  private seg(u: number, v: number, w: number, dir: THREE.Vector3, su: number, sv: number, color: THREE.Color): void {
    if (this.n >= BEE_BOXES) return;
    const L = this.L;
    // Square across, one side flat on the cell's floor while curled (so it sits on it, not into it).
    const ax = (Math.abs(dir.z) < 0.99 ? AX.copy(Z) : AX.set(1, 0, 0)).cross(dir).normalize();
    const ay = AY.crossVectors(dir, ax);
    this.q.setFromRotationMatrix(this.R.makeBasis(ax, ay, dir));
    this.P.compose(this.v.set(w * L, v * L, u * L), this.q, this.s.set(Math.max(1e-3, sv * L), Math.max(1e-3, sv * L), Math.max(1e-3, su * L)));
    this.M.multiplyMatrices(this.cell, this.P);
    this.bee.setMatrixAt(this.n, this.M);
    this.bee.setColorAt(this.n, color);
    this.n++;
  }

  /** Each frame: the bee at its moment `k` (domain/abeja.ts), `t` real seconds (wingbeats, breathing). */
  update(k: number, t: number): BeeLook {
    const p = beeAt(k);
    this.n = 0;
    // Landed on her perch, she is a member (s3-abeja.ts draws her): the cell is empty until the next egg.
    if (k >= BEE_LIFE.landed) {
      this.cap.visible = false;
      this.bee.count = 0;
      return p;
    }
    const F = this.cell;
    // The egg: standing on the cell's bottom, leaning and lying down (on its side, not into the floor); inside it the embryo shows through the chorion.
    if (p.egg > 0.01) {
      const len = BEE_EGG.length;
      const wid = BEE_EGG.width * p.egg;
      const frame = new THREE.Matrix4().multiplyMatrices(F, new THREE.Matrix4().makeTranslation(0, 0, Math.sin(p.lean) * wid * 0.62 * this.L)).multiply(new THREE.Matrix4().makeRotationX(p.lean));
      const S = 7;
      for (let i = 0; i < S; i++) {
        const s = (i + 0.5) / S;
        const prof = Math.sin(Math.PI * (0.08 + 0.84 * s)) * (s > 0.5 ? 1 : 0.9);
        // The blastoderm a little opaquer; the germ band a darker strip; the segments its rings.
        this.c.copy(PEARL).lerp(new THREE.Color(0xe8dcc0), 0.5 * p.blastoderm);
        this.box(frame, s * len, 0, 0, len / S, wid * prof, wid * prof, this.c);
      }
      if (p.band > 0) this.box(frame, len * 0.5, -wid * 0.42, 0, len * 0.8 * p.band, wid * 0.2, wid * 0.55, new THREE.Color(0xcab48a));
      const segs = Math.round(p.segments);
      for (let i = 0; i < segs; i++) this.box(frame, len * (0.12 + (0.76 * (i + 0.5)) / 14), -wid * 0.47, 0, len * 0.018, wid * 0.14, wid * 0.62, new THREE.Color(0xa89068));
      if (p.buds > 0) for (let i = 0; i < 4; i++) this.box(frame, len * (0.8 - i * 0.05), -wid * 0.55, (i % 2 ? 1 : -1) * wid * 0.2, len * 0.03 * p.buds, wid * 0.12 * p.buds, wid * 0.1, new THREE.Color(0xb89a70));
    }
    // The royal jelly the nurses lay under the young larva.
    if (p.jelly > 0.01) this.box(F, 0.003, 0, 0, 0.004, CELL.width * 0.45 * p.jelly, CELL.width * 0.45 * p.jelly, new THREE.Color(0xf2d878));
    // The larva: a segmented C lying on the cell's bottom (in the floor's plane), as wide as it has grown; capped, it
    // uncoils and stands up along the axis, head to the cap (the prepupa), and thins away as the pupa forms in it.
    if (p.thick > 0.002 && p.larva > 0.005) {
      const N = LARVA.segments;
      const { ring, thick } = larvaShape(p);
      const len = p.larva;
      const lift = thick / 2 + 0.005;
      const dir = new THREE.Vector3();
      for (let i = 0; i < N; i++) {
        const s = (i + 0.5) / N;
        // Round the C from its tail (i 0) to its head (the last), which lies by the tail, nearly closing the ring.
        const a = s * Math.PI * 2 * LARVA.arc;
        const c = p.curl;
        const along = 0.005 + s * len;
        const v = Math.sin(a) * ring * c;
        const w = Math.cos(a) * ring * c;
        dir.set(-Math.sin(a) * c, Math.cos(a) * c, 1 - c);
        if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
        dir.normalize();
        const taper = i === N - 1 ? 0.62 : 0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, s * 1.15));
        // Its segments breathe a little (it is alive); a gap between them shows the rings.
        const b = 1 + 0.03 * Math.sin(t * 2 + i);
        // Curled, each ring is as long as the C's outer edge round it (its inner edge overlaps, inside the body); straight, a little gap.
        const su = (len / N) * (0.88 + c * (thick / 2 / Math.max(1e-6, ring)) * 0.95);
        const sv = thick * taper * b;
        // Never into the floor, however it leans as it uncoils.
        const u = Math.max(lift * c + along * (1 - c), (su / 2) * Math.abs(dir.z) + (sv / 2) * Math.sqrt(Math.max(0, 1 - dir.z * dir.z)) + 0.005);
        this.seg(u, v, w, dir, su, sv, i === N - 1 ? LARVA_HEAD : i % 2 ? PEARL : this.c.set(0xece6d6));
      }
    }
    // The pupa and the adult: head to the cap; the eyes darken, then the thorax, then the rest.
    if (p.bee > 0.005) this.drawBee(p, t);
    // The cap.
    const cap = p.cap;
    this.cap.visible = cap > 0.01;
    if (this.cap.visible) this.cap.matrix.multiplyMatrices(F, new THREE.Matrix4().compose(this.v.set(0, 0, CELL.depth * this.L), this.q.identity(), this.s.set(cap, cap, 1)));
    this.bee.count = this.n;
    this.bee.instanceMatrix.needsUpdate = true;
    if (this.bee.instanceColor) this.bee.instanceColor.needsUpdate = true;
    return p;
  }

  private drawBee(p: BeeLook, t: number): void {
    const k = p.bee;
    // In the cell (its head at the cap), crawling out of its mouth downwards, or flying down to her perch.
    let frame = this.cell;
    if (p.out > 0 && p.fly <= 0) frame = new THREE.Matrix4().multiplyMatrices(this.cell, new THREE.Matrix4().makeTranslation(0, 0, p.out * (CELL.depth + 0.1) * this.L));
    else if (p.fly > 0) frame = this.flight(p.fly);
    const cut = new THREE.Color().copy(PEARL).lerp(DARK, p.body);
    const tho = new THREE.Color().copy(PEARL).lerp(new THREE.Color(0x3a2814), p.thorax);
    const eye = this.eyeColor(p.eyes);
    // The pupa forms inside the thinning prepupa: as long as it at once, filling out across.
    const s = 0.98;
    const x = k;
    const u0 = 0.04;
    const bx = (u: number, v: number, w: number, su: number, sv: number, sw: number, color: THREE.Color, rx = 0, ry = 0, rz = 0) => this.box(frame, u, v * x, w * x, su, sv * x, sw * x, color, rx, ry, rz);
    // Abdomen (6 tergites banded when dark), thorax, head with its compound eyes, antennae, legs, wings.
    for (let i = 0; i < 6; i++) {
      const band = new THREE.Color().copy(PEARL).lerp(i % 2 ? BAND : DARK, p.body);
      const w = 0.2 * Math.sin(Math.PI * (0.25 + (0.75 * (i + 0.5)) / 6)) + 0.07;
      bx(u0 + (0.07 + i * 0.075) * s, 0, 0, 0.08 * s, w * s, w * 1.05 * s, band);
    }
    bx(u0 + 0.58 * s, 0.01 * s, 0, 0.22 * s, 0.2 * s, 0.22 * s, tho);
    bx(u0 + 0.78 * s, 0, 0, 0.13 * s, 0.17 * s, 0.2 * s, cut);
    for (const side of [-1, 1]) {
      bx(u0 + 0.79 * s, 0.02 * s, side * 0.1 * s, 0.1 * s, 0.12 * s, 0.035 * s, eye);
      bx(u0 + 0.9 * s, 0.07 * s, side * 0.04 * s, 0.16 * s, 0.015 * s, 0.015 * s, cut, -0.5, side * 0.3, 0);
      // Legs: folded under the pupa, out on the adult.
      for (let j = 0; j < 3; j++) {
        const spread = p.out > 0 ? 0.6 : 0.1;
        bx(u0 + (0.5 + j * 0.08) * s, -0.11 * s, side * (0.08 + spread * 0.1) * s, 0.025 * s, 0.025 * s, (0.14 + spread * 0.1) * s, cut, 0, 0, side * (0.3 + spread));
      }
      // Wing pads on the pupa, wings on the adult (beating ~230 times a second in reality: a blur here).
      const wing = p.wings;
      const beat = p.fly > 0 && p.fly < 1 ? Math.sin(t * 60) * 0.7 : 0;
      bx(u0 + (0.5 - 0.15 * wing) * s, 0.12 * s, side * (0.08 + 0.18 * wing) * s, (0.12 + 0.3 * wing) * s, 0.008 * s, (0.08 + 0.2 * wing) * s, this.c.set(0xd8dce0).lerp(new THREE.Color(0xf6f8fa), wing), 0, side * 0.15 * wing, side * (0.1 + beat));
    }
  }

  /**
   * Her frame flying down (0 under the cell's mouth, head down … 1 standing on her perch): a wide spiral round the
   * hall's middle, levelling out as she leaves the cell, her body's centre at her middle.
   */
  private flight(f: number): THREE.Matrix4 {
    const P = this.p;
    const C = P.cell;
    const L = this.L;
    const y0 = C.top - (CELL.depth + 0.6) * L;
    const y1 = P.galleryY + 0.2 * L;
    const turns = 1.5;
    const ang = f * turns * Math.PI * 2;
    const R = Math.sin(Math.PI * f) * (C.r + 2 * L);
    const pos = new THREE.Vector3(P.x + Math.sin(ang) * R, y0 + (y1 - y0) * f, P.z + Math.cos(ang) * R);
    const yaw = ang + Math.PI / 2;
    const level = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
    const down = level.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
    const q = down.slerp(level, Math.min(1, f / 0.08));
    return new THREE.Matrix4().compose(pos, q, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.5 * L));
  }

  private eyeColor(x: number): THREE.Color {
    const f = Math.max(0, Math.min(0.999, x)) * (EYE.length - 1);
    const i = Math.floor(f);
    return new THREE.Color().copy(EYE[i]!).lerp(EYE[i + 1]!, f - i);
  }
}
