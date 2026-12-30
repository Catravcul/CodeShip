import * as THREE from "three";
import { SIC_CANALES } from "@modules/sic/data/sic-datos";
import { gradosDe } from "@modules/sic/domain/sesion";

/**
 * EL CUERPO DE LOS MANDOS SIC (docs/design/sic-yoga.md; cast-love/earth/ice, yoga-SIC: propuesta): un maniquí de 1,75 m
 * con un nudo por cada uno de los 84 canales, que se mueve canal a canal con los objetivos de la sesión
 * (modules/sic/domain/sesion.ts). Su centro en gris claro, su lado izquierdo en verde agua y el derecho en naranja, como
 * la lámina de los mandos (YOG-SIC-CONTROLES-01.png); y cada lado con su letra en su mando: no solo el color.
 *
 * Nuestro, y solo para que se vea (el documento: «no usar valores de ejemplo como rangos humanos»; ejes y límites por
 * articulación, pendientes de su rig): las medidas del maniquí, qué giro hace cada grado y hasta dónde (`GIROS`).
 * Los canales que el documento da como opcionales o virtuales sin forma que mover (lengua, laringe, labios) tienen su
 * nudo y su mando, y no cambian la figura; la respiración ensancha el tórax y el abdomen.
 */
type Lado = "L" | "R" | "C";
interface Nudo {
  readonly id: string;
  readonly padre: string | null;
  readonly en: readonly [number, number, number];
  readonly lado: Lado;
  /** How thick its bone from its parent is, m (0: none drawn). */
  readonly hueso: number;
}
type Eje = "x" | "y" | "z" | "ty" | "tz" | "nada";
/** A degree's turn: about which axis, how far at +1 and at −1 (degrees, or m), and whether the right side mirrors it. */
type Giro = readonly [eje: Eje, mas: number, menos: number, espejo?: boolean];

const COLOR: Readonly<Record<Lado, number>> = { C: 0xcfdde6, L: 0x5fd4c4, R: 0xffb85a };

function nudos(): Nudo[] {
  const n: Nudo[] = [];
  const pon = (id: string, padre: string | null, en: readonly [number, number, number], lado: Lado, hueso: number): void => void n.push({ id, padre, en, lado, hueso });
  pon("root", null, [0, 0, 0], "C", 0);
  pon("pelvis", "root", [0, 0.95, 0], "C", 0);
  pon("lumbar", "pelvis", [0, 0.1, 0], "C", 0.04);
  pon("thorax", "lumbar", [0, 0.16, 0], "C", 0.04);
  pon("cervical", "thorax", [0, 0.27, 0], "C", 0.04);
  pon("head", "cervical", [0, 0.09, 0], "C", 0.035);
  pon("eyes", "head", [0, 0.12, 0.09], "C", 0);
  pon("jaw", "head", [0, 0.045, 0.05], "C", 0);
  pon("lips", "jaw", [0, 0.02, 0.05], "C", 0);
  pon("tongue", "jaw", [0, 0.012, 0.025], "C", 0);
  pon("larynx", "cervical", [0, 0.03, 0.04], "C", 0);
  pon("breath.thorax.virtual", "thorax", [0, 0.14, 0.1], "C", 0);
  pon("breath.diaphragm.virtual", "thorax", [0, 0.02, 0.1], "C", 0);
  pon("breath.abdomen.virtual", "lumbar", [0, 0.05, 0.1], "C", 0);
  for (const [l, s] of [["L", 1], ["R", -1]] as const) {
    pon(`scapula.${l}`, "thorax", [s * 0.07, 0.21, -0.03], l, 0.03);
    pon(`shoulder.${l}`, `scapula.${l}`, [s * 0.12, 0, 0.03], l, 0.03);
    pon(`elbow.${l}`, `shoulder.${l}`, [0, -0.29, 0], l, 0.035);
    pon(`forearm.${l}`, `elbow.${l}`, [0, -0.02, 0], l, 0);
    pon(`wrist.${l}`, `forearm.${l}`, [0, -0.24, 0], l, 0.028);
    pon(`palm.${l}`, `wrist.${l}`, [0, -0.045, 0], l, 0.022);
    pon(`thumb.${l}.CMC`, `palm.${l}`, [0, 0.01, 0.03], l, 0.009);
    pon(`thumb.${l}.MCP`, `thumb.${l}.CMC`, [0, -0.035, 0.02], l, 0.009);
    pon(`thumb.${l}.IP`, `thumb.${l}.MCP`, [0, -0.03, 0.005], l, 0.008);
    (["index", "middle", "ring", "little"] as const).forEach((d, i) => {
      pon(`digit.${l}.${d}.MCP`, `palm.${l}`, [0, -0.05, 0.03 - i * 0.02], l, 0.008);
      pon(`digit.${l}.${d}.PIP`, `digit.${l}.${d}.MCP`, [0, -0.04, 0], l, 0.0075);
      pon(`digit.${l}.${d}.DIP`, `digit.${l}.${d}.PIP`, [0, -0.027, 0], l, 0.007);
    });
    pon(`hip.${l}`, "pelvis", [s * 0.09, -0.04, 0], l, 0.05);
    pon(`knee.${l}`, `hip.${l}`, [0, -0.43, 0], l, 0.055);
    pon(`ankle.${l}`, `knee.${l}`, [0, -0.42, 0], l, 0.042);
    pon(`foot.${l}`, `ankle.${l}`, [0, -0.045, 0.02], l, 0.03);
    for (let k = 1; k <= 5; k++) {
      pon(`toe.${l}.${k}.MTP`, `foot.${l}`, [s * (-0.034 + (k - 1) * 0.017), 0, 0.13 - (k - 1) * 0.007], l, 0.011);
      pon(`toe.${l}.${k}.IP`, `toe.${l}.${k}.MTP`, [0, 0, 0.03 - (k - 1) * 0.003], l, 0.009);
    }
  }
  return n;
}
/** Where each one's last bone ends (a finger's tip, a toe's), from its last joint, m. */
const punta = (id: string): readonly [number, number, number] | undefined =>
  /^digit\..*\.DIP$/.test(id) ? [0, -0.022, 0] : /^thumb\..*\.IP$/.test(id) ? [0, -0.028, 0] : /^toe\..*\.IP$/.test(id) ? [0, 0, 0.022] : undefined;

/** What each degree of a kind of channel turns (ours, to see it move: not human ranges). */
function girosDe(id: string): readonly Giro[] {
  const p = id.split(".");
  switch (p[0]) {
    case "root": return [["tz", 0.3, -0.3], ["y", 70, -70]];
    case "pelvis": return [["y", 40, -40], ["x", 25, -25], ["z", 20, -20]];
    case "lumbar": case "thorax": case "cervical": return [["x", 35, -20], ["z", 25, -25], ["y", 35, -35]];
    case "head": return [["x", 30, -30]];
    case "eyes": return [["y", 30, -30], ["x", 25, -25], ["z", 10, -10]];
    case "jaw": return [["x", 22, 0]];
    case "scapula": return [["ty", 0.04, -0.02], ["y", -20, 15, true], ["z", 20, -10, true]];
    case "shoulder": return [["x", -170, 50], ["z", 170, -30, true], ["y", 70, -70, true]];
    case "elbow": return [["x", -145, 5], ["nada", 0, 0]];
    case "forearm": return [["y", 80, -80, true]];
    case "wrist": return [["x", -70, 70], ["z", 25, -25, true], ["y", 30, -30, true]];
    case "palm": return [["y", 40, -40, true], ["nada", 0, 0]];
    case "thumb": return p[2] === "CMC" ? [["z", -45, 10, true], ["x", -45, 10]] : [["z", -60, 10, true], ["nada", 0, 0]];
    case "digit": return [["z", -90, 20, true], ["nada", 0, 0]];
    case "hip": return [["x", -110, 20], ["z", 45, -20, true], ["y", 40, -40, true]];
    case "knee": return [["x", 140, -3], ["y", 15, -15, true]];
    case "ankle": return [["x", -25, 45], ["z", 20, -20, true]];
    case "foot": return [["y", 20, -20, true], ["nada", 0, 0]];
    case "toe": return [["x", 40, -40], ["nada", 0, 0]];
    default: return [];
  }
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const ARRIBA = new THREE.Vector3(0, 1, 0);

export class CuerpoSic {
  readonly root = new THREE.Group();
  private readonly nudo = new Map<string, THREE.Group>();
  private readonly en = new Map<string, THREE.Vector3>();
  private readonly marca = new Map<string, THREE.Mesh>();
  private readonly mat: Readonly<Record<Lado, THREE.MeshLambertMaterial>>;
  private readonly matMarca: THREE.MeshBasicMaterial;
  private readonly matPagina: THREE.MeshBasicMaterial;
  private readonly matToca: THREE.MeshBasicMaterial;
  private readonly torax: THREE.Mesh;
  private readonly abdomen: THREE.Mesh;
  private pagina: ReadonlySet<string> = new Set();

  constructor() {
    this.root.name = "sic-cuerpo";
    const m = (c: number): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 });
    this.mat = { C: m(COLOR.C), L: m(COLOR.L), R: m(COLOR.R) };
    this.matMarca = new THREE.MeshBasicMaterial({ color: 0x16242c });
    this.matPagina = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.matToca = new THREE.MeshBasicMaterial({ color: 0xff5a8a });
    const bola = new THREE.SphereGeometry(1, 10, 8);
    for (const d of nudos()) {
      const g = new THREE.Group();
      g.name = d.id;
      g.position.set(...d.en);
      this.en.set(d.id, g.position.clone());
      this.nudo.set(d.id, g);
      const padre = d.padre ? this.nudo.get(d.padre)! : this.root;
      padre.add(g);
      if (d.hueso > 0) padre.add(this.hueso(_a.set(0, 0, 0), _b.set(...d.en), d.hueso, this.mat[d.lado]));
      const fin = punta(d.id);
      if (fin) g.add(this.hueso(_a.set(0, 0, 0), _b.set(...fin), d.hueso * 0.9, this.mat[d.lado]));
      // Its joint: a dark bead, which lights when its pad is on the page.
      const r = /digit|thumb|toe/.test(d.id) ? 0.0085 : /breath|lips|tongue|larynx|eyes|jaw/.test(d.id) ? 0.012 : d.id === "root" ? 0.03 : 0.026;
      const q = new THREE.Mesh(bola, this.matMarca);
      q.scale.setScalar(r);
      g.add(q);
      this.marca.set(d.id, q);
    }
    // What has a body about its bones: head, chest, belly, hips, hands and feet.
    const cabeza = new THREE.Mesh(bola, this.mat.C);
    cabeza.scale.set(0.095, 0.115, 0.105);
    cabeza.position.set(0, 0.13, 0.005);
    this.nudo.get("head")!.add(cabeza);
    for (const s of [1, -1]) {
      const ojo = new THREE.Mesh(bola, this.matMarca);
      ojo.scale.setScalar(0.014);
      ojo.position.set(s * 0.035, 0, 0.012);
      this.nudo.get("eyes")!.add(ojo);
    }
    const quijada = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.07), this.mat.C);
    quijada.position.set(0, -0.012, 0.01);
    this.nudo.get("jaw")!.add(quijada);
    this.torax = new THREE.Mesh(bola, this.mat.C);
    this.torax.position.set(0, 0.13, 0);
    this.nudo.get("thorax")!.add(this.torax);
    this.abdomen = new THREE.Mesh(bola, this.mat.C);
    this.abdomen.position.set(0, 0.07, 0);
    this.nudo.get("lumbar")!.add(this.abdomen);
    const cadera = new THREE.Mesh(bola, this.mat.C);
    cadera.scale.set(0.15, 0.085, 0.1);
    cadera.position.set(0, 0.0, 0);
    this.nudo.get("pelvis")!.add(cadera);
    for (const [l, s] of [["L", 1], ["R", -1]] as const) {
      const mano = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 0.085), this.mat[l]);
      mano.position.set(0, -0.02, 0);
      this.nudo.get(`palm.${l}`)!.add(mano);
      const pie = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.035, 0.2), this.mat[l]);
      pie.position.set(s * 0.0, 0.005, 0.045);
      this.nudo.get(`foot.${l}`)!.add(pie);
      const hombro = new THREE.Mesh(bola, this.mat[l]);
      hombro.scale.setScalar(0.045);
      this.nudo.get(`shoulder.${l}`)!.add(hombro);
    }
    this.aplicar({}, { torax: 0, diafragma: 0, abdomen: 0 });
  }

  private hueso(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material): THREE.Mesh {
    const largo = a.distanceTo(b);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, largo, 8), m);
    h.position.copy(a).add(b).multiplyScalar(0.5);
    h.quaternion.setFromUnitVectors(ARRIBA, _b.clone().sub(a).normalize());
    return h;
  }

  /** Each channel to its target (a component per degree, −1…1), and her breath (−1…1 each). */
  aplicar(objetivos: Readonly<Record<string, readonly number[]>>, aire: { readonly torax: number; readonly diafragma: number; readonly abdomen: number }): void {
    for (const c of SIC_CANALES) {
      const g = this.nudo.get(c.id)!;
      const v = objetivos[c.id];
      const giros = girosDe(c.id);
      const base = this.en.get(c.id)!;
      let [x, y, z, ty, tz] = [0, 0, 0, 0, 0];
      const derecha = c.id.includes(".R");
      gradosDe(c.id).forEach((_, i) => {
        const q = giros[i];
        const k = v?.[i] ?? 0;
        if (!q || k === 0) return;
        const cuanto = (k > 0 ? k * q[1] : -k * q[2]) * (q[3] && derecha ? -1 : 1);
        if (q[0] === "x") x += cuanto;
        else if (q[0] === "y") y += cuanto;
        else if (q[0] === "z") z += cuanto;
        else if (q[0] === "ty") ty += k > 0 ? k * q[1] : -k * q[2];
        else if (q[0] === "tz") tz += k > 0 ? k * q[1] : -k * q[2];
      });
      g.rotation.set(THREE.MathUtils.degToRad(x), THREE.MathUtils.degToRad(y), THREE.MathUtils.degToRad(z));
      g.position.set(base.x, base.y + ty, base.z + tz);
      // What has no turn of its own shows that it is held: its bead grows with its channel.
      const m = this.marca.get(c.id)!;
      const r = /digit|thumb|toe/.test(c.id) ? 0.0085 : /breath|lips|tongue|larynx|eyes|jaw/.test(c.id) ? 0.012 : c.id === "root" ? 0.03 : 0.026;
      const suelto = Math.max(0, ...gradosDe(c.id).map((_, i) => (giros[i] && giros[i]![0] !== "nada" ? 0 : Math.abs(v?.[i] ?? 0))));
      m.scale.setScalar(r * (this.pagina.has(c.id) ? 1.5 : 1) * (1 + suelto));
    }
    this.torax.scale.set(0.15 * (1 + 0.05 * aire.torax + 0.02 * aire.diafragma), 0.15, 0.1 * (1 + 0.12 * aire.torax + 0.04 * aire.diafragma));
    this.abdomen.scale.set(0.125 * (1 + 0.03 * aire.abdomen), 0.1, 0.09 * (1 + 0.16 * aire.abdomen + 0.06 * aire.diafragma));
  }

  /** The channels whose pads are on the page (their beads light), and those she holds now. */
  resaltar(pagina: readonly string[], tocados: ReadonlySet<string> = new Set()): void {
    this.pagina = new Set(pagina);
    for (const [id, m] of this.marca) m.material = tocados.has(id) ? this.matToca : this.pagina.has(id) ? this.matPagina : this.matMarca;
  }

  /** Where a channel's joint is now, in the world (the camera looks at the page's). */
  donde(id: string, out = new THREE.Vector3()): THREE.Vector3 {
    return this.nudo.get(id)!.getWorldPosition(out);
  }

  dispose(): void {
    this.root.traverse((o) => void ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.dispose()));
    for (const m of [...Object.values(this.mat), this.matMarca, this.matPagina, this.matToca]) m.dispose();
  }
}
