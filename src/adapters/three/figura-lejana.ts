import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A FIGURE FAR OFF, IN ONE DRAW CALL (T17, docs/design/rendimiento-nave.md): a person of cubes is some twenty meshes
 * (head, hair, eyes, arms, legs, clothes…), twenty draw calls each frame. Far from the camera, where she is a few
 * pixels tall, the same parts merged into one mesh in the pose she was baked in (standing), each part its material's
 * colour, are drawn instead: one call. Near, the jointed figure as always.
 */

/** The meshes under `root` merged in `frame`'s space (its children's world matrices, relative), coloured by their material; its see-through parts only with `translucidas` (solid then). */
export function bakeFigure(root: THREE.Object3D, frame: THREE.Object3D = root, translucidas = false): THREE.BufferGeometry | undefined {
  frame.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(frame.matrixWorld).invert();
  const geos: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || !visibleUpTo(mesh, root)) return;
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial | undefined;
    if (!mat || (mat.transparent && !translucidas) || !mesh.geometry.attributes.position) return;
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "color") g.deleteAttribute(k);
    // (Its face's expressions are not: with them the parts could not be merged.)
    g.morphAttributes = {};
    g.morphTargetsRelative = false;
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position!.count;
    const base = mat.color ?? new THREE.Color(1, 1, 1);
    const own = mat.vertexColors ? (g.attributes.color as THREE.BufferAttribute | undefined) : undefined;
    const cs = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      cs[i * 3] = base.r * (own ? own.getX(i) : 1);
      cs[i * 3 + 1] = base.g * (own ? own.getY(i) : 1);
      cs[i * 3 + 2] = base.b * (own ? own.getZ(i) : 1);
    }
    g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    g.applyMatrix4(m.multiplyMatrices(inv, mesh.matrixWorld));
    geos.push(g);
  });
  if (!geos.length) return undefined;
  const out = mergeGeometries(geos);
  for (const g of geos) g.dispose();
  return out ?? undefined;
}

function visibleUpTo(o: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) if (!p.visible) return false;
  return root.visible;
}

let farMat: THREE.MeshStandardMaterial | undefined;
/** The merged figures' material: their parts' colours, both faces (hair and skirts are drawn from both sides). */
export function figureFarMaterial(): THREE.MeshStandardMaterial {
  return (farMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }));
}

/** How far from the camera a figure is drawn merged, m (a person 1,7 m tall is then ~15 px on a phone). */
export const FIGURE_FAR_M = 150;

/** A jointed figure and its merged double: `update(camera)` shows the one for its distance. */
export class FarFigure {
  readonly far?: THREE.Mesh;
  private isFar = false;
  /** `fig` the jointed figure (its root), `holder` what moves it (the merged double goes in it, in `fig`'s place). */
  constructor(
    private readonly fig: THREE.Object3D,
    private readonly holder: THREE.Object3D,
  ) {
    const g = bakeFigure(fig, holder);
    if (!g) return;
    this.far = new THREE.Mesh(g, figureFarMaterial());
    this.far.name = "figura-lejana";
    this.far.visible = false;
    holder.add(this.far);
  }

  /** Near the camera (`cam`) the jointed figure, far its merged double (`at`: where the figure is, world m). */
  update(cam: THREE.Vector3, at: THREE.Vector3): void {
    if (!this.far) return;
    const far = at.distanceToSquared(cam) > FIGURE_FAR_M * FIGURE_FAR_M;
    if (far === this.isFar) return;
    this.isFar = far;
    this.fig.visible = !far;
    this.far.visible = far;
  }
}
