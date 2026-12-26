import * as THREE from "three";
import { RECEPCION, TORRE_STARSHIP, type TorreStarshipPlan } from "@modules/aerial-sanctuary/data/recepcion-s6";
import { capturaEn, despegueEn } from "@modules/aerial-sanctuary/domain/recepcion";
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
  // T121: the stack in its own group (it lifts off in the reto «Despegue»: TorreVida).
  const pila = new THREE.Group();
  pila.name = "torre-starship-pila";
  root.add(pila);
  pila.add(cyl(R, SH - 2, INOX(), c.x, c.y, c.z));
  pila.add(cyl(R + 0.1, 2, mat(0x2e3136), c.x, c.y + SH - 2, c.z));
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const fx = c.x + Math.cos(a) * (R + 1.4);
    const fz = c.z + Math.sin(a) * (R + 1.4);
    const fin = boxAt(fx - 1.4, fx + 1.4, c.y + SH - 7, c.y + SH - 3.5, fz - 1.4, fz + 1.4, mat(0x6b6e74, { metalness: 0.6 }));
    fin.rotation.y = -a;
    pila.add(fin);
  }
  pila.add(nave(c.x, c.y + SH, c.z, false));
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

/** A Raptor's flame pointing down from y = 0 (length `len`, radius `r`). */
function llama(r: number, len: number): THREE.Mesh {
  const g = new THREE.ConeGeometry(r, len, 16, 1, true);
  g.rotateX(Math.PI);
  g.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
  m.name = "llama";
  m.visible = false;
  return m;
}

/**
 * T121 (D158): WHAT THE TOWER DOES, AS IT IS SEEN (docs/design/recepcion-s6.md «La captura» and «El despegue»). The catch
 * (domain/recepcion.ts `capturaEn`): a cargo Starship back from the 6 falls belly first over the tower, flips lighting
 * its Raptors, comes down between the catch arms on the tower's back face (its front's chopsticks hold the stack: nuestro)
 * and the arms close under its catch points; it stays there a while, then it is lowered away. The lift-off (`despegueEn`):
 * the stack rises from the mount on its flame until it is out of sight; then a new one is stacked (nuestro: at once).
 */
export class TorreVida {
  private readonly cazada = new THREE.Group();
  private readonly cuerpo = new THREE.Group();
  private readonly llamaNave = llama(3.6, 26);
  private readonly brazos: THREE.Group[] = [];
  private readonly pila?: THREE.Object3D;
  private readonly llamaPila = llama(6.5, 60);
  private readonly cazaY: number;
  private captura?: { t: number; queda: number };
  private despegue?: { t: number; then?: () => void };

  constructor(torre: THREE.Object3D, P: TorreStarshipPlan) {
    const R = RECEPCION.diametroM.value / 2;
    const H = RECEPCION.naveM.value;
    const t = P.torre;
    const h = t.lado / 2;
    const by = P.cubiertaY + P.brazosY;
    const arms = mat(0x6e737a, { metalness: 0.55 });
    // The back face's carriage and its two arms (pivots at the tower, opening outwards).
    torre.add(boxAt(t.x + h, t.x + h + 2, by - 3, by + 3, t.z - h - 1, t.z + h + 1, arms));
    for (const s of [-1, 1]) {
      const piv = new THREE.Group();
      piv.position.set(t.x + h + 1, by, t.z + s * (R + 1.8));
      piv.add(boxAt(0, TORRE_STARSHIP.brazoLargo, -1.6, 1.6, -1.2, 1.2, arms));
      piv.userData.lado = s;
      torre.add(piv);
      this.brazos.push(piv);
    }
    // The ship: its middle at the catch point, its catch points (8 m under its nose) at the arms.
    const n = nave(0, -H / 2, 0, false);
    this.cuerpo.add(n);
    this.llamaNave.position.y = -H / 2 - 1.8;
    this.cuerpo.add(this.llamaNave);
    this.cazada.add(this.cuerpo);
    this.cazada.position.set(t.x + h + 1 + TORRE_STARSHIP.brazoLargo / 2, by - (H - 8) + H / 2, t.z);
    this.cazaY = this.cazada.position.y;
    this.cazada.visible = false;
    this.cazada.name = "torre-starship-captura";
    torre.add(this.cazada);
    this.pila = torre.getObjectByName("torre-starship-pila");
    if (this.pila) {
      this.llamaPila.position.set(P.cohete.x, P.cohete.y - 1, P.cohete.z);
      this.pila.add(this.llamaPila);
    }
    this.abrir(0);
  }

  private abrir(cerrados: number): void {
    for (const b of this.brazos) b.rotation.y = (b.userData.lado as number) * -0.55 * (1 - cerrados);
  }

  /** A Starship back from the 6 is caught (the reto «Captura»). */
  capturar(): void {
    this.captura = { t: 0, queda: 40 };
  }

  /** The stack lifts off (the reto «Despegue»); `then` when it is out of sight. */
  despegar(then?: () => void): void {
    this.despegue = { t: 0, ...(then ? { then } : {}) };
  }

  get estado(): { captura?: ReturnType<typeof capturaEn>; despegue?: ReturnType<typeof despegueEn> } {
    return { ...(this.captura ? { captura: capturaEn(this.captura.t) } : {}), ...(this.despegue ? { despegue: despegueEn(this.despegue.t) } : {}) };
  }

  update(dt: number): void {
    const c = this.captura;
    if (c) {
      c.t += dt;
      const a = capturaEn(c.t);
      this.cazada.visible = true;
      this.cazada.position.y = this.cazaY + a.alto;
      this.cuerpo.rotation.z = (a.tumbada * Math.PI) / 2;
      this.llamaNave.visible = a.motores;
      this.llamaNave.scale.y = 0.8 + 0.3 * Math.sin(c.t * 40);
      this.abrir(a.brazos);
      if (a.fin && (c.queda -= dt) <= 0) {
        this.captura = undefined;
        this.cazada.visible = false;
        this.abrir(0);
      }
    }
    const d = this.despegue;
    if (d && this.pila) {
      d.t += dt;
      const a = despegueEn(d.t);
      this.pila.position.y = a.alto;
      this.llamaPila.visible = a.motores;
      this.llamaPila.scale.y = 1 + 0.25 * Math.sin(d.t * 37);
      if (a.fin) {
        this.despegue = undefined;
        this.pila.position.y = 0;
        this.llamaPila.visible = false;
        d.then?.();
      }
    }
  }
}
