import * as THREE from "three";
import { BEE_EGG, BEE_LIFE, CELL, LARVA, beeAt, larvaShape, type BeeLook } from "@modules/aerial-sanctuary/domain/abeja";
import { ESFERA_ABEJA, PANAL, bajadaAbeja, esferaAbeja, type CeldaPlan, type PanalPlan, type PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";

/**
 * The bee's comb drawn (docs/design/pupa-abeja.md; T25, D3: «un panal real, semitransparente para ver el desarrollo
 * dentro»): at the hall's middle, 90 m over the lake (D13), a comb of wax floats (rising and sinking a little), its two
 * faces of hexagonal cells (two vertical walls, tilted up 13°: data/pupa-abeja.ts), its south face to the gates. In the
 * middle of that face, the brood cell, with the Asian honeybee worker inside from egg to adult (domain/abeja.ts): egg,
 * embryo, larva, prepupa, pupa, adult, every part a box of one instanced mesh, posed each frame from the look of that
 * moment; its wax cap seals it from day 8 (translucent, so she shows through), and the adult chews through it, crawls
 * out and flies round the comb to her trunk, where she lives on as a member (s3-abeja.ts draws her from then).
 *
 * Cheap (5 draw calls, ~4 400 triangles): every cell's walls and base are ONE instanced mesh of a sheared hexagonal tube,
 * translucent wax (blended, no depth writes, front faces only: each wall two cells share is drawn once, from the side
 * one sees it; no sorting, all one colour); the cells' rims (opaque, so the lattice reads from the gates), and what the
 * cells keep (honey, pollen, the honey's white caps) with their opaque bottoms (but the brood cell's column, seen
 * through) are two more opaque instanced meshes; then the bee and her cap.
 *
 * D55 (T57): without the comb (data/pupa-abeja.ts PANAL.activo), only the bee and her cap are drawn, in her cell inside the
 * black hole (its shadow, an opaque black ball, hides her: s3-centro-galactico.ts); at birth she comes out of it and
 * flies to her place on the hall's wall (bajadaAbeja). 2 draw calls.
 *
 * D120 (T94): in sanctuary 3's kingdom, her cell in the middle of a whitish translucent sphere (data/pupa-abeja.ts
 * ESFERA_ABEJA), both seen through, so every stage shows; at birth she flies out through it. 5 draw calls.
 */
/** How it floats: up and down by this much, m, once every this many seconds (ours). */
const FLOAT = { m: 1.2, s: 14 };
const BEE_BOXES = 96;
/** The wax (fresh comb is pale yellow; it darkens with use: Hepburn 1986), its rims, honey, its caps (Winston 1987). */
const WAX = { pared: 0xe6c470, borde: 0xd2a650, fondo: 0xc89a48, miel: 0xc8841a, tapa: 0xf2e8c8, opacidad: 0.3 } as const;
/** A cell's base, m thick (drawn opaque on the midrib). */
const BASE_M = 0.6;
/** A rim's width inside its cell and its depth, m (a cell's rim is thickened wax, its «coping»: Hepburn 1986; ours). */
const RIM = { ancho: 2.2, hondo: 3 } as const;
/** How full: honey to near the mouth, pollen packed in the bottom third (Winston 1987); the honey's cap, m thick. */
const FILL = { miel: 0.9, polen: 0.35, tapa: 1.2 } as const;

/** Eye colour of the pupa, by stage (white, pink, purple, brown: Jay 1962). */
const EYE = [0xf2eee4, 0xe8a8b8, 0x8a4a8a, 0x4a2a1a].map((c) => new THREE.Color(c));
const PEARL = new THREE.Color(0xf4f0e4);
const DARK = new THREE.Color(0x2a1c10);
const BAND = new THREE.Color(0x9a6a28);
const LARVA_HEAD = new THREE.Color(0xeadcb0);
const Z = new THREE.Vector3(0, 0, 1);
const AX = new THREE.Vector3();
const AY = new THREE.Vector3();

/** The corners of a hexagon of corner radius 1 with a corner up (so two of its walls are vertical). */
const HEX = Array.from({ length: 6 }, (_, k) => [Math.cos(Math.PI / 2 + (k * Math.PI) / 3), Math.sin(Math.PI / 2 + (k * Math.PI) / 3)] as const);

/** Flat triangles (each with its own normal) from a list of quads/triangles of [x, y, z] points, wound counter-clockwise. */
function flat(polys: readonly (readonly (readonly [number, number, number])[])[]): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const p of polys) for (let i = 1; i + 1 < p.length; i++) pos.push(...p[0]!, ...p[i]!, ...p[i + 1]!);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** A cell's six walls (normals out) and its base (normal in, towards its mouth): radius 1, from its base (z 0) to its mouth (z 1). */
export function cellTube(): THREE.BufferGeometry {
  const polys: [number, number, number][][] = [];
  for (let k = 0; k < 6; k++) {
    const [ax, ay] = HEX[k]!;
    const [bx, by] = HEX[(k + 1) % 6]!;
    polys.push([[ax, ay, 0], [bx, by, 0], [bx, by, 1], [ax, ay, 1]]);
  }
  polys.push(HEX.map(([x, y]) => [x, y, 0] as [number, number, number]));
  return flat(polys);
}
/** A rim at the mouth: the front of a ring from radius 1 in by `w`, `d` deep (both shares of the cell), and its inner side. */
export function rimRing(w: number, d: number): THREE.BufferGeometry {
  const polys: [number, number, number][][] = [];
  const i = 1 - w;
  for (let k = 0; k < 6; k++) {
    const [ax, ay] = HEX[k]!;
    const [bx, by] = HEX[(k + 1) % 6]!;
    polys.push([[ax, ay, 1], [bx, by, 1], [bx * i, by * i, 1], [ax * i, ay * i, 1]]);
    polys.push([[ax * i, ay * i, 1 - d], [ax * i, ay * i, 1], [bx * i, by * i, 1], [bx * i, by * i, 1 - d]]);
  }
  return flat(polys);
}
/** A closed hexagonal prism, radius 1, z 0 to 1 (honey, pollen, caps). */
export function hexPrism(): THREE.BufferGeometry {
  const polys: [number, number, number][][] = [];
  for (let k = 0; k < 6; k++) {
    const [ax, ay] = HEX[k]!;
    const [bx, by] = HEX[(k + 1) % 6]!;
    polys.push([[ax, ay, 0], [bx, by, 0], [bx, by, 1], [ax, ay, 1]]);
  }
  polys.push(HEX.map(([x, y]) => [x, y, 1] as [number, number, number]));
  polys.push([...HEX].reverse().map(([x, y]) => [x, y, 0] as [number, number, number]));
  return flat(polys);
}

/**
 * A cell's frame in the comb: its base's middle on the midrib, its axis (+z) to its mouth (south or north), tilted up by
 * shearing (its base and mouth stay in the comb's vertical planes, as in a real comb), in world m.
 */
export function cellFrame(P: PanalPlan, c: { readonly cara: -1 | 1; readonly x: number; readonly y: number }, out = new THREE.Matrix4()): THREE.Matrix4 {
  const lift = P.h * Math.tan(P.tilt);
  const T = new THREE.Matrix4().makeTranslation(c.x, c.y - lift / 2, P.z + (c.cara * PANAL.septo) / 2);
  const R = new THREE.Matrix4().makeRotationY(c.cara < 0 ? Math.PI : 0);
  const S = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, Math.tan(P.tilt), 0, 0, 0, 1, 0, 0, 0, 0, 1);
  return out.multiplyMatrices(T, R).multiply(S);
}

/** Which way the cell's mouth looks on the plan (its axis `eje` when it has one: D120's sphere looks to the crown of Ciencias). */
const yawCelda = (c: CeldaPlan): number => (c.eje && Math.hypot(c.eje.x, c.eje.z) > 1e-6 ? Math.atan2(c.eje.x, c.eje.z) : c.nz < 0 ? Math.PI : 0);
/** The brood cell's frame in the black hole (D55) or her sphere (D120): its base's middle, its axis (+z) along `eje` to its mouth, world m. */
export function celdaEnAgujeroFrame(c: CeldaPlan, out = new THREE.Matrix4()): THREE.Matrix4 {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-c.tilt, yawCelda(c), 0, "YXZ"));
  return out.compose(new THREE.Vector3(c.x, c.y, c.z), q, new THREE.Vector3(1, 1, 1));
}

/**
 * D120: the sphere's milky mist (data/pupa-abeja.ts ESFERA_ABEJA): whitish, thin where one looks straight through it
 * (its middle, where the cell is) and thicker towards its rim, as a soap bubble or a ball of mist reads (Fresnel; ours).
 */
function esferaLechosa(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(ESFERA_ABEJA.color) }, base: { value: ESFERA_ABEJA.opacidad * 0.6 }, borde: { value: 0.85 } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 color; uniform float base; uniform float borde; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(color, base + (borde - base) * f); }",
    transparent: true,
    depthWrite: false,
  });
}

export class BeePupaView {
  readonly root = new THREE.Group();
  private readonly bee: THREE.InstancedMesh;
  private readonly cap: THREE.Mesh;
  private n = 0;
  /** The brood cell's frame (sheared with the comb's tilt): its base's middle, axis +z to its mouth, in world m. */
  readonly cell = new THREE.Matrix4();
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

  /** `fin`: where her way out ends (T35: the trunk she rests on, T38; without it, her comb's face). */
  constructor(
    private readonly p: PupaPlan,
    private readonly fin: () => { readonly x: number; readonly y: number; readonly z: number } | undefined = () => undefined,
  ) {
    this.L = p.cell.beeLength;
    this.root.name = "pupa-abeja";
    const Pn = p.panal;
    if (Pn) {
      const cells = Pn.celdas;
      const scale = (sx: number, sy: number, sz: number) => new THREE.Matrix4().makeScale(sx, sy, sz);
      const at = (z: number) => new THREE.Matrix4().makeTranslation(0, 0, z);
      const F = new THREE.Matrix4();
      // Every cell's walls and base: one translucent instanced mesh.
      const walls = new THREE.InstancedMesh(cellTube(), new THREE.MeshStandardMaterial({ color: WAX.pared, roughness: 0.45, transparent: true, opacity: WAX.opacidad, depthWrite: false }), cells.length);
      walls.name = "panal-paredes";
      walls.renderOrder = 4;
      // Their rims, opaque: the lattice one sees from the gates.
      const rims = new THREE.InstancedMesh(rimRing(RIM.ancho / Pn.r, RIM.hondo / Pn.h), new THREE.MeshStandardMaterial({ color: WAX.borde, roughness: 0.7 }), cells.length);
      rims.name = "panal-bordes";
      cells.forEach((c, i) => {
        cellFrame(Pn, c, F);
        walls.setMatrixAt(i, this.M.multiplyMatrices(F, scale(Pn.r, Pn.r, Pn.h)));
        rims.setMatrixAt(i, this.M.multiplyMatrices(F, scale(Pn.r, Pn.r, Pn.h)));
      });
      // What they keep: honey and its white caps, pollen of its colours (the brood cell and the cleaned ones, nothing);
      // and their bases, opaque wax (one sees a cell's bottom, not through it), but for the brood cell and the one behind
      // it: through those two the bee shows from either face.
      const fill: { m: THREE.Matrix4; color: number }[] = [];
      const brood = cells.find((c) => c.contenido === "cria")!;
      for (const c of cells) {
        cellFrame(Pn, c, F);
        const ri = Pn.r - RIM.ancho;
        if (c.x !== brood.x || c.y !== brood.y) fill.push({ m: F.clone().multiply(scale(Pn.r, Pn.r, BASE_M)), color: WAX.fondo });
        if (c.contenido === "miel") fill.push({ m: F.clone().multiply(scale(ri, ri, FILL.miel * Pn.h)), color: WAX.miel });
        if (c.contenido === "polen") fill.push({ m: F.clone().multiply(scale(ri, ri, FILL.polen * Pn.h)), color: PANAL.polen[c.polen ?? 0]! });
        if (c.operculada) fill.push({ m: F.clone().multiply(at(Pn.h - RIM.hondo - FILL.tapa)).multiply(scale(ri, ri, FILL.tapa)), color: WAX.tapa });
      }
      const keep = new THREE.InstancedMesh(hexPrism(), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), Math.max(1, fill.length));
      keep.name = "panal-contenido";
      fill.forEach((f, i) => {
        keep.setMatrixAt(i, f.m);
        keep.setColorAt(i, this.c.set(f.color));
      });
      keep.count = fill.length;
      for (const m of [walls, rims, keep]) {
        m.instanceMatrix.needsUpdate = true;
        this.root.add(m);
      }
      // The brood cell (the middle of the south face).
      cellFrame(Pn, brood, this.cell);
    } else {
      // D55 (T57): no comb; the brood cell is in the black hole, turned (not sheared), hidden by its shadow.
      celdaEnAgujeroFrame(p.cell, this.cell);
      // D120 (T94): or in the middle of her milky sphere in the kingdom: the sphere (whitish, translucent, its front
      // faces only, no depth writes, so the cell and the bee show through it) and her one cell of translucent wax,
      // with its opaque rim (the cell's outline from afar).
      if (p.cell.cuna?.tipo === "esfera") {
        const E = esferaAbeja(this.L);
        const esfera = new THREE.Mesh(new THREE.SphereGeometry(E.r, 48, 32), esferaLechosa());
        esfera.name = "abeja-esfera";
        esfera.position.set(E.x, E.y, E.z);
        esfera.renderOrder = 6;
        const scale = new THREE.Matrix4().makeScale(p.cell.r, p.cell.r, p.cell.h);
        const pared = new THREE.Mesh(cellTube(), new THREE.MeshStandardMaterial({ color: WAX.pared, roughness: 0.45, transparent: true, opacity: WAX.opacidad, depthWrite: false, side: THREE.DoubleSide }));
        pared.name = "abeja-esfera-celda";
        pared.matrixAutoUpdate = false;
        pared.matrix.multiplyMatrices(this.cell, scale);
        pared.renderOrder = 4;
        const borde = new THREE.Mesh(rimRing(RIM.ancho / p.cell.r, RIM.hondo / p.cell.h), new THREE.MeshStandardMaterial({ color: WAX.borde, roughness: 0.7 }));
        borde.name = "abeja-esfera-borde";
        borde.matrixAutoUpdate = false;
        borde.matrix.copy(pared.matrix);
        this.root.add(esfera, pared, borde);
      }
    }
    const r = (CELL.width * this.L) / Math.sqrt(3);
    // The wax cap (slightly domed in a worker's cell: a flat hexagon here), translucent so the pupa shows through.
    const capGeo = hexPrism().translate(0, 0, -0.5).scale(r - RIM.ancho, r - RIM.ancho, 1.2);
    this.cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0xd8b058, roughness: 0.8, transparent: true, opacity: 0.5, depthWrite: false }));
    this.cap.name = "pupa-abeja-operculo";
    this.cap.matrixAutoUpdate = false;
    this.cap.renderOrder = 5;
    this.root.add(this.cap);
    // The bee (egg, larva, pupa, adult): boxes posed each frame.
    this.bee = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }), BEE_BOXES);
    this.bee.name = "pupa-abeja-abeja";
    this.bee.frustumCulled = false;
    this.bee.setColorAt(0, PEARL);
    this.root.add(this.bee);
  }

  /** T66 (D72): where the bee is now (world), for the cinematic of her birth; undefined while none is drawn. */
  dondeAbeja(out: THREE.Vector3): THREE.Vector3 | undefined {
    if (!this.bee.count) return undefined;
    // Drawn only if every parent is (in the other scene of the ship, it is not: no cinematic of what is not seen).
    let top: THREE.Object3D = this.bee;
    for (let o: THREE.Object3D | null = this.bee; o; o = o.parent) {
      if (!o.visible) return undefined;
      top = o;
    }
    if (!(top as THREE.Scene).isScene) return undefined;
    const m = new THREE.Matrix4();
    this.bee.getMatrixAt(0, m);
    out.setFromMatrixPosition(m);
    this.bee.updateWorldMatrix(true, false);
    return out.applyMatrix4(this.bee.matrixWorld);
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
    // Floating (the bee flying down rises and sinks with it: never more than FLOAT.m off her way).
    this.root.position.y = this.p.panal ? FLOAT.m * Math.sin((2 * Math.PI * t) / FLOAT.s) : 0;
    // Landed on her trunk, she is a member (s3-abeja.ts draws her): the cell is empty until the next egg.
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
    if (this.cap.visible) this.cap.matrix.multiplyMatrices(F, new THREE.Matrix4().compose(this.v.set(0, 0, CELL.depth * this.L - RIM.hondo / 2), this.q.identity(), this.s.set(cap, cap, 1)));
    this.bee.count = this.n;
    this.bee.instanceMatrix.needsUpdate = true;
    if (this.bee.instanceColor) this.bee.instanceColor.needsUpdate = true;
    return p;
  }

  private drawBee(p: BeeLook, t: number): void {
    const k = p.bee;
    // In the cell (its head at the cap), crawling out of its mouth, or flying round the comb to her trunk.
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
   * Her frame flying (0 just out of the cell's mouth, head along its axis … 1 at its end: her trunk, or her comb's face):
   * her way (data/pupa-abeja.ts bajadaAbeja, round the comb, clear of the colossal trees), levelling out as she leaves
   * the cell, her body's centre at her middle.
   */
  private flight(f: number): THREE.Matrix4 {
    const L = this.L;
    const w = bajadaAbeja(this.p, f, this.fin());
    const level = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, w.ang, 0));
    const C = this.p.cell;
    const out = new THREE.Quaternion().setFromEuler(new THREE.Euler(-C.tilt, this.p.panal ? (C.nz < 0 ? Math.PI : 0) : yawCelda(C), 0, "YXZ"));
    const q = out.slerp(level, Math.min(1, f / 0.08));
    return new THREE.Matrix4().compose(new THREE.Vector3(w.x, w.y, w.z), q, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.5 * L));
  }

  private eyeColor(x: number): THREE.Color {
    const f = Math.max(0, Math.min(0.999, x)) * (EYE.length - 1);
    const i = Math.floor(f);
    return new THREE.Color().copy(EYE[i]!).lerp(EYE[i + 1]!, f - i);
  }
}
