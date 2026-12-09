import * as THREE from "three";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { ANILLO_ANACONDA, WATER_Y } from "@modules/sanctuary-one/data/site";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { anilloDesde, asomaHasta, entrada, escalaAnaconda, tamanoAnaconda, usoGlobo, type P3, type PulpoCerca } from "@modules/sanctuary-one/domain/anaconda";
import { ANACONDA, TRAMOS, TRAMOS_COLA, esqueletoAnaconda, proporcionesAnaconda, tramoLargo } from "@modules/fauna/data/morfologia/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { FiguraMorfologica } from "./morfologia";

/**
 * The anaconda of sanctuary 1 (domain/anaconda.ts): there before the octopus, grown up (T39, D26: no egg and no birth),
 * the morphology library's snake following the way of her head: round the caps on her ring with her back out of the
 * water (the bridge between caps), and up the globe's nozzle to rest her head in its middle while the octopus is not
 * there (D27); when she sees it coming to sleep she backs out the same way, and puts her head back once it has left.
 */
/** Her scale: her head 1,05 times as wide as the grown octopus' mantle (D26). */
const ESCALA = escalaAnaconda(proporciones(DIAS.adulto).manto * ML_ADULTO);
/** The way's points, m apart. */
const PASO = 2;
/** How fast she swims, m/s (ficción: her size; a lap of her ring in under two minutes). */
const NADA = 20;

type Modo = "anillo" | "entra" | "asomada" | "sale";

export class AnacondaVista {
  private readonly fig: FiguraMorfologica;
  /** Her head's way: points PASO m apart; her snout at `h` (an index, fractional), her body behind it. */
  private camino: P3[] = [];
  private h = 0;
  private modo: Modo = "anillo";
  /** Where she left the ring to go into the globe (the index). */
  private junta = 0;
  /** Her size (m). */
  readonly tam = tamanoAnaconda(ESCALA);

  constructor(private readonly root: THREE.Object3D) {
    this.fig = new FiguraMorfologica(ANACONDA);
    this.fig.root.name = "anaconda";
    this.fig.root.rotation.order = "YXZ";
    this.fig.remodelar(esqueletoAnaconda(proporcionesAnaconda(this.tam.real)));
    root.add(this.fig.root);
    // On her ring from the start, her head just past the globe's side.
    const n = Math.ceil(this.tam.largo / PASO) + 4;
    const a = Math.atan2(GLOBE.z - ANILLO_ANACONDA.z, GLOBE.x - ANILLO_ANACONDA.x) + 0.6;
    this.camino = anilloDesde(a - (n * PASO) / ANILLO_ANACONDA.r, ANILLO_ANACONDA, this.yNado(), n * PASO + 200, PASO);
    this.h = n;
  }

  /** The figure (for the hooks and the tests). */
  get figura(): FiguraMorfologica {
    return this.fig;
  }
  /** Her snout, world m. */
  get cabeza(): P3 {
    return this.punto(0);
  }
  get estado(): Modo {
    return this.modo;
  }
  /** The globe is free for the octopus: her head is not in it nor on its way in or out. */
  get libre(): boolean {
    return this.modo === "anillo";
  }

  /** Each frame: the hour, the octopuses as she sees them, and the clock (s). */
  update(dt: number, t: number, hour: number, pulpos: readonly PulpoCerca[]): void {
    this.mueve(dt, usoGlobo(hour, pulpos));
    this.pose(t, this.modo === "asomada" || this.modo === "anillo" && usoGlobo(hour, pulpos) === "globo");
  }

  private yNado(): number {
    // Her back out of the water: her centre 0,15 of her girth under the surface (the top 35 % out).
    return WATER_Y - 0.15 * this.tam.grosor;
  }

  private mueve(dt: number, tarea: "nadar" | "globo"): void {
    const tam = this.tam;
    const v = NADA / PASO;
    const end = this.camino.length - 1;
    switch (this.modo) {
      case "anillo": {
        if (tarea === "globo") {
          // Off the ring to the nozzle and up its axis to the globe's middle (as far as her girth lets her).
          this.camino.length = Math.ceil(this.h) + 1;
          const last = this.camino[this.camino.length - 1]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.junta = this.camino.length - 1;
          const alto = Math.min(GLOBE.centroY, WATER_Y + asomaHasta(GLOBE.neckWide, ESCALA));
          this.camino.push(...entrada(a, ANILLO_ANACONDA, GLOBE, this.yNado(), alto, PASO, tam.grosor * 0.5).slice(1));
          this.modo = "entra";
          break;
        }
        this.h += v * dt;
        if (this.camino.length - 1 - this.h < 120) {
          const last = this.camino[this.camino.length - 1]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.camino.push(...anilloDesde(a, ANILLO_ANACONDA, this.yNado(), 300, PASO).slice(1));
        }
        break;
      }
      case "entra":
        if (tarea !== "globo") this.modo = "sale";
        this.h = Math.min(end, this.h + v * 0.6 * dt);
        if (this.h >= end) this.modo = "asomada";
        break;
      case "asomada":
        if (tarea !== "globo") this.modo = "sale";
        break;
      case "sale":
        // Backing out the way she came; at the ring she swims on.
        this.h -= v * dt;
        if (this.h <= this.junta) {
          this.h = this.junta;
          this.camino.length = this.junta + 1;
          const last = this.camino[this.junta]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.camino.push(...anilloDesde(a, ANILLO_ANACONDA, this.yNado(), 300, PASO).slice(1));
          this.modo = "anillo";
        }
        break;
    }
    // Forget the way far behind her tail.
    const keep = Math.ceil(tam.largo / PASO) + 8;
    const drop = Math.floor(this.h) - keep;
    if (drop > 50 && this.modo === "anillo") {
      this.camino.splice(0, drop);
      this.h -= drop;
      this.junta -= drop;
    }
  }

  /** The point of her way `s` m behind her snout (the way's start if she is longer than it). */
  private punto(s: number): P3 {
    const f = Math.max(0, this.h - s / PASO);
    const i = Math.min(this.camino.length - 2, Math.floor(f));
    const k = f - i;
    const a = this.camino[i]!;
    const b = this.camino[i + 1] ?? a;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
  }

  /** Her body along her way: each piece turned as the way turns, swaying side to side as she swims. */
  private pose(t: number, quieta: boolean): void {
    const tam = this.tam;
    const fig = this.fig;
    const p = proporcionesAnaconda(tam.real);
    const Lm = tam.largo;
    const hl = p.cabeza * Lm;
    const tl = tramoLargo(p) * Lm;
    const amp = quieta ? 0.03 * tam.grosor : 0.15 * tam.grosor;
    const onda = Lm * 0.22;
    // Joints: the nape at hl, then one per piece; each a point of her way, swayed across it.
    const js: THREE.Vector3[] = [];
    for (let j = 0; j <= TRAMOS; j++) {
      const s = hl + j * tl;
      const q = this.punto(s);
      const r = this.punto(s + 2);
      const dx = q.x - r.x;
      const dz = q.z - r.z;
      const n = Math.hypot(dx, dz) || 1;
      const w = amp * Math.min(1, s / (Lm * 0.15)) * Math.sin((2 * Math.PI * s) / onda - t * 1.6);
      js.push(new THREE.Vector3(q.x + (-dz / n) * w, q.y, q.z + (dx / n) * w));
    }
    const snout = this.punto(0);
    const nape = js[0]!;
    // World orientation of each piece: +z towards the head, its back up (or as the piece before, going up the nozzle).
    let up = new THREE.Vector3(0, 1, 0);
    const orient = (from: THREE.Vector3, to: THREE.Vector3): THREE.Quaternion => {
      const z = to.clone().sub(from);
      if (z.lengthSq() < 1e-9) z.set(0, 0, 1);
      z.normalize();
      // Her back up wherever she lies along (never belly up); going up the nozzle, as the piece before.
      if (Math.abs(z.y) < 0.9) up = new THREE.Vector3(0, 1, 0);
      let x = up.clone().cross(z);
      if (x.lengthSq() < 1e-6) x = new THREE.Vector3(1, 0, 0).cross(z);
      x.normalize();
      const y = z.clone().cross(x).normalize();
      up = y;
      return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    };
    const qs = [orient(nape, new THREE.Vector3(snout.x, snout.y, snout.z))];
    for (let j = 0; j < TRAMOS; j++) qs.push(orient(js[j + 1]!, js[j]!));
    fig.root.position.copy(nape);
    fig.root.quaternion.copy(qs[0]!);
    fig.root.scale.setScalar(Lm);
    const giro: Record<string, [number, number, number]> = {};
    const e = new THREE.Euler();
    for (let j = 0; j < TRAMOS; j++) {
      const parent = qs[j]!;
      const local = parent.clone().invert().multiply(qs[j + 1]!);
      e.setFromQuaternion(local, "XYZ");
      giro[`${j >= TRAMOS - TRAMOS_COLA ? "cola" : "columna"}-${j}`] = [e.x, e.y, e.z];
    }
    // Her tongue flicks now and then; her jaw stays shut.
    giro["lengua"] = [0, 0.2 * Math.sin(t * 9), 0];
    fig.aplicar({ giro, escala: { lengua: [1, 1, Math.sin(t * 0.7) > 0.6 ? 1 : 0.05] }, cuerpo: { y: 0, pitch: 0, roll: 0 } });
  }
}
