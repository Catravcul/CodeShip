import * as THREE from "three";
import { bodyPlan, gaitHz, jointAngle, type BodyKind, type BodyPart } from "@modules/sanctuary-one/domain/animal-body";
import type { ModelDef } from "@modules/sanctuary-one/data/catalog";

/**
 * The animals of a species drawn as jointed cube bodies (domain/animal-body.ts): one InstancedMesh per body part,
 * each copy posed every frame from its place, heading and the time of its gait. A herd of 30 is ~10 draw calls.
 */
/** What a herd needs of its model: sanctuary 1's catalogue entries, or sanctuary 3's biome species. */
export type HerdModel = Pick<ModelDef, "id" | "shape" | "size" | "color" | "category" | "group">;

export class AnimalHerd {
  readonly meshes: THREE.InstancedMesh[] = [];
  private readonly parts: readonly BodyPart[];
  private readonly size: THREE.Vector3;
  private readonly hz: number;
  /** One mesh for every part (`merged`): the part's colour per instance, one draw call per herd. */
  private readonly merged: boolean;
  private static readonly unit = new THREE.BoxGeometry(1, 1, 1);

  constructor(
    readonly d: HerdModel,
    readonly capacity: number,
    tint?: number,
    opts: { merged?: boolean } = {},
  ) {
    this.parts = bodyPlan(d.shape, d.id)!;
    this.size = new THREE.Vector3(d.size.x, d.size.y, d.size.z);
    this.hz = gaitHz(d.shape as BodyKind, Math.max(d.size.z, d.size.y));
    this.merged = !!opts.merged;
    if (this.merged) {
      const m = new THREE.InstancedMesh(AnimalHerd.unit, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 }), capacity * this.parts.length);
      const c = new THREE.Color();
      for (let i = 0; i < capacity; i++) this.parts.forEach((p, k) => m.setColorAt(i * this.parts.length + k, c.set(p.color ?? tint ?? d.color)));
      m.name = `animal-${d.id}`;
      // `parts`: copy i is instances i·parts … i·parts + parts − 1 (the journeys measure one animal: PX-51).
      m.userData = { category: d.category, group: d.group, model: d.id, parts: this.parts.length };
      m.frustumCulled = false;
      this.meshes.push(m);
      return;
    }
    const count = capacity;
    for (const p of this.parts) {
      const m = new THREE.InstancedMesh(AnimalHerd.unit, new THREE.MeshStandardMaterial({ color: p.color ?? tint ?? d.color, roughness: 0.9, metalness: 0 }), count);
      m.name = `animal-${d.id}-${p.name}`;
      m.userData = { category: d.category, group: d.group, model: d.id };
      m.frustumCulled = false;
      this.meshes.push(m);
    }
  }

  static has(d: HerdModel): boolean {
    return d.category === "animal" && !!bodyPlan(d.shape, d.id);
  }

  private static readonly B = new THREE.Matrix4();
  private static readonly J = new THREE.Matrix4();
  private static readonly M = new THREE.Matrix4();
  private static readonly q = new THREE.Quaternion();
  private static readonly v = new THREE.Vector3();
  private static readonly s = new THREE.Vector3();
  private static readonly axes = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };

  /** Pose copy `i`: at (x, y, z) heading `yaw`, `t` seconds into its gait, moving or resting; `scale` its size. */
  pose(i: number, x: number, y: number, z: number, yaw: number, t: number, moving: boolean, scale = 1): void {
    const { B, J, M, q, v, s, axes } = AnimalHerd;
    q.setFromAxisAngle(axes.y, yaw);
    B.compose(v.set(x, y, z), q, s.set(scale, scale, scale));
    const S = this.size;
    this.parts.forEach((p, k) => {
      // Body → joint → its swing → the cube about the joint.
      J.makeTranslation(p.pivot[0] * S.x, p.pivot[1] * S.y, p.pivot[2] * S.z);
      M.multiplyMatrices(B, J);
      const a = jointAngle(p, t, this.hz, moving);
      if (a) M.multiply(J.makeRotationAxis(axes[p.swing!.axis], a));
      M.multiply(J.makeTranslation(p.box[0] * S.x, p.box[1] * S.y, p.box[2] * S.z));
      M.multiply(J.makeScale(p.box[3] * S.x, p.box[4] * S.y, p.box[5] * S.z));
      if (this.merged) this.meshes[0]!.setMatrixAt(i * this.parts.length + k, M);
      else this.meshes[k]!.setMatrixAt(i, M);
    });
  }

  private mottled?: Float32Array;
  private static readonly worn = new THREE.Color(0x8a7458);
  private static readonly c = new THREE.Color();

  /**
   * Moult (merged herds): copy `i`'s coat `amount` (0–1) worn brown in patches, the new coat showing through (a
   * moulting gentoo or elephant seal); 0 gives it back its colours.
   */
  mottle(i: number, amount: number): void {
    const m = this.meshes[0];
    if (!this.merged || !m) return;
    this.mottled ??= new Float32Array(this.capacity);
    if (this.mottled[i] === amount) return;
    this.mottled[i] = amount;
    const { c, worn } = AnimalHerd;
    this.parts.forEach((p, k) => {
      c.set(p.color ?? this.d.color);
      // Feathers and fur come off in patches: some parts much, some little (a fixed pattern per copy).
      const patch = ((i * 7 + k * 13) % 5) / 4;
      if (amount > 0) c.lerp(worn, amount * (0.15 + 0.55 * patch));
      m.setColorAt(i * this.parts.length + k, c);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  /** Draw only the first `n` copies (none: no draw call at all). */
  show(n: number): void {
    const per = this.merged ? this.parts.length : 1;
    for (const m of this.meshes) {
      m.count = Math.min(n, this.capacity) * per;
      m.visible = n > 0;
    }
  }

  commit(): void {
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
  }
}
