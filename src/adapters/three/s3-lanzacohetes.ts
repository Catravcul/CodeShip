import * as THREE from "three";
import type { LanzacohetesPlan } from "@modules/aerial-sanctuary/data/lanzacohetes";
import { LC39A } from "@modules/aerial-sanctuary/data/lanzacohetes";
import { buildS1Scene, woodBlocks } from "./s1-models";

/**
 * D116 (T91): the 3's launch pad drawn (data/lanzacohetes.ts, docs/design/santuario3-lanzamiento.md). Its two columns are
 * sanctuary 1's tree-buildings drawn by sanctuary 1's own code (`buildS1Scene`: the water of the trunks and branches, the
 * acrylic, the wooden frame, the tips and the black bases); over their roofs the deck of wood with the flame trench in
 * it (its floor and its V deflector of refractory concrete), the launch mount over the trench, the fixed service
 * structure as a column of the trees' wood filled with their water (its form is ours; its height and the arm's level
 * are LC-39A's) with its lightning mast, and the deluge's nozzles round the mount. The deluge's water (`diluvio`) shows
 * from just before ignition (s3-launch.ts).
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const boxAt = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return b;
};
/** The trees' water (s1-models.ts «agua»): clear, a little blue. */
const WATER = () => new THREE.MeshStandardMaterial({ color: 0x2f8fbf, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });

export interface LanzacohetesView {
  readonly root: THREE.Group;
  /** The deluge's water at the mount and down the trench: shown by the launch (s3-launch.ts). */
  readonly diluvio: THREE.Group;
}

export function buildLanzacohetes(P: LanzacohetesPlan): LanzacohetesView {
  const root = new THREE.Group();
  root.name = "lanzacohetes";
  // ── The columns: sanctuary 1's tree-buildings, as sanctuary 1 draws them, carried onto the cloud ──
  const arbol = buildS1Scene(P.arbol, { globe: false, merge: true }).root;
  for (const n of ["mar", "mar-desde-abajo"]) arbol.getObjectByName(n)?.removeFromParent();
  arbol.position.set(P.en.x, P.en.y, P.en.z);
  arbol.name = "lanzacohetes-columnas";
  root.add(arbol);
  // ── The deck of wood over their roofs, the trench in it ──
  const y = P.cubiertaY;
  const T = P.trinchera;
  root.add(woodBlocks(P.cubierta.map((r) => ({ ...r, y0: P.roofY, y1: y })), "lanzacohetes-cubierta", 0x9a6a40));
  const concrete = mat(0xb9b3a8);
  root.add(boxAt(T.x0, T.x1, P.roofY, T.y0, T.z0, T.z1, concrete));
  // The V deflector under the rocket (steel under refractory concrete), sloping the jet down the trench.
  const c = P.cohete;
  const defl = new THREE.Mesh(new THREE.BoxGeometry(T.x1 - T.x0 - 0.2, 3, 18), mat(0x8d8a84));
  defl.position.set((T.x0 + T.x1) / 2, T.y0 + 4, c.z + 2);
  defl.rotation.x = -0.45;
  defl.name = "deflector";
  root.add(defl);
  // ── The launch mount over the trench: four legs and its ring with the hold-downs, open in the middle ──
  const steel = mat(0x5c6066, { metalness: 0.5, roughness: 0.5 });
  const top = c.y;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) root.add(boxAt(c.x + sx * 5 - 0.6, c.x + sx * 5 + 0.6, y, top, c.z + sz * 5 - 0.6, c.z + sz * 5 + 0.6, steel));
  for (const s of [-1, 1]) {
    root.add(boxAt(c.x - 5.6, c.x + 5.6, top - 1.2, top, c.z + s * 4.4 - 0.6, c.z + s * 4.4 + 0.6, steel));
    root.add(boxAt(c.x + s * 4.4 - 0.6, c.x + s * 4.4 + 0.6, top - 1.2, top, c.z - 5.6, c.z + 5.6, steel));
  }
  // ── The deluge: its nozzles round the mount (the water comes up the columns' trunks: ours) ──
  const pipe = mat(0x9aa3ab, { metalness: 0.4 });
  const diluvio = new THREE.Group();
  diluvio.name = "diluvio";
  diluvio.visible = false;
  const spray = new THREE.MeshBasicMaterial({ color: 0xdff1ff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const nx = c.x + Math.cos(a) * 8.5;
    const nz = c.z + Math.sin(a) * 8.5;
    root.add(boxAt(nx - 0.35, nx + 0.35, y, y + 4, nz - 0.35, nz + 0.35, pipe));
    const jet = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 10, 1, true), spray);
    jet.position.set(nx - Math.cos(a) * 3.5, y + 6, nz - Math.sin(a) * 3.5);
    jet.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
    diluvio.add(jet);
  }
  // The water and steam rushing down the trench.
  const steam = new THREE.Mesh(new THREE.BoxGeometry(T.x1 - T.x0 + 6, 16, T.z1 - T.z0), new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.6, depthWrite: false }));
  steam.position.set((T.x0 + T.x1) / 2, T.y0 + 9, (T.z0 + T.z1) / 2);
  diluvio.add(steam);
  root.add(diluvio);
  // ── The fixed service structure: a column of the trees' wood with their water inside, to the arm's level and over ──
  const t = P.torre;
  const h = t.lado / 2;
  const struct = Math.min(t.alto, LC39A.brazoM.value + 8);
  const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ x0: t.x + sx! * h - 0.5, x1: t.x + sx! * h + 0.5, y0: y, y1: y + struct, z0: t.z + sz! * h - 0.5, z1: t.z + sz! * h + 0.5 }));
  const beams: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }[] = [];
  for (let yy = y + 7; yy <= y + struct; yy += 7)
    for (const s of [-1, 1]) {
      beams.push({ x0: t.x - h, x1: t.x + h, y0: yy - 0.35, y1: yy + 0.35, z0: t.z + s * h - 0.35, z1: t.z + s * h + 0.35 });
      beams.push({ x0: t.x + s * h - 0.35, x1: t.x + s * h + 0.35, y0: yy - 0.35, y1: yy + 0.35, z0: t.z - h, z1: t.z + h });
    }
  root.add(woodBlocks([...posts, ...beams], "torre-servicio-armazon"));
  const agua = boxAt(t.x - h + 0.6, t.x + h - 0.6, y, y + struct - 0.5, t.z - h + 0.6, t.z + h - 0.6, WATER());
  agua.name = "torre-servicio-agua";
  root.add(agua);
  // Its roof and the lightning mast to LC-39A's height.
  root.add(woodBlocks([{ x0: t.x - h, x1: t.x + h, y0: y + struct, y1: y + struct + 0.6, z0: t.z - h, z1: t.z + h }], "torre-servicio-techo", 0x9a6a40));
  root.add(boxAt(t.x - 0.25, t.x + 0.25, y + struct, y + t.alto, t.z - 0.25, t.z + 0.25, steel));
  return { root, diluvio };
}
