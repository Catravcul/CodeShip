import * as THREE from "three";
import type { ArtKind } from "@modules/aerial-sanctuary/data/muros-nave";
import { ESTATUAS, culturaDe, muralEnEstatuas, type Animal, type Estatua, type Objeto, type Persona } from "@modules/aerial-sanctuary/data/estatuas";
import { MURAL_FRAME } from "@modules/aerial-sanctuary/data/muros-nave";

/**
 * THE MURALS AS STATUES (D77, T68; data/estatuas.ts; the figures' blocks, from T50): each sphere's mural recreated in 3D,
 * band by band: each band a TERRACE (its slab, the painted ground; in the Sun, a whole floor across its sphere, where the
 * sanctuary's floors stand behind the statues, D79) and each figure a STATUE of blocks where the painting has it, as tall
 * as it is painted, facing the way it is painted, in its pose, painted in its culture's colours (as the real works were:
 * Egypt's reliefs and the Parthenon's frieze were painted, Verri 2009). Seen from the front (data/centro-galactico.ts
 * `miradorDe`), the mural. ONE geometry a sphere (vertex colours): one draw call each.
 *
 * Each figure is built in its own frame: feet at 0, a standing person 1 tall, facing +z (animals and things along x,
 * facing +x), then turned to its way and placed.
 */

const M4 = THREE.Matrix4;
const V = THREE.Vector3;
const Q = THREE.Quaternion;
const E = THREE.Euler;

/** A box of the unit cube (−0,5…0,5): its 36 corners and normals. */
const CUBE = (() => {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  return { p: g.getAttribute("position").array as Float32Array, n: g.getAttribute("normal").array as Float32Array };
})();
/** A six-sided frustum (radius 0,5 at the bottom, `top` × that at the top, 1 tall, its middle at 0): its corners and normals. */
const FRUSTA = new Map<string, { p: Float32Array; n: Float32Array }>();
function frustum(top: number, sides = 6) {
  const k = Math.round(top * 20) / 20;
  let f = FRUSTA.get(`${k}-${sides}`);
  if (!f) {
    const g = new THREE.CylinderGeometry(0.5 * k, 0.5, 1, sides, 1, false).toNonIndexed();
    g.computeVertexNormals();
    f = { p: g.getAttribute("position").array as Float32Array, n: g.getAttribute("normal").array as Float32Array };
    FRUSTA.set(`${k}-${sides}`, f);
  }
  return f;
}

/** Collects blocks, each a unit shape under a matrix, with a colour. */
export class Talla {
  readonly pos: number[] = [];
  readonly nor: number[] = [];
  readonly col: number[] = [];
  private readonly c = new THREE.Color();
  private readonly v = new V();
  private readonly nm = new THREE.Matrix3();
  /** The frame the next blocks are in (a figure's place, turn and size). */
  frame = new M4();

  private put(shape: { p: Float32Array; n: Float32Array }, m: THREE.Matrix4, colour: number | string) {
    const w = new M4().multiplyMatrices(this.frame, m);
    this.nm.getNormalMatrix(w);
    this.c.set(colour);
    for (let i = 0; i < shape.p.length; i += 3) {
      this.v.set(shape.p[i]!, shape.p[i + 1]!, shape.p[i + 2]!).applyMatrix4(w);
      this.pos.push(this.v.x, this.v.y, this.v.z);
      this.v.set(shape.n[i]!, shape.n[i + 1]!, shape.n[i + 2]!).applyMatrix3(this.nm).normalize();
      this.nor.push(this.v.x, this.v.y, this.v.z);
      this.col.push(this.c.r, this.c.g, this.c.b);
    }
  }

  /** A block: its middle, its size, its turn (radians, XYZ) about its middle, or about `pivot` (then its middle is relative to the pivot, before the turn). */
  box(c: readonly [number, number, number], s: readonly [number, number, number], colour: number | string, rot: readonly [number, number, number] = [0, 0, 0], pivot?: readonly [number, number, number]) {
    this.put(CUBE, place(c, s, rot, pivot), colour);
  }
  /** A six-sided frustum (a robe, a trunk, a drum), as `box`. */
  cone(c: readonly [number, number, number], s: readonly [number, number, number], top: number, colour: number | string, rot: readonly [number, number, number] = [0, 0, 0], pivot?: readonly [number, number, number], sides = 6) {
    this.put(frustum(top, sides), place(c, s, rot, pivot), colour);
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
}

const tmpQ = new Q();
function place(c: readonly [number, number, number], s: readonly [number, number, number], rot: readonly [number, number, number], pivot?: readonly [number, number, number]): THREE.Matrix4 {
  tmpQ.setFromEuler(new E(rot[0], rot[1], rot[2]));
  if (!pivot) return new M4().compose(new V(...c), tmpQ, new V(...s));
  // About a joint: the block's middle at `c` from the joint, turned with it.
  const off = new V(...c).applyQuaternion(tmpQ);
  return new M4().compose(new V(pivot[0] + off.x, pivot[1] + off.y, pivot[2] + off.z), tmpQ, new V(...s));
}

// ─── Colours ───

/** Each culture's colours (after the murals' palettes, s3-wall-art.ts until T50; the Gospels': the Sun's stories). */
interface Paleta {
  piel: string;
  pelo: string;
  ropas: readonly string[];
  acento: string;
  oro: string;
  madera: string;
  hoja: string;
  piedra: string;
}
const PALETAS: Record<ArtKind | "evangelio", Paleta> = {
  egipcio: { piel: "#a8452c", pelo: "#1f1b19", ropas: ["#f4efe2", "#f4efe2", "#e8d6a6"], acento: "#2e5c9e", oro: "#e0b040", madera: "#8a6d3f", hoja: "#3c7c4b", piedra: "#d6c49a" },
  griego: { piel: "#efe7d8", pelo: "#d8cdb8", ropas: ["#f1ece1", "#e6dfcf", "#f6f1e6"], acento: "#3f6396", oro: "#d9b45a", madera: "#c4bba8", hoja: "#8aa070", piedra: "#f1ece1" },
  song: { piel: "#e0b88e", pelo: "#3a2c20", ropas: ["#efe6cf", "#6a8aa0", "#b8935a", "#a5432e", "#6f8a5a"], acento: "#3a2c20", oro: "#c9a050", madera: "#8a6a48", hoja: "#6f8a5a", piedra: "#9a8a70" },
  maya: { piel: "#b0603a", pelo: "#2a1a10", ropas: ["#f2ecdc", "#a33a24", "#d7a24a"], acento: "#2f8a55", oro: "#d9a640", madera: "#6a4a2a", hoja: "#2f8a55", piedra: "#3f8fae" },
  teotihuacan: { piel: "#c06a4a", pelo: "#2a140e", ropas: ["#f1e6d2", "#3a7fb0", "#e3b24c"], acento: "#3e8a5a", oro: "#e3b24c", madera: "#7a2219", hoja: "#3e8a5a", piedra: "#b2392b" },
  ajanta: { piel: "#b9774a", pelo: "#2a160c", ropas: ["#efe4cc", "#9a2e1e", "#3a5e9a", "#4f6a36"], acento: "#9a2e1e", oro: "#e2b54a", madera: "#5a3a22", hoja: "#4f6a36", piedra: "#8a6a50" },
  dunhuang: { piel: "#e8c8a0", pelo: "#3a2418", ropas: ["#3a66a8", "#c0482e", "#3f9a6a", "#f2ead8"], acento: "#c0482e", oro: "#e0b24a", madera: "#6a3a22", hoja: "#3f9a6a", piedra: "#2f7a72" },
  evangelio: { piel: "#e8b98e", pelo: "#5a3a22", ropas: ["#7a6a9a", "#5f7f4f", "#b07a3a", "#3f6d8f", "#d8c8a8"], acento: "#e0b040", oro: "#f2c94c", madera: "#8a5a34", hoja: "#4f7a3a", piedra: "#cbb994" },
};
const SKIN_EG: Record<NonNullable<Persona["piel"]>, string> = { negro: "#2a2420", verde: "#3c7c4b", rojo: "#a8452c", ocre: "#d9a95a", azul: "#2e5c9e" };

/** The statues' colours: painted (as the real works) or one stone (monochrome); chosen in live view (T50: painted). */
export type Acabado = "pintado" | "piedra";

interface Ctx {
  pal: Paleta;
  /** A figure's own robe (its index among the culture's robes). */
  ropa: string;
  acabado: Acabado;
}

// ─── People ───

/** Where a pose puts the hips, how the thighs and shins and the arms turn, and whether the body lies level. */
interface Postura {
  hip: number;
  thigh: [number, number];
  shin: [number, number];
  armL: [number, number];
  armR: [number, number];
  lean: number;
  level?: boolean;
}
const POSTURAS: Record<Persona["pose"], Postura> = {
  pie: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [0.1, 0.12], armR: [-0.3, -0.12], lean: 0 },
  camina: { hip: 0.49, thigh: [-0.35, 0.3], shin: [0.2, 0.25], armL: [0.4, 0.1], armR: [-0.4, -0.1], lean: 0.05 },
  sentado: { hip: 0.3, thigh: [-1.57, -1.57], shin: [1.57, 1.57], armL: [-0.5, 0.15], armR: [-0.9, -0.1], lean: 0 },
  arrodillado: { hip: 0.3, thigh: [-0.1, -0.1], shin: [1.6, 1.6], armL: [-0.8, 0.2], armR: [-0.8, -0.2], lean: 0.1 },
  tumbado: { hip: 0.1, thigh: [0, 0], shin: [0, 0], armL: [0.2, 0.3], armR: [-0.3, -0.2], lean: 0, level: true },
  agachado: { hip: 0.22, thigh: [-2.1, -2.0], shin: [2.3, 2.2], armL: [-0.6, 0.2], armR: [-1.3, -0.1], lean: 0.5 },
  brazos: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [-2.6, 0.35], armR: [-2.6, -0.35], lean: -0.05 },
  reza: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [-1.1, -0.35], armR: [-1.1, 0.35], lean: 0.05 },
  tira: { hip: 0.46, thigh: [-0.5, 0.35], shin: [0.4, 0.3], armL: [0.9, 0.1], armR: [0.9, -0.1], lean: 0.45 },
  carga: { hip: 0.49, thigh: [-0.3, 0.25], shin: [0.2, 0.2], armL: [-2.8, 0.15], armR: [0.2, -0.1], lean: 0.08 },
  toca: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [-1.2, 0.2], armR: [-1.0, -0.25], lean: 0 },
  danza: { hip: 0.48, thigh: [-0.6, 0.15], shin: [0.9, 0.1], armL: [-2.2, 0.8], armR: [-0.6, -0.9], lean: -0.1 },
  vuela: { hip: 0.55, thigh: [0.2, 0.5], shin: [0.6, 0.9], armL: [-2.6, 0.4], armR: [-1.2, -0.3], lean: 0, level: true },
  nada: { hip: 0.12, thigh: [0.25, -0.2], shin: [0.1, 0.2], armL: [-2.9, 0.2], armR: [0.3, -0.2], lean: 0, level: true },
  meditacion: { hip: 0.12, thigh: [-1.57, -1.57], shin: [1.57, 1.57], armL: [-0.7, 0.5], armR: [-0.7, -0.5], lean: 0 },
  tiende: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [-1.4, 0.12], armR: [-1.5, -0.12], lean: 0.08 },
  habla: { hip: 0.5, thigh: [0, 0], shin: [0, 0], armL: [0.1, 0.12], armR: [-2.4, -0.25], lean: 0 },
};

function persona(t: Talla, p: Persona, x: Ctx, sinAsiento = false) {
  const P = POSTURAS[p.pose];
  const piel = p.piel ? SKIN_EG[p.piel] : p.mujer && x.pal === PALETAS.egipcio ? "#d9a95a" : x.pal.piel;
  const ropa = p.jesus ? "#fbf7ee" : x.ropa;
  const pelo = x.pal.pelo;
  const W = p.mujer ? 0.24 : 0.27;
  // The body's own frame: lying and flying bodies turned level along x (their width in the row).
  const saved = t.frame.clone();
  if (P.level) t.frame = saved.clone().multiply(new M4().compose(new V(-0.42, P.hip, 0), new Q().setFromEuler(new E(0, 0, -Math.PI / 2)), new V(1, 1, 1))).multiply(new M4().makeTranslation(0, -P.hip, 0));
  const hip = P.hip;
  // Seats: a stool or a throne under whoever sits (the Olympians, Osiris, the king, the listeners).
  if (p.pose === "sentado" && !sinAsiento) {
    t.box([0, 0.14, -0.04], [0.34, 0.28, 0.3], x.pal.madera);
    if (p.ropa === "momia" || p.tocado === "atef") t.box([0, 0.5, -0.2], [0.34, 0.5, 0.06], x.pal.oro);
  }
  // Legs: thigh and shin from the hip, each turned at its joint.
  const legs = p.ropa === "momia" || ((p.ropa === "vestido" || p.ropa === "manto" || p.ropa === "himation") && (p.pose === "pie" || p.pose === "reza" || p.pose === "brazos" || p.pose === "toca"));
  for (const [i, sx] of [[0, -1], [1, 1]] as const) {
    const th = P.thigh[i];
    const sh = P.shin[i];
    const hipJ: [number, number, number] = [sx * 0.07, hip, 0];
    t.box([0, -0.12, 0], [0.1, 0.25, 0.11], legs ? ropa : piel, [th, 0, 0], hipJ);
    // The knee, at the thigh's end; the shin turned by both.
    const knee = new V(0, -0.25, 0).applyEuler(new E(th, 0, 0));
    const kneeJ: [number, number, number] = [hipJ[0], hip + knee.y, knee.z];
    t.box([0, -0.12, 0.02], [0.09, 0.25, 0.1], legs ? ropa : piel, [th + sh, 0, 0], kneeJ);
  }
  // A long robe over the legs when standing (a frustum), a skirt or a kilt otherwise.
  if (legs && !P.level) t.cone([0, hip / 2 + 0.02, 0], [0.34, hip + 0.04, 0.24], 0.85, p.ropa === "momia" ? "#efe6d0" : ropa);
  else if (p.ropa !== "desnudo") t.box([0, hip - 0.06, 0], [W + 0.04, 0.16, 0.18], p.ropa === "faldellin" ? "#f4efe2" : ropa, [P.thigh[0] * 0.3, 0, 0], undefined);
  // The torso, leaning forward a little in some poses.
  const lean = P.lean;
  t.box([0, 0.17, 0], [W, 0.34, 0.16], p.ropa === "desnudo" || p.ropa === "faldellin" ? piel : ropa, [lean, 0, 0], [0, hip, 0]);
  const neck = new V(0, 0.34, 0).applyEuler(new E(lean, 0, 0));
  const sh: [number, number, number] = [0, hip + neck.y - 0.03, neck.z];
  // A mantle over one shoulder (Jesus' red one; himation, manto).
  if (p.jesus) t.box([0.04, 0.12, -0.01], [W + 0.03, 0.22, 0.17], "#b4322a", [lean, 0, 0.3], [0, hip + 0.04, 0]);
  else if (p.ropa === "himation" || p.ropa === "manto" || p.ropa === "capa") t.box([0, -0.12, -0.04], [W + 0.04, 0.28, 0.1], p.ropa === "capa" ? x.pal.ropas[0]! : x.pal.ropas[(x.pal.ropas.indexOf(ropa) + 1) % x.pal.ropas.length]!, [lean, 0, 0], sh);
  // Arms from the shoulders.
  for (const [i, sx] of [[0, -1], [1, 1]] as const) {
    const a = i === 0 ? P.armL : P.armR;
    t.box([0, -0.17, 0], [0.075, 0.36, 0.075], p.ropa === "momia" ? "#efe6d0" : piel, [a[0] + lean, 0, a[1] * -sx * -1], [sx * (W / 2 + 0.04), sh[1], sh[2]]);
  }
  // The head.
  const hc: [number, number, number] = [0, sh[1] + 0.1, sh[2] + 0.01];
  cabeza(t, p, x, hc, piel, pelo);
  // What it holds, in its right hand (+x side here: the hand nearer the viewer's left as it faces out).
  const ar = P.armR;
  const hand = new V(0, -0.36, 0).applyEuler(new E(ar[0] + lean, 0, ar[1])).add(new V(W / 2 + 0.04, sh[1], sh[2]));
  if (p.lleva) lleva(t, p.lleva, x, [hand.x, hand.y, hand.z]);
  if (p.halo) t.cone([0, hc[1] + 0.03, hc[2] - 0.1], [0.3, 0.02, 0.3], 1, x.pal.oro, [Math.PI / 2, 0, 0]);
  t.frame = saved;
}

function cabeza(t: Talla, p: Persona, x: Ctx, c: [number, number, number], piel: string, pelo: string) {
  const [hx, hy, hz] = c;
  const head = p.cabeza ?? "humana";
  const fur = head === "chacal" ? "#2a2420" : head === "halcon" ? "#5a7a9a" : head === "ibis" ? "#f4efe2" : head === "cocodrilo" ? "#3c7c4b" : head === "gata" ? "#2a2420" : head === "carnero" ? "#c8b89a" : head === "escarabajo" ? "#2a3a5a" : piel;
  t.box([hx, hy, hz], [0.13, 0.15, 0.14], fur);
  if (head === "humana") {
    // Hair (or a wig: the Egyptians' blue-black one) and a beard.
    if (!p.tocado || !["casco", "nemes", "velo", "paja", "futou", "turbante"].includes(p.tocado)) t.box([hx, hy + 0.05, hz - 0.03], [0.145, 0.08, 0.13], x.pal === PALETAS.egipcio ? "#1e2a4a" : pelo);
    if (p.mujer) t.box([hx, hy - 0.06, hz - 0.06], [0.15, 0.16, 0.05], x.pal === PALETAS.egipcio ? "#1e2a4a" : pelo);
    if (p.barba) t.box([hx, hy - 0.08, hz + 0.05], [0.1, 0.07, 0.05], p.jesus ? pelo : x.pal.piel === "#efe7d8" ? "#d8cdb8" : pelo);
  } else if (head === "chacal" || head === "cocodrilo") {
    t.box([hx, hy - 0.02, hz + 0.12], [0.07, 0.06, head === "cocodrilo" ? 0.22 : 0.14], fur);
    if (head === "chacal") for (const s of [-1, 1]) t.box([hx + s * 0.04, hy + 0.12, hz - 0.01], [0.03, 0.12, 0.03], fur);
  } else if (head === "halcon") t.box([hx, hy - 0.02, hz + 0.09], [0.05, 0.05, 0.06], "#e0b040", [0.4, 0, 0]);
  else if (head === "ibis") t.box([hx, hy - 0.08, hz + 0.14], [0.025, 0.025, 0.24], "#2a2420", [0.6, 0, 0]);
  else if (head === "gata") for (const s of [-1, 1]) t.box([hx + s * 0.045, hy + 0.1, hz], [0.04, 0.06, 0.03], fur);
  else if (head === "carnero") for (const s of [-1, 1]) t.box([hx + s * 0.09, hy + 0.02, hz + 0.01], [0.05, 0.1, 0.05], "#d8c8a0", [0.6, 0, s * 0.5]);
  else if (head === "escarabajo") t.box([hx, hy + 0.1, hz], [0.12, 0.05, 0.14], "#1a2a3a");
  if (!p.tocado) return;
  const T = p.tocado;
  const top = hy + 0.08;
  if (T === "disco" || T === "disco-luna" || T === "cuernos-disco") {
    t.cone([hx, top + 0.09, hz - 0.02], [0.16, 0.02, 0.16], 1, T === "disco-luna" ? "#e8e4d4" : "#c8402a", [Math.PI / 2, 0, 0]);
    if (T === "cuernos-disco") for (const s of [-1, 1]) t.box([hx + s * 0.08, top + 0.07, hz - 0.01], [0.025, 0.16, 0.025], "#2a2420", [0, 0, s * -0.3]);
  } else if (T === "doble") {
    t.cone([hx, top + 0.08, hz], [0.14, 0.18, 0.12], 0.5, "#f4efe2");
    t.box([hx, top + 0.03, hz - 0.02], [0.16, 0.08, 0.15], "#b13a29");
  } else if (T === "atef") {
    t.cone([hx, top + 0.11, hz], [0.12, 0.22, 0.12], 0.4, "#f4efe2");
    for (const s of [-1, 1]) t.box([hx + s * 0.08, top + 0.11, hz], [0.03, 0.22, 0.02], "#e0b040");
  } else if (T === "trono") t.box([hx, top + 0.06, hz], [0.08, 0.1, 0.05], "#2e5c9e");
  else if (T === "pluma") t.box([hx, top + 0.1, hz - 0.03], [0.03, 0.18, 0.02], "#f4efe2", [-0.15, 0, 0]);
  else if (T === "nemes") {
    t.box([hx, hy + 0.04, hz - 0.02], [0.17, 0.12, 0.16], "#e0b040");
    for (const s of [-1, 1]) t.box([hx + s * 0.07, hy - 0.08, hz + 0.02], [0.04, 0.16, 0.06], "#2e5c9e");
  } else if (T === "buitre") t.box([hx, hy + 0.06, hz - 0.01], [0.16, 0.06, 0.16], "#e0b040");
  else if (T === "casco") {
    t.box([hx, hy + 0.05, hz - 0.01], [0.16, 0.1, 0.17], x.pal.oro);
    t.box([hx, top + 0.06, hz - 0.03], [0.03, 0.08, 0.16], x.pal.acento);
  } else if (T === "petaso") t.cone([hx, top + 0.01, hz], [0.32, 0.05, 0.32], 0.5, x.pal.madera);
  else if (T === "velo" || T === "turbante") t.box([hx, hy + 0.03, hz - 0.03], [0.16, 0.16, 0.16], T === "turbante" ? "#efe6cf" : x.pal.ropas[1]!);
  else if (T === "hiedra") t.cone([hx, top - 0.01, hz], [0.17, 0.04, 0.17], 1, x.pal.hoja);
  else if (T === "penacho" || T === "tlaloc") {
    for (const a of [-0.6, -0.3, 0, 0.3, 0.6]) t.box([hx + a * 0.1, top + 0.14, hz - 0.04], [0.04, 0.3, 0.02], T === "tlaloc" ? "#3a7fb0" : "#2f8a55", [-0.2, 0, -a * 0.7]);
    if (T === "tlaloc") for (const s of [-1, 1]) t.box([hx + s * 0.035, hy + 0.01, hz + 0.075], [0.05, 0.05, 0.02], "#f1e6d2");
  } else if (T === "corona") t.cone([hx, top + 0.04, hz], [0.17, 0.08, 0.17], 0.7, x.pal.oro);
  else if (T === "futou") {
    t.box([hx, top + 0.02, hz], [0.15, 0.08, 0.15], "#1a1a1a");
    t.box([hx, top + 0.03, hz - 0.06], [0.4, 0.02, 0.02], "#1a1a1a");
  } else if (T === "paja") t.cone([hx, top + 0.02, hz], [0.3, 0.09, 0.3], 0.1, "#d9c08a");
}

function lleva(t: Talla, l: NonNullable<Persona["lleva"]>, x: Ctx, h: [number, number, number]) {
  const [hx, hy, hz] = h;
  const staff = (len: number, colour: string, tip?: () => void) => {
    t.box([hx, hy + len / 2 - 0.35, hz + 0.02], [0.025, len, 0.025], colour);
    tip?.();
  };
  const small = (s: number, colour: string, dy = 0) => t.box([hx, hy + dy, hz + 0.04], [s, s, s], colour);
  switch (l) {
    case "uas":
      return staff(1.1, "#3a5a8a", () => t.box([hx, hy + 0.75, hz + 0.04], [0.04, 0.04, 0.09], "#3a5a8a"));
    case "lanza":
    case "palo":
      return staff(l === "lanza" ? 1.3 : 0.8, x.pal.madera, l === "lanza" ? () => t.box([hx, hy + 0.98, hz + 0.02], [0.04, 0.1, 0.02], "#9aa0a8") : undefined);
    case "baston":
    case "muleta":
      return staff(0.8, x.pal.madera);
    case "cetro":
      return staff(1.2, x.pal.oro);
    case "tridente":
      staff(1.3, x.pal.oro);
      for (const s of [-1, 0, 1]) t.box([hx + s * 0.05, hy + 0.99, hz + 0.02], [0.02, 0.12, 0.02], x.pal.oro);
      return;
    case "antorcha":
      staff(1.0, x.pal.madera);
      return t.box([hx, hy + 0.7, hz + 0.02], [0.07, 0.1, 0.07], "#f09a30");
    case "rama":
      return t.box([hx, hy + 0.1, hz + 0.05], [0.12, 0.2, 0.04], x.pal.hoja);
    case "arco":
      return t.box([hx, hy + 0.1, hz + 0.05], [0.03, 0.6, 0.03], x.pal.madera, [0, 0, 0.1]);
    case "sombrilla":
      staff(0.9, x.pal.madera);
      return t.cone([hx, hy + 0.58, hz + 0.02], [0.4, 0.08, 0.4], 0.1, x.pal.acento);
    case "anj":
      return t.box([hx, hy + 0.04, hz + 0.04], [0.05, 0.14, 0.02], x.pal.oro);
    case "sistro":
    case "paleta":
      return small(0.07, x.pal.oro, 0.04);
    case "cetro-flagelo":
      t.box([hx - 0.05, hy + 0.1, hz + 0.08], [0.025, 0.25, 0.025], "#e0b040", [0.4, 0, 0.3]);
      return t.box([hx - 0.12, hy + 0.1, hz + 0.08], [0.025, 0.25, 0.025], "#2e5c9e", [0.4, 0, -0.3]);
    case "jarra":
    case "cuenco":
    case "concha":
    case "piedra":
    case "semillas":
      return small(l === "piedra" ? 0.06 : 0.1, l === "jarra" ? "#b8643a" : l === "piedra" ? "#8a8478" : l === "semillas" ? "#d9c08a" : x.pal.oro);
    case "maraca":
      return small(0.07, "#d9a640", 0.05);
    case "tambor":
      return t.cone([hx - 0.12, 0.2, hz + 0.2], [0.2, 0.4, 0.2], 0.9, "#8a5a34");
    case "trompeta":
      return t.box([hx - 0.05, hy + 0.15, hz + 0.25], [0.04, 0.04, 0.55], "#e8dcc0", [0.5, 0, 0]);
    case "loto":
      return t.cone([hx, hy + 0.12, hz + 0.04], [0.12, 0.08, 0.12], 1.6, "#5a7ad0");
    case "laud":
      return t.box([hx - 0.12, hy + 0.12, hz + 0.08], [0.14, 0.3, 0.05], "#a86a3a", [0, 0, 0.6]);
    case "carga":
      return t.box([0.1, 0.95, -0.02], [0.24, 0.16, 0.2], "#b8935a");
    case "azada":
      staff(0.9, x.pal.madera);
      return t.box([hx, hy - 0.32, hz + 0.08], [0.08, 0.03, 0.12], "#7a7a7a");
    case "cuerda":
      return t.box([hx, hy, hz + 0.5], [0.015, 0.015, 1.0], "#a89060", [0.2, 0, 0]);
  }
}

// ─── Animals ───

function animal(t: Talla, a: Animal, x: Ctx) {
  const id = a.animal;
  if (id === "serpiente") {
    // Apophis: a long body in waves, its head raised.
    for (let i = 0; i < 9; i++) t.box([-0.75 + i * 0.18, 0.08 + 0.05 * Math.sin(i * 1.4), 0.08 * Math.cos(i * 1.4)], [0.2, 0.11, 0.11], i % 2 ? "#c8a040" : "#8a6a2a");
    t.box([0.9, 0.22, 0.05], [0.16, 0.1, 0.12], "#8a6a2a");
    return;
  }
  const S: Record<Exclude<Animal["animal"], "serpiente">, { len: number; h: number; leg: number; col: string; neck: number }> = {
    vaca: { len: 0.9, h: 0.35, leg: 0.4, col: x.pal === PALETAS.griego ? "#efe7d8" : "#a87a4a", neck: 0.2 },
    caballo: { len: 0.85, h: 0.3, leg: 0.48, col: x.pal === PALETAS.griego ? "#efe7d8" : "#6a4a32", neck: 0.6 },
    burro: { len: 0.65, h: 0.26, leg: 0.36, col: "#8a8478", neck: 0.5 },
    camello: { len: 0.9, h: 0.32, leg: 0.7, col: "#c8a46a", neck: 0.9 },
    elefante: { len: 1.2, h: 0.65, leg: 0.6, col: x.pal === PALETAS.ajanta ? "#efe4cc" : "#8a8a8a", neck: 0 },
    jaguar: { len: 0.85, h: 0.22, leg: 0.24, col: "#d9a640", neck: 0.2 },
    coyote: { len: 0.6, h: 0.2, leg: 0.28, col: "#b08a5a", neck: 0.4 },
    ciervo: { len: 0.7, h: 0.24, leg: 0.48, col: "#c87a3a", neck: 0.7 },
    gato: { len: 0.32, h: 0.12, leg: 0.12, col: "#d9a95a", neck: 0.5 },
    ammit: { len: 0.8, h: 0.3, leg: 0.28, col: "#b08a4a", neck: 0.2 },
  };
  const s = S[id];
  const by = s.leg + s.h / 2;
  // Its body along x (the row), its head to +x.
  t.box([0, by, 0], [s.len, s.h, s.h * 0.85], s.col);
  for (const lx of [-1, 1]) for (const lz of [-1, 1]) t.box([lx * (s.len / 2 - 0.08), s.leg / 2, lz * s.h * 0.3], [0.08, s.leg, 0.08], s.col);
  const nx = s.len / 2 + 0.06;
  const ny = by + s.h / 2 + 0.15 * s.neck;
  t.box([nx, by + 0.08 * s.neck, 0], [0.12, 0.18 + 0.35 * s.neck, 0.1], s.col, [0, 0, -0.5]);
  const hx = nx + 0.08 + 0.1 * s.neck;
  const head = id === "ammit" ? "#3c7c4b" : s.col;
  t.box([hx, ny + 0.06 * s.neck, 0], [id === "ammit" ? 0.3 : 0.2, 0.12, 0.11], head);
  t.box([-s.len / 2 - 0.08, by, 0], [0.16, 0.04, 0.04], s.col, [0, 0, 0.6]);
  if (id === "camello") t.box([0, by + s.h / 2 + 0.07, 0], [0.3, 0.16, 0.22], s.col);
  if (id === "jaguar") for (let i = 0; i < 6; i++) t.box([-0.3 + i * 0.12, by + s.h / 2, ((i % 3) - 1) * 0.06], [0.05, 0.01, 0.05], "#3a2414");
  if (id === "ciervo") for (const z of [-1, 1]) t.box([hx - 0.04, ny + 0.2, z * 0.06], [0.02, 0.26, 0.02], "#e8dcc0", [0, 0, -0.3]);
  if (id === "vaca") for (const z of [-1, 1]) t.box([hx - 0.03, ny + 0.1, z * 0.08], [0.02, 0.1, 0.02], "#efe6d0", [z * 0.5, 0, 0]);
  if (id === "elefante") {
    t.box([hx + 0.1, by - 0.25, 0], [0.12, 0.6, 0.12], s.col, [0, 0, 0.15]);
    const n = a.colmillos ?? 2;
    for (let i = 0; i < n; i++) t.box([hx + 0.12, by - 0.12 + (i % 3) * 0.05, (i < n / 2 ? -1 : 1) * 0.09], [0.28, 0.03, 0.03], "#fbf7ef", [0, 0, 0.2]);
  }
  if (a.jinete) {
    // The rider, seated astride (legs down both sides).
    const saved = t.frame.clone();
    t.frame = saved.clone().multiply(new M4().makeTranslation(0, by + s.h / 2 - 0.3, 0)).multiply(new M4().makeRotationY(Math.PI / 2));
    persona(t, { forma: "persona", pose: "sentado", ropa: x.pal === PALETAS.griego ? "himation" : "tunica" }, x, true);
    t.frame = saved;
  }
}

// ─── Things ───

function objeto(t: Talla, o: Objeto, x: Ctx) {
  const P = x.pal;
  switch (o.objeto) {
    case "balanza":
      t.box([0, 0.4, 0], [0.05, 0.8, 0.05], P.oro);
      t.box([0, 0.8, 0], [0.6, 0.03, 0.03], P.oro);
      for (const s of [-1, 1]) t.cone([s * 0.28, 0.6, 0], [0.16, 0.03, 0.16], 1.4, P.oro);
      t.box([-0.28, 0.66, 0], [0.05, 0.06, 0.05], "#b13a29");
      return t.box([0.28, 0.68, 0], [0.02, 0.12, 0.01], "#f4efe2");
    case "mesa":
      t.box([0, 0.3, 0], [0.5, 0.06, 0.35], P.piedra);
      t.box([0, 0.15, 0], [0.1, 0.3, 0.1], P.piedra);
      for (const [dx, c] of [[-0.12, "#c8402a"], [0, "#e0b040"], [0.13, "#3c7c4b"]] as const) t.box([dx, 0.38, 0], [0.1, 0.1, 0.1], c);
      return;
    case "senet":
      t.box([0, 0.25, 0], [0.55, 0.12, 0.22], P.madera);
      for (let i = 0; i < 5; i++) t.box([-0.2 + i * 0.1, 0.33, 0], [0.04, 0.05, 0.04], i % 2 ? "#f4efe2" : "#2a2420");
      return;
    case "barca":
      t.box([0, 0.15, 0], [1.9, 0.14, 0.3], P.madera);
      for (const s of [-1, 1]) t.box([s * 1.0, 0.3, 0], [0.12, 0.35, 0.12], P.madera, [0, 0, s * -0.5]);
      t.cone([0, 0.58, 0], [0.32, 0.04, 0.32], 1, "#c8402a", [Math.PI / 2, 0, 0]);
      t.box([0, 0.3, 0], [0.4, 0.2, 0.2], P.oro);
      return;
    case "arado":
      animal(t, { forma: "animal", animal: "vaca" }, x);
      return t.box([-0.75, 0.25, 0], [0.5, 0.04, 0.04], P.madera, [0, 0, -0.4]);
    case "palmera":
      t.cone([0, 0.5, 0], [0.12, 1.0, 0.12], 0.6, P.madera);
      for (let i = 0; i < 6; i++) t.box([0, 1.0, 0], [0.5, 0.03, 0.12], P.hoja, [0, (i * Math.PI) / 3, -0.4]);
      return;
    case "aves":
      for (const [dx, dy] of [[-0.25, 0.55], [0, 0.75], [0.25, 0.6], [0.1, 0.4]] as const) {
        t.box([dx, dy, 0], [0.14, 0.06, 0.06], "#f4efe2");
        t.box([dx, dy + 0.03, 0], [0.04, 0.02, 0.22], "#2e5c9e");
      }
      return t.box([0, 0.2, 0], [0.04, 0.4, 0.04], P.hoja);
    case "peplo":
      return t.box([0, 0.45, 0], [0.7, 0.4, 0.06], P.ropas[0]!);
    case "arbol":
    case "sauce":
    case "sicomoro":
      t.cone([0, 0.35, 0], [0.14, 0.7, 0.14], 0.7, P.madera);
      t.cone([0, 0.8, 0], [0.9, 0.4, 0.7], o.objeto === "sauce" ? 1.3 : 0.6, o.objeto === "arbol" ? "#9a8a6a" : P.hoja);
      // The sycamore: wide low boughs (Zacchaeus sits on one: his own statue, data/estatuas.ts).
      if (o.objeto === "sicomoro") for (const s of [-1, 1]) t.box([s * 0.32, 0.62, 0], [0.55, 0.07, 0.09], P.madera, [0, 0, s * 0.35]);
      return;
    case "silla":
      t.box([0, 0.45, 0], [0.4, 0.45, 0.35], P.acento);
      t.box([0, 0.5, 0], [1.3, 0.04, 0.04], P.madera);
      for (const s of [-1, 1]) {
        const saved = t.frame.clone();
        t.frame = saved.clone().multiply(new M4().compose(new V(s * 0.55, 0, 0), new Q(), new V(0.6, 0.6, 0.6)));
        persona(t, { forma: "persona", pose: "camina", ropa: "tunica" }, x);
        t.frame = saved;
      }
      return;
    case "barco":
    case "barca-jesus":
      t.box([0, 0.15, 0], [1.6, 0.2, 0.4], P.madera);
      t.box([0, 0.27, 0], [1.3, 0.06, 0.32], "#6a4a2a");
      if (o.objeto === "barco") {
        t.box([0.1, 0.7, 0], [0.04, 0.9, 0.04], P.madera);
        return t.box([0.1, 0.75, 0], [0.04, 0.5, 0.45], "#e8dcc0");
      }
      // Its mast (Jesus sits in it: his own statue).
      return t.box([0.2, 0.6, 0], [0.04, 0.8, 0.04], P.madera);
    case "puente":
      for (let i = 0; i < 9; i++) {
        const a = (i / 8 - 0.5) * 2.1;
        t.box([((i - 4) / 4) * 1.15, 0.38 + 0.3 * Math.cos(a), 0], [0.3, 0.06, 0.5], P.madera, [0, 0, -Math.sin(a) * 0.5]);
      }
      // Its feet on both banks (the crowd on it: their own statues).
      for (const s of [-1, 1]) t.box([s * 1.2, 0.2, 0], [0.16, 0.4, 0.5], P.madera);
      return;
    case "tienda":
    case "puerta":
      t.box([0, 0.3, 0], [o.objeto === "puerta" ? 1.3 : 1.1, 0.6, 0.5], o.objeto === "puerta" ? P.piedra : "#e6d8b6");
      if (o.objeto === "puerta") t.box([0, 0.18, 0.05], [0.4, 0.36, 0.48], "#3a2c20");
      t.cone([0, 0.75, 0], [o.objeto === "puerta" ? 1.0 : 1.3, 0.3, 0.6], 0.4, "#6f7a78");
      if (o.objeto === "puerta") t.box([0, 0.95, 0], [0.7, 0.3, 0.4], "#a5432e");
      else t.box([0.45, 0.8, 0.2], [0.04, 0.5, 0.04], P.madera);
      return;
    case "carro":
      t.box([-0.2, 0.35, 0], [0.7, 0.3, 0.45], P.madera);
      for (const s of [-1, 1]) t.cone([-0.2, 0.2, s * 0.26], [0.35, 0.05, 0.35], 1, "#3a2c20", [Math.PI / 2, 0, 0]);
      {
        const saved = t.frame.clone();
        t.frame = saved.clone().multiply(new M4().compose(new V(0.55, 0, 0), new Q(), new V(0.65, 0.65, 0.65)));
        animal(t, { forma: "animal", animal: "vaca" }, x);
        t.frame = saved;
      }
      return;
    case "estela":
      t.box([0, 0.5, 0], [0.7, 1.0, 0.15], P.piedra);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) t.box([-0.24 + c * 0.16, 0.2 + r * 0.22, 0.08], [0.12, 0.16, 0.02], r % 2 === c % 2 ? "#a33a24" : "#f2ecdc");
      return;
    case "mariposa":
      for (const s of [-1, 1]) t.box([s * 0.12, 0.55, 0], [0.22, 0.03, 0.28], "#e3b24c", [0, 0, s * 0.4]);
      return t.box([0, 0.3, 0], [0.02, 0.5, 0.02], P.madera);
    case "loto":
      t.box([0, 0.3, 0], [0.03, 0.6, 0.03], P.hoja);
      return t.cone([0, 0.62, 0], [0.25, 0.12, 0.25], 1.6, "#5a7ad0");
    case "mil-budas":
      t.box([0, 0.5, -0.05], [1.3, 1.0, 0.06], P.piedra);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 6; c++) {
          t.box([-0.52 + c * 0.21, 0.12 + r * 0.24, 0.02], [0.12, 0.08, 0.06], P.ropas[(r + c) % P.ropas.length]!);
          t.box([-0.52 + c * 0.21, 0.2 + r * 0.24, 0.02], [0.05, 0.06, 0.05], P.oro);
        }
      return;
    case "monedas":
      for (let i = 0; i < 6; i++) t.cone([((i % 3) - 1) * 0.1, 0.02 + Math.floor(i / 3) * 0.03, (i % 2) * 0.06], [0.08, 0.02, 0.08], 1, P.oro);
      return;
    case "trigo":
      for (let i = 0; i < 9; i++) t.box([-0.35 + i * 0.09, 0.25, ((i * 7) % 3) * 0.06 - 0.06], [0.03, 0.5, 0.03], "#d9b85a", [0, 0, ((i % 3) - 1) * 0.12]);
      return;
    case "camilla":
      // The mat (the man on it: his own statue).
      return t.box([0, 0.05, 0], [1.0, 0.06, 0.4], "#8a5a34");
  }
}

/** One statue into the kit, in the current frame. */
function estatua(t: Talla, e: Estatua, x: Ctx) {
  if (e.forma === "persona") persona(t, e, x);
  else if (e.forma === "animal") animal(t, e, x);
  else objeto(t, e, x);
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** How far a person in profile turns towards the front (radians): the painting's profile, three quarters, so its face reads from the viewpoint. */
const PERFIL = 0.95;
/** Who the painting shows from the front (the Buddhas, the bodhisattvas, the goddess, Tláloc, the stele, the thousand Buddhas). */
const DE_FRENTE = new Set(["buda", "buda-ensenando", "buda-halo", "bodisatva", "padmapani", "diosa", "tlaloc", "glifos", "mil-budas"]);

/** How deep a terrace's slab is (each side of the mural's plane), in its band's heights. */
export const FONDO_TERRAZA = 0.22;

/**
 * A sphere's mural as statues on terraces, in the sphere's own frame (y its pole, its mural's face +z, its plane at
 * z = `plano` m; x to the right seen from the front), its body radius `r` m, inside its sphere of radius `R`: one
 * geometry. `disco`: each terrace a whole floor across the sphere (the Sun's: its floors stand on them, D79).
 */
export function estatuasDelMural(id: string, r: number, plano = 0, R = r * 1.06, disco = false): THREE.BufferGeometry {
  const t = new Talla();
  const pal = PALETAS[culturaDe(id)];
  const m = muralEnEstatuas(id);
  const v = new V();
  const nm = new THREE.Matrix3();
  const ground = new THREE.Color(pal.piedra).multiplyScalar(0.85).getHex();
  for (const piso of m.pisos) {
    const hr = (piso.arriba - piso.abajo) * r;
    const fondo = FONDO_TERRAZA * hr;
    const y0 = piso.abajo * r;
    const ys = piso.suelo * r;
    // The slab under the statues (the painted ground), as wide as the band where the sphere lets it, and its front edge of the frame's grey.
    const yFar = Math.max(Math.abs(y0), Math.abs(ys));
    const half = Math.min((piso.ancho * r) / 2, Math.sqrt(Math.max(0, (R - 1) ** 2 - yFar ** 2 - (Math.abs(plano) + fondo + 0.04 * hr) ** 2)));
    t.box([0, (y0 + ys) / 2, plano], [2 * half, Math.max(0.3, ys - y0), 2 * fondo], pal.piedra);
    t.box([0, y0 + 0.06 * hr, plano + fondo + 0.02 * hr], [2 * half, 0.12 * hr, 0.04 * hr], MURAL_FRAME.hex);
    if (disco) {
      // The terrace across the sphere BEHIND the statues (where the floors stand, D79), in strips: in front of them, nothing
      // (from the viewpoint, under a terrace up, a whole floor would hide its statues' feet).
      const rr = Math.sqrt(Math.max(0, R * R - ys * ys)) - 1;
      const back = plano - fondo;
      const n = 24;
      for (let i = 0; i < n; i++) {
        const xa = -rr + (2 * rr * i) / n;
        const xb = xa + (2 * rr) / n;
        const xm = Math.max(Math.abs(xa), Math.abs(xb));
        const zc = Math.sqrt(Math.max(0, rr * rr - xm * xm));
        const z1 = Math.min(back, zc);
        if (z1 <= -zc + 0.5) continue;
        t.box([(xa + xb) / 2, ys - 0.75, (z1 - zc) / 2], [xb - xa, 1.5, z1 + zc], MURAL_FRAME.hex);
      }
    }
    for (const s of piso.estatuas) {
      const e = ESTATUAS[s.token]!;
      const h = s.alto * r;
      // Its plinth, from the terrace up to its feet (the painted ground higher up: a hill, a bank).
      if (s.apoyo === "peana" && s.y > piso.suelo) t.box([s.x * r, (ys + s.y * r) / 2, plano], [Math.max(0.6 * s.ancho * r, 0.3 * h), s.y * r - ys, 1.2 * fondo], ground);
      // Built by itself, then made to fit: no taller than its height (crowns and plumes included), no wider than its width.
      const one = new Talla();
      estatua(one, e, { pal, ropa: pal.ropas[hash(s.escena + s.token + s.orden) % pal.ropas.length]!, acabado: "pintado" });
      let top = 0;
      let wx = 0;
      for (let i = 0; i < one.pos.length; i += 3) {
        top = Math.max(top, one.pos[i + 1]!);
        wx = Math.max(wx, Math.abs(one.pos[i]!));
      }
      let k = h * Math.min(1 / Math.max(1, top), (s.ancho * r) / h / Math.max(1e-6, 2 * wx));
      const persona = e.forma === "persona";
      const yaw = DE_FRENTE.has(s.token) ? 0 : persona ? s.dir * PERFIL : s.dir > 0 ? 0 : Math.PI;
      const feet = new V(s.x * r, s.y * r, plano);
      const turn = new Q().setFromAxisAngle(new V(0, 1, 0), yaw);
      // Inside its bubble: one near its rim (a flying apsara, a long elephant) is made a little smaller, about its feet.
      for (let i = 0; i < 3; i++) {
        const m0 = new M4().compose(feet, turn, new V(k, k, k));
        let far = 0;
        for (let j = 0; j < one.pos.length; j += 3) far = Math.max(far, v.set(one.pos[j]!, one.pos[j + 1]!, one.pos[j + 2]!).applyMatrix4(m0).length());
        if (far <= R - 0.5) break;
        k *= Math.max(0.3, (R - 0.5 - feet.length()) / Math.max(1e-6, far - feet.length()));
      }
      const mtx = new M4().compose(feet, turn, new V(k, k, k));
      nm.getNormalMatrix(mtx);
      for (let i = 0; i < one.pos.length; i += 3) {
        v.set(one.pos[i]!, one.pos[i + 1]!, one.pos[i + 2]!).applyMatrix4(mtx);
        t.pos.push(v.x, v.y, v.z);
        v.set(one.nor[i]!, one.nor[i + 1]!, one.nor[i + 2]!).applyMatrix3(nm).normalize();
        t.nor.push(v.x, v.y, v.z);
        t.col.push(one.col[i]!, one.col[i + 1]!, one.col[i + 2]!);
      }
    }
  }
  return t.geometry();
}
