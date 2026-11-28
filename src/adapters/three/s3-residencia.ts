import * as THREE from "three";
import type { WallResidencePlan } from "@modules/aerial-sanctuary/data/residencia-pared";
import { modelInstances } from "./s1-models";
import { textSign } from "./interior/sign";

/**
 * The residence on the hall's north wall (data/residencia-pared.ts, docs/design/gravedad-s3.md): its wooden board from
 * the shore to the roof and its rooms, sanctuary 1's residence rooms drawn by sanctuary 1's own code
 * (s1-models.ts `modelInstances`), each turned a quarter about x so that its up is the wall's normal (as she stands on
 * it with her gravity control), and its sign at the foot.
 */
export function buildWallResidence(p: WallResidencePlan): THREE.Group {
  const root = new THREE.Group();
  root.name = "residencia-pared";
  const b = p.board;
  const board = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0), new THREE.MeshStandardMaterial({ color: 0x9a6a40, roughness: 0.85 }));
  board.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
  board.name = "residencia-tablero";
  root.add(board);
  // The shortest turn from the world's up to the wall's normal (the gravity control's frame on it).
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(p.up.x, p.up.y, p.up.z));
  const by = new Map<string, THREE.Matrix4[]>();
  for (const r of p.rooms) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(r.origin.x, r.origin.y, r.origin.z), q, new THREE.Vector3(1, 1, 1));
    by.set(r.model, [...(by.get(r.model) ?? []), m]);
  }
  for (const [id, ms] of by) root.add(modelInstances(id, ms));
  const sign = textSign("Residencia de la tripulación");
  sign.scale.multiplyScalar(6);
  sign.position.set((b.x0 + b.x1) / 2, 6, b.z0 - 3);
  root.add(sign);
  const bed = textSign("Tu habitación");
  bed.scale.multiplyScalar(1.4);
  bed.position.set(p.bed.stand.x, p.bed.stand.y + 3.6, p.bed.stand.z - 2.2);
  root.add(bed);
  return root;
}
