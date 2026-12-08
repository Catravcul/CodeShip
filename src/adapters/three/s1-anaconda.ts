import * as THREE from "three";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { ANILLO_ANACONDA, WATER_Y } from "@modules/sanctuary-one/data/site";
import { EGG } from "@modules/sanctuary-one/domain/pulpo";
import {
  HUEVO_ANACONDA,
  alturaHuevo,
  anacondaHuevo,
  anilloDesde,
  asomaHasta,
  edadDe,
  entrada,
  escalaAnaconda,
  salida,
  tamanoAnaconda,
  tramoAnaconda,
  type AnacondaEstado,
  type P3,
} from "@modules/sanctuary-one/domain/anaconda";
import { ANACONDA, TRAMOS, TRAMOS_COLA, enroscada, esqueletoAnaconda, proporcionesAnaconda, tramoLargo } from "@modules/fauna/data/morfologia/anaconda";
import { FiguraMorfologica } from "./morfologia";

/**
 * The anaconda of sanctuary 1 (T27, domain/anaconda.ts): the egg that falls from the sky into the globe and floats in
 * it, the young one coiled inside its membrane, and once born the snake itself, the morphology library's, following the
 * way of her head: out of the globe down its nozzle, round the caps on her ring with her back out of the water, still in
 * the sun (the bridge between caps), and peeking into the globe up its nozzle as far as her girth lets her, then backing
 * out the same way.
 */
const ESCALA = escalaAnaconda(GLOBE.neckWide);
/** The way's points, m apart. */
const PASO = 2;
/** How fast she swims, m/s (ficción: her size; a lap of her ring in ~4 minutes). */
const NADA = 8;
/** How long her head stays in the globe, s. */
const ASOMADA_S = 25;

/** Where her egg floats in the globe: halfway between the nozzle's top and the octopus egg's bottom, on its axis. */
export const REPOSO_HUEVO = (GLOBE.neckTop + GLOBE.bellyY - (GLOBE.embryo * EGG.length) / 2) / 2;

type Modo = "anillo" | "entra" | "asomada" | "sale" | "nace";

export class AnacondaVista {
  private readonly huevo: THREE.Group;
  private readonly membrana: THREE.Mesh;
  private readonly cria: FiguraMorfologica;
  private fig: FiguraMorfologica | null = null;
  /** Her head's way: points PASO m apart; her snout at `h` (an index, fractional), her body behind it. */
  private camino: P3[] = [];
  private h = 0;
  private modo: Modo = "anillo";
  private espera = 0;
  /** Where she left the ring to peek in (the index), and the day she did. */
  private junta = 0;
  private asomoDia = -1;
  private real = 0;
  private creceVisto = -1;
  /** Her size now (m) and the way's height at the surface for her (her back out of the water). */
  tam = tamanoAnaconda(0, ESCALA);

  constructor(private readonly root: THREE.Object3D) {
    this.huevo = new THREE.Group();
    this.huevo.name = "huevo-anaconda";
    const u = tamanoAnaconda(0, ESCALA).largo;
    this.membrana = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xe8e2c8, transparent: true, opacity: 0.38, roughness: 0.3, depthWrite: false }),
    );
    this.membrana.scale.set(HUEVO_ANACONDA.ancho * u, HUEVO_ANACONDA.largo * u, HUEVO_ANACONDA.ancho * u);
    this.huevo.add(this.membrana);
    this.cria = new FiguraMorfologica(ANACONDA);
    this.cria.root.name = "anaconda-cria";
    this.cria.remodelar(esqueletoAnaconda(proporcionesAnaconda(tamanoAnaconda(0, ESCALA).real)));
    this.huevo.add(this.cria.root);
    this.huevo.visible = false;
    root.add(this.huevo);
  }

  /** The figure of the grown one (for the hooks and the tests). */
  get figura(): FiguraMorfologica | null {
    return this.fig;
  }
  /** Her snout, world m. */
  get cabeza(): P3 | undefined {
    return this.fig ? this.punto(0) : undefined;
  }
  get estado(): Modo {
    return this.modo;
  }

  /** Each frame: the state (domain/anaconda.ts), the day (days, fractional) and the hour, and the clock (s). */
  update(dt: number, t: number, e: AnacondaEstado, ahora: number, hour: number): void {
    this.dibujaHuevo(e, t);
    if (e.nacida === undefined) {
      if (this.fig) {
        this.fig.dispose();
        this.fig = null;
      }
      return;
    }
    const dias = edadDe(e.nacida, ahora);
    const tam = tamanoAnaconda(dias, ESCALA);
    this.tam = tam;
    if (!this.fig) this.nace(e, tam);
    if (Math.abs(tam.real - this.real) > 0.005) {
      this.fig!.remodelar(esqueletoAnaconda(proporcionesAnaconda(tam.real)));
      this.real = tam.real;
    }
    this.mueve(dt, hour, Math.floor(ahora), tam, dias);
    this.pose(t, tam, tramoAnaconda(hour).que === "sol" && this.modo === "anillo");
  }

  private yNado(tam = this.tam): number {
    // Her back out of the water: her centre 0,15 of her girth under the surface (the top 35 % out).
    return WATER_Y - 0.15 * tam.grosor;
  }

  /** Born: out of her egg in the globe, head first down the nozzle and out to the ring (or, loading a game, on it). */
  private nace(e: AnacondaEstado, tam: ReturnType<typeof tamanoAnaconda>): void {
    this.fig = new FiguraMorfologica(ANACONDA);
    this.fig.root.name = "anaconda";
    this.fig.root.rotation.order = "YXZ";
    this.root.add(this.fig.root);
    const n = Math.ceil(tam.largo / PASO) + 4;
    const a = Math.atan2(GLOBE.z - ANILLO_ANACONDA.z, GLOBE.x - ANILLO_ANACONDA.x) + 0.6;
    if (e.huevo) {
      // Her body behind her, up the globe's axis above the egg; her head going down.
      const egg = { x: GLOBE.x, y: REPOSO_HUEVO, z: GLOBE.z };
      const atras = Array.from({ length: n }, (_, i) => ({ x: egg.x, y: egg.y + (n - i) * PASO, z: egg.z }));
      this.camino = [...atras, ...salida(egg, a, ANILLO_ANACONDA, this.yNado(tam), PASO)];
      this.h = n;
      this.modo = "nace";
    } else {
      const a0 = a - (n * PASO) / ANILLO_ANACONDA.r;
      this.camino = anilloDesde(a0, ANILLO_ANACONDA, this.yNado(tam), n * PASO + 200, PASO);
      this.h = n;
      this.modo = "anillo";
    }
  }

  private mueve(dt: number, hour: number, dia: number, tam: ReturnType<typeof tamanoAnaconda>, dias: number): void {
    const tramo = tramoAnaconda(hour).que;
    const v = NADA / PASO;
    const end = this.camino.length - 1;
    switch (this.modo) {
      case "nace":
      case "anillo": {
        if (this.modo === "nace" && this.h >= end - 2) this.modo = "anillo";
        if (this.modo === "anillo" && tramo === "asomarse" && this.asomoDia !== dia) {
          // Off the ring to the nozzle and up it, as far as her girth lets her.
          this.asomoDia = dia;
          this.camino.length = Math.ceil(this.h) + 1;
          const last = this.camino[this.camino.length - 1]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.junta = this.camino.length - 1;
          const alto = Math.min(GLOBE.bellyY, 32 + asomaHasta(dias, GLOBE.neckWide, ESCALA));
          this.camino.push(...entrada(a, ANILLO_ANACONDA, GLOBE, this.yNado(tam), alto, PASO).slice(1));
          this.modo = "entra";
          break;
        }
        if (tramo !== "sol" || this.modo === "nace") this.h += v * dt;
        if (this.camino.length - 1 - this.h < 120 && this.modo === "anillo") {
          const last = this.camino[this.camino.length - 1]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.camino.push(...anilloDesde(a, ANILLO_ANACONDA, this.yNado(tam), 300, PASO).slice(1));
        }
        break;
      }
      case "entra":
        this.h = Math.min(end, this.h + v * 0.6 * dt);
        if (this.h >= end) {
          this.modo = "asomada";
          this.espera = ASOMADA_S;
        }
        break;
      case "asomada":
        if ((this.espera -= dt) <= 0) this.modo = "sale";
        break;
      case "sale":
        // Backing out the way she came; at the ring she swims on.
        this.h -= v * 0.5 * dt;
        if (this.h <= this.junta) {
          this.h = this.junta;
          this.camino.length = this.junta + 1;
          const last = this.camino[this.junta]!;
          const a = Math.atan2(last.z - ANILLO_ANACONDA.z, last.x - ANILLO_ANACONDA.x);
          this.camino.push(...anilloDesde(a, ANILLO_ANACONDA, this.yNado(tam), 300, PASO).slice(1));
          this.modo = "anillo";
        }
        break;
    }
    // Grown longer than the way behind her (a jump of days): the way goes on straight behind her tail.
    const falta = Math.ceil(tam.largo / PASO) + 2 - Math.floor(this.h);
    if (falta > 0 && this.camino.length > 1) {
      const a = this.camino[0]!;
      const b = this.camino[1]!;
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) || 1;
      const ext = Array.from({ length: falta }, (_, i) => {
        const k = ((falta - i) * PASO) / d;
        return { x: a.x + (a.x - b.x) * k, y: a.y + (a.y - b.y) * k, z: a.z + (a.z - b.z) * k };
      });
      this.camino.unshift(...ext);
      this.h += falta;
      this.junta += falta;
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
  private pose(t: number, tam: ReturnType<typeof tamanoAnaconda>, quieta: boolean): void {
    const fig = this.fig!;
    const p = proporcionesAnaconda(tam.real);
    const Lm = tam.largo;
    const hl = p.cabeza * Lm;
    const tl = tramoLargo(p) * Lm;
    const amp = quieta || this.modo === "asomada" ? 0.05 * tam.grosor : 0.35 * tam.grosor;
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

  private dibujaHuevo(e: AnacondaEstado, t: number): void {
    const h = e.huevo;
    this.huevo.visible = !!h;
    if (!h) return;
    const look = anacondaHuevo(h.k);
    const y = alturaHuevo(h.seg, GLOBE.topY, REPOSO_HUEVO);
    this.huevo.position.set(GLOBE.x, y, GLOBE.z);
    // It turns slowly as it falls and floats.
    this.huevo.rotation.set(0.25 * Math.sin(t * 0.3), t * 0.08, 0.2);
    const mat = this.membrana.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.38 * look.membrana;
    this.membrana.visible = look.membrana > 0.01;
    // The young one coiled inside, growing; once she is out (her figure takes over) it is gone.
    const u = tamanoAnaconda(0, ESCALA).largo;
    this.cria.root.visible = e.nacida === undefined;
    this.cria.aplicar({ giro: { ...enroscada(3.5), craneo: [0.1 * Math.sin(t), 0, 0] }, escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } });
    // Centred in the egg: its coil's middle (measured once per size) on the egg's centre.
    if (Math.abs(look.crece - this.creceVisto) > 0.01) {
      this.creceVisto = look.crece;
      this.cria.root.scale.setScalar(u * look.crece);
      this.cria.root.position.set(0, 0, 0);
      this.huevo.updateMatrixWorld(true);
      const c = new THREE.Box3().setFromObject(this.cria.root).getCenter(new THREE.Vector3());
      this.huevo.worldToLocal(c);
      this.cria.root.position.copy(c.negate());
    }
  }
}
