import * as THREE from "three";
import { RECEPCION, TORRE_STARSHIP, type TorreStarshipPlan } from "@modules/aerial-sanctuary/data/recepcion-s6";
import { buildS1Scene, woodBlocks } from "./s1-models";

/**
 * D140 (T107): the Starship tower of the 3's launch pad drawn (data/recepcion-s6.ts, docs/design/recepcion-s6.md). Its
 * two columns are sanctuary 1's tree-buildings drawn by sanctuary 1's own code (`buildS1Scene`); over their roofs the
 * wooden deck; on it Starbase's pad at true size: the launch mount (a ring on six legs over its water-cooled steel
 * plate) with Super Heavy (71 m) and the cargo Starship (52,1 m) stacked for the 6; the 146 m steel tower with its
 * carriage, its two chopsticks at the booster's catch points and the ship's quick-disconnect arm; and the cargo Starship
 * back from the 6 on its stand, its black heat shield on its windward side and its cargo door open.
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const boxAt = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return b;
};
const cyl = (r: number, h: number, m: THREE.Material, x: number, y0: number, z: number, rTop = r, seg = 32) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, seg), m);
  c.position.set(x, y0 + h / 2, z);
  return c;
};
const INOX = () => mat(0xd4d7dc, { metalness: 0.25, roughness: 0.45 });
const TILES = () => mat(0x1b1b1f, { roughness: 0.9 });

/** A Starship (the ship) standing at (x, y0, z): its stainless body, its heat shield on −x, nose, flaps and its cargo door. */
function nave(x: number, y0: number, z: number, door: boolean): THREE.Group {
  const g = new THREE.Group();
  const R = RECEPCION.diametroM.value / 2;
  const H = RECEPCION.naveM.value;
  const body = H - 14;
  g.add(cyl(R, body, INOX(), x, y0, z));
  const nose = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), INOX());
  nose.scale.y = 14 / R;
  nose.position.set(x, y0 + body, z);
  g.add(nose);
  // The heat shield: the black half facing −x (the windward side it falls on), up the body and the nose.
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.08, R + 0.08, body, 32, 1, true, Math.PI, Math.PI), TILES());
  shield.position.set(x, y0 + body / 2, z);
  g.add(shield);
  // Two forward flaps by the nose and two aft flaps, on the shield's edges.
  for (const s of [-1, 1]) {
    g.add(boxAt(x - 1.2, x + 1.2, y0 + body - 6, y0 + body + 4, z + s * R, z + s * (R + 3.2), TILES()));
    g.add(boxAt(x - 1.8, x + 1.8, y0 + 2, y0 + 14, z + s * R, z + s * (R + 4.6), TILES()));
  }
  // The six Raptors' skirt under it.
  g.add(cyl(R * 0.85, 1.8, mat(0x3a3d42), x, y0 - 1.8, z));
  if (door) {
    // The cargo door open on its leeward side (+x), the bay dark inside.
    g.add(boxAt(x + R - 0.2, x + R + 0.15, y0 + body - 16, y0 + body - 4, z - 2.6, z + 2.6, mat(0x15181c)));
    const leaf = boxAt(x + R + 0.15, x + R + 0.45, y0 + body - 16, y0 + body - 4, z + 2.6, z + 7.8, INOX());
    g.add(leaf);
  }
  return g;
}

export function buildTorreStarship(P: TorreStarshipPlan): THREE.Group {
  const root = new THREE.Group();
  root.name = "torre-starship";
  const arbol = buildS1Scene(P.arbol, { globe: false, merge: true }).root;
  for (const n of ["mar", "mar-desde-abajo"]) arbol.getObjectByName(n)?.removeFromParent();
  arbol.position.set(P.en.x, P.en.y, P.en.z);
  arbol.name = "torre-starship-columnas";
  root.add(arbol);
  const y = P.cubiertaY;
  const D = P.cubierta;
  root.add(woodBlocks([{ ...D, y0: P.roofY, y1: y }], "torre-starship-cubierta", 0x9a6a40));
  const steel = mat(0x5c6066, { metalness: 0.5, roughness: 0.5 });
  const c = P.cohete;
  // ── The launch mount: the water-cooled steel plate, six legs and the ring table the booster stands on ──
  root.add(boxAt(c.x - 9, c.x + 9, y, y + 0.6, c.z - 9, c.z + 9, mat(0x8d8a84, { metalness: 0.6 })));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lx = c.x + Math.cos(a) * 8;
    const lz = c.z + Math.sin(a) * 8;
    root.add(boxAt(lx - 0.9, lx + 0.9, y, c.y - 2, lz - 0.9, lz + 0.9, steel));
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.2, 1.2, 8, 36), steel);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(c.x, c.y - 1.2, c.z);
  root.add(ring);
  // ── The stack: Super Heavy with its grid fins and hot-staging ring, the cargo ship on it ──
  const R = RECEPCION.diametroM.value / 2;
  const SH = RECEPCION.superHeavyM.value;
  root.add(cyl(R, SH - 2, INOX(), c.x, c.y, c.z));
  root.add(cyl(R + 0.1, 2, mat(0x2e3136), c.x, c.y + SH - 2, c.z));
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const fx = c.x + Math.cos(a) * (R + 1.4);
    const fz = c.z + Math.sin(a) * (R + 1.4);
    const fin = boxAt(fx - 1.4, fx + 1.4, c.y + SH - 7, c.y + SH - 3.5, fz - 1.4, fz + 1.4, mat(0x6b6e74, { metalness: 0.6 }));
    fin.rotation.y = -a;
    root.add(fin);
  }
  root.add(nave(c.x, c.y + SH, c.z, false));
  // ── The tower: a steel lattice of 146 m, the carriage with its chopsticks at the booster's catch points, the ship's arm ──
  const t = P.torre;
  const h = t.lado / 2;
  const lattice = mat(0x4b4f56, { metalness: 0.5 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) root.add(boxAt(t.x + sx * h - 0.6, t.x + sx * h + 0.6, y, y + t.alto - 6, t.z + sz * h - 0.6, t.z + sz * h + 0.6, lattice));
  for (let yy = y + 9; yy < y + t.alto - 6; yy += 9)
    for (const s of [-1, 1]) {
      root.add(boxAt(t.x - h, t.x + h, yy - 0.3, yy + 0.3, t.z + s * h - 0.3, t.z + s * h + 0.3, lattice));
      root.add(boxAt(t.x + s * h - 0.3, t.x + s * h + 0.3, yy - 0.3, yy + 0.3, t.z - h, t.z + h, lattice));
    }
  // Its top with the crane and the lightning mast.
  root.add(boxAt(t.x - h, t.x + h, y + t.alto - 6, y + t.alto - 4, t.z - h, t.z + h, lattice));
  root.add(boxAt(t.x - 0.3, t.x + 0.3, y + t.alto - 4, y + t.alto, t.z - 0.3, t.z + 0.3, steel));
  const by = y + P.brazosY;
  const arms = mat(0x6e737a, { metalness: 0.55 });
  // The carriage round the tower's front (−x, towards the rocket) and the two chopsticks along it, either side of the booster.
  root.add(boxAt(t.x - h - 2, t.x - h, by - 3, by + 3, t.z - h - 1, t.z + h + 1, arms));
  for (const s of [-1, 1]) root.add(boxAt(t.x - h - TORRE_STARSHIP.brazoLargo, t.x - h - 1, by - 1.6, by + 1.6, t.z + s * (R + 1.8) - 1.2, t.z + s * (R + 1.8) + 1.2, arms));
  // The ship's quick-disconnect arm, swung to the ship over the booster.
  const qy = y + RECEPCION.mesaM.value + SH + 8;
  root.add(boxAt(c.x + R, t.x - h, qy - 1.2, qy + 1.2, t.z - 1.5, t.z + 1.5, arms));
  // ── The cargo Starship back from the 6, on its stand, its door open ──
  const n = P.nave;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) root.add(boxAt(n.x + sx * 3.5 - 0.5, n.x + sx * 3.5 + 0.5, y, n.y, n.z + sz * 3.5 - 0.5, n.z + sz * 3.5 + 0.5, mat(0xd9a420)));
  root.add(boxAt(n.x - 4.2, n.x + 4.2, n.y - 1, n.y, n.z - 4.2, n.z + 4.2, mat(0xd9a420)));
  root.add(nave(n.x, n.y + 1.8, n.z, true));
  return root;
}
