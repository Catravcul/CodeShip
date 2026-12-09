import * as THREE from "three";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { ANILLO_ANACONDA, CAP_RING, LOBES, WATER_Y, lobeRadius } from "@modules/sanctuary-one/data/site";
import { CANALES } from "@modules/sanctuary-one/data/viajes";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { LOMO, aOrilla, anilloDesde, asomarse, escalaAnaconda, llevar, lomoPisos, tamanoAnaconda, usoGlobo, type P3, type PuntoLomo, type PulpoCerca, type TareaAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ANACONDA, CABEZA_ANCHO, esqueletoAnaconda, grosorEn, proporcionesAnaconda } from "@modules/fauna/data/morfologia/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import type { Floor } from "@modules/aerial-sanctuary/domain/walk";
import { FiguraMorfologica } from "./morfologia";

/**
 * The anaconda of sanctuary 1 (domain/anaconda.ts): there before the octopus, grown up (T39, D26), her head as wide as
 * the grown octopus' head (T40): 3,6 km long and 160 m thick. Her head is the morphology library's (its skull, jaw,
 * eyes, nostrils and stripes); her body, a smooth tube along the way of her head, olive with black blotches and a yellow
 * belly (the library's colours), under the water but for the top of her back (D30: `LOMO`), where one walks and rides.
 *
 * Her day (T40, D28): by day her head in the globe, level, swaying like a dancing snake, when the globe is free (it goes
 * in down the widest channel between the caps and up the nozzle); at dusk she swims round the island and the caps; at
 * night she sleeps with her head on the island's shore. She backs out of the globe when the octopus comes to sleep or an
 * octopus egg is in it, and out of the shore when she wakes.
 */
/** Her scale: her head as wide as the grown octopus' head (D26, T40). */
const ESCALA = escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO);
/** The way's points, m apart. */
const PASO = 2;
/** How fast she swims, m/s (ficción: her size; a lap of her ring in under two minutes). */
const NADA = 20;
/** Her body's rings, m apart, and the sides of each. */
const ANILLO_M = 8;
const LADOS = 16;
const PIEL = new THREE.Color(ANACONDA.paleta["piel"]!);
const MANCHA = new THREE.Color(ANACONDA.paleta["mancha"]!);
const VIENTRE = new THREE.Color(ANACONDA.paleta["vientre"]!);

const enTierraIsla = (x: number, z: number): boolean => LOBES.some((l, i) => l.r > 0 && l.name.startsWith("Isla:") && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));
const enHielo = (x: number, z: number): boolean => LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));
/** The channel between the caps she goes in by: the widest (its narrowest free width, measured across it). */
const CANAL = (() => {
  let best = CANALES[0] ?? 0;
  let ancho = -1;
  for (const c of CANALES) {
    const a = (c * Math.PI) / 180;
    let w = Infinity;
    for (let r = 120; r < ANILLO_ANACONDA.r - 10; r += 10) {
      let d = 0;
      while (d < 80 && !enHielo(r * Math.cos(a) - Math.sin(a) * d, r * Math.sin(a) + Math.cos(a) * d)) d += 1;
      let e = 0;
      while (e < 80 && !enHielo(r * Math.cos(a) + Math.sin(a) * e, r * Math.sin(a) - Math.cos(a) * e)) e += 1;
      w = Math.min(w, d + e);
    }
    if (w > ancho) {
      ancho = w;
      best = c;
    }
  }
  return (best * Math.PI) / 180;
})();
/** Where she lays her head at night: the island's side of the ring (its angle on the ring, CAP_RING), m. */
const ISLA = ((CAP_RING["Isla"]?.a ?? 210) * Math.PI) / 180;
/** Her head's pitch at most (rad): about level whatever her neck does. */
const CABECEO = 0.3;
/** How far in from the ring's centre she leaves the channel for the nozzle, m. */
const ADENTRO = 60;

type Modo = "anillo" | "entra" | "asomada" | "sale" | "orilla" | "dormida" | "despierta";

const angulo = (p: P3): number => Math.atan2(p.z - ANILLO_ANACONDA.z, p.x - ANILLO_ANACONDA.x);
/** How far ahead (anticlockwise) angle b is from a, rad [0, 2π). */
const delante = (a: number, b: number): number => (((b - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

export class AnacondaVista {
  private readonly fig: FiguraMorfologica;
  private readonly tubo: THREE.Mesh;
  private readonly pos: Float32Array;
  /** Her head's way: points PASO m apart (the line of the top of her back); her snout at `h` (an index), her body behind it. */
  private camino: P3[] = [];
  private h = 0;
  private modo: Modo = "anillo";
  /** Where she left the ring (the index). */
  private junta = 0;
  /** Her back now and a frame ago (points every PASO m from her snout), for floors and riding. */
  private lomo: PuntoLomo[] = [];
  private lomoAntes: PuntoLomo[] = [];
  /** Her size (m). */
  readonly tam = tamanoAnaconda(ESCALA);
  private readonly hl: number;
  private readonly hh: number;
  private readonly nAnillos: number;

  constructor(private readonly root: THREE.Object3D) {
    const p = proporcionesAnaconda(this.tam.real);
    this.hl = p.cabeza * this.tam.largo;
    this.hh = CABEZA_ANCHO * this.tam.grosor * 0.62;
    // Her head: the library's figure, without its body pieces (the tube draws it).
    this.fig = new FiguraMorfologica(ANACONDA);
    this.fig.root.name = "anaconda";
    this.fig.root.rotation.order = "YXZ";
    this.fig.remodelar(esqueletoAnaconda(p));
    for (const m of this.fig.mallas) if (/^(columna|cola|mancha|vientre)-/.test(String(m.userData["hueso"]))) m.visible = false;
    root.add(this.fig.root);
    // Her body: rings from her nape to her tail.
    this.nAnillos = Math.ceil((this.tam.largo - this.hl) / ANILLO_M) + 1;
    const n = this.nAnillos;
    this.pos = new Float32Array(n * LADOS * 3);
    const col = new Float32Array(n * LADOS * 3);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const s = this.hl + i * ANILLO_M;
      for (let k = 0; k < LADOS; k++) {
        const th = (k / LADOS) * Math.PI * 2;
        // Up is sin θ = 1: the back; down the belly.
        const alto = Math.sin(th);
        const lado = Math.cos(th) > 0 ? 1 : -1;
        // Round black blotches along her back, in two staggered rows (real: ADW), the top of her back included.
        const fila = Math.floor(s / (this.tam.grosor * 0.22) + (lado > 0 ? 0.5 : 0));
        const mancha = alto > -0.1 && fila % 2 === 0 && Math.abs(Math.cos(th) - lado * 0.35) < 0.4;
        c.copy(alto < -0.55 ? VIENTRE : mancha ? MANCHA : PIEL);
        col.set([c.r, c.g, c.b], (i * LADOS + k) * 3);
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < LADOS; k++) {
        const a = i * LADOS + k;
        const b = i * LADOS + ((k + 1) % LADOS);
        idx.push(a, a + LADOS, b, b, a + LADOS, b + LADOS);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    this.tubo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }));
    this.tubo.name = "anaconda-cuerpo";
    this.tubo.frustumCulled = false;
    root.add(this.tubo);
    // On her ring from the start, her head just past the globe's side.
    const m = Math.ceil(this.tam.largo / PASO) + 4;
    const a = Math.atan2(GLOBE.z - ANILLO_ANACONDA.z, GLOBE.x - ANILLO_ANACONDA.x) + 0.6;
    this.camino = anilloDesde(a - (m * PASO) / ANILLO_ANACONDA.r, ANILLO_ANACONDA, this.yLomo(), m * PASO + 200, PASO);
    this.h = m;
  }

  /** The figure of her head (for the hooks and the tests). */
  get figura(): FiguraMorfologica {
    return this.fig;
  }
  /** Her snout (the top of her head), world m. */
  get cabeza(): P3 {
    return this.punto(0);
  }
  get estado(): Modo {
    return this.modo;
  }
  /** The globe is free of her: her head is not in it nor on its way in or out. */
  get libre(): boolean {
    return this.modo !== "entra" && this.modo !== "asomada" && this.modo !== "sale";
  }
  /** Her back's line now (points every PASO m from her snout). */
  get lomoAhora(): readonly PuntoLomo[] {
    return this.lomo;
  }

  /** The floors of her back round (x, z) (D30: one walks on it), within `r` m. */
  pisos(x: number, z: number, r = 80): Floor[] {
    const cerca = this.lomo.filter((p) => Math.abs(p.x - x) < r && Math.abs(p.z - z) < r);
    return lomoPisos(cerca, (s) => this.radio(s), WATER_Y, LOMO);
  }
  /** How far she carried what stands on her back at (x, z) since the last frame (D30: one rides her). */
  lleva(x: number, z: number): { x: number; z: number } {
    return llevar({ x, z }, this.lomoAntes, this.lomo, 12);
  }

  /** Each frame: the hour, the octopuses as she sees them, whether an octopus egg is in the globe, and the clock (s). */
  update(dt: number, t: number, hour: number, pulpos: readonly PulpoCerca[], huevo = false): void {
    const tarea = usoGlobo(hour, pulpos, huevo);
    this.mueve(dt, tarea);
    this.dibuja(t);
  }

  private yLomo(): number {
    return WATER_Y + LOMO;
  }
  /** Her radius at `s` m from her snout. */
  private radio(s: number): number {
    return (grosorEn(s / this.tam.largo) * this.tam.grosor) / 2;
  }

  private alAnillo(): void {
    const last = this.camino[this.camino.length - 1]!;
    this.camino.push(...anilloDesde(angulo(last), ANILLO_ANACONDA, this.yLomo(), 300, PASO).slice(1));
  }

  private mueve(dt: number, tarea: TareaAnaconda): void {
    const v = NADA / PASO;
    const end = this.camino.length - 1;
    switch (this.modo) {
      case "anillo": {
        const aqui = angulo(this.camino[Math.min(end, Math.ceil(this.h))]!);
        const meta = tarea === "globo" ? CANAL : tarea === "dormir" ? ISLA : undefined;
        // At her way's turn (the channel to the globe, or the island at night) she leaves the ring.
        if (meta !== undefined && delante(aqui, meta) < (v * dt * PASO * 2) / ANILLO_ANACONDA.r + 0.004) {
          this.camino.length = Math.ceil(this.h) + 1;
          this.junta = this.camino.length - 1;
          const a = angulo(this.camino[this.junta]!);
          const via =
            tarea === "globo"
              ? asomarse(a, ANILLO_ANACONDA, GLOBE, this.yLomo(), GLOBE.centroY + this.hh / 2, this.hl, PASO, ADENTRO)
              : aOrilla(a, ANILLO_ANACONDA, enTierraIsla, this.yLomo(), 0, this.hh, this.hl, PASO);
          this.camino.push(...via.slice(1));
          this.modo = tarea === "globo" ? "entra" : "orilla";
          break;
        }
        this.h += v * dt;
        if (this.camino.length - 1 - this.h < 120) this.alAnillo();
        break;
      }
      case "entra":
      case "orilla": {
        const quiere = this.modo === "entra" ? "globo" : "dormir";
        if (tarea !== quiere) {
          this.modo = this.modo === "entra" ? "sale" : "despierta";
          break;
        }
        this.h = Math.min(end, this.h + v * 0.6 * dt);
        if (this.h >= end) this.modo = this.modo === "entra" ? "asomada" : "dormida";
        break;
      }
      case "asomada":
      case "dormida":
        if (tarea !== (this.modo === "asomada" ? "globo" : "dormir")) this.modo = this.modo === "asomada" ? "sale" : "despierta";
        break;
      case "sale":
      case "despierta":
        // Backing out the way she came; at the ring she swims on.
        this.h -= v * dt;
        if (this.h <= this.junta) {
          this.h = this.junta;
          this.camino.length = this.junta + 1;
          this.alAnillo();
          this.modo = "anillo";
        }
        break;
    }
    // Forget the way far behind her tail.
    const keep = Math.ceil(this.tam.largo / PASO) + 8;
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

  /**
   * Her back's line with the dancing sway in the globe (D28: «como una serpiente que baila»): her raised neck and head
   * swing a little from side to side and bob, more towards the head; elsewhere still (her body lies in her ring).
   */
  private lomoEn(s: number, t: number): P3 {
    const p = this.punto(s);
    if (this.modo !== "asomada" && this.modo !== "entra" && this.modo !== "sale") return p;
    const alto = Math.max(0, Math.min(1, (p.y - GLOBE.neckTop) / (GLOBE.centroY - GLOBE.neckTop)));
    if (alto <= 0) return p;
    const q = this.punto(s + 4);
    const dx = p.x - q.x;
    const dz = p.z - q.z;
    const n = Math.hypot(dx, dz);
    // Across her: square to her way (level) or to the way she came (up the axis).
    const fx = n > 0.5 ? -dz / n : -(GLOBE.z - this.camino[this.junta]!.z);
    const fz = n > 0.5 ? dx / n : GLOBE.x - this.camino[this.junta]!.x;
    const fn = Math.hypot(fx, fz) || 1;
    const w = alto * alto * 6 * Math.sin(t * 0.9 - s / 90);
    return { x: p.x + (fx / fn) * w, y: p.y + alto * alto * 1.5 * Math.sin(t * 0.6), z: p.z + (fz / fn) * w };
  }

  /** Her body along her way: the tube's rings round her back's line, and her head at its front. */
  private dibuja(t: number): void {
    const L = this.tam.largo;
    // Her back's line every PASO m (for the floors and the ride), and the centre of her body under it.
    this.lomoAntes = this.lomo;
    const lomo: PuntoLomo[] = [];
    for (let s = 0; s <= L; s += PASO) lomo.push({ ...this.lomoEn(s, t), s });
    this.lomo = lomo;
    const at = (s: number): P3 => {
      const i = Math.min(lomo.length - 2, Math.floor(s / PASO));
      const k = s / PASO - i;
      const a = lomo[i]!;
      const b = lomo[i + 1]!;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    };
    /** Her half-height under her back at s: her head's, blending into her body's behind it. */
    const bajo = (s: number): number => {
      const k = Math.max(0, Math.min(1, (s - this.hl) / (1.5 * this.hl)));
      return this.hh / 2 + (this.radio(s) - this.hh / 2) * k;
    };
    const T = new THREE.Vector3();
    const N = new THREE.Vector3(0, 1, 0);
    let nivel = 1;
    const B = new THREE.Vector3();
    const UP = new THREE.Vector3(0, 1, 0);
    /** Her centre at s and the frame of her section there (T along her, towards her head; N her back's up; B her side). */
    const marco = (s: number): THREE.Vector3 => {
      const a = at(Math.max(0, s - 2));
      const b = at(Math.min(L, s + 2));
      T.set(a.x - b.x, a.y - b.y, a.z - b.z).normalize();
      // Her back up wherever she lies along (the world's up, square to her); going up the nozzle, as the piece before.
      const u = UP.clone().addScaledVector(T, -UP.dot(T));
      const lvl = u.length();
      if (lvl > 0.2) N.copy(u.normalize());
      else N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N).normalize();
      const p = at(s);
      nivel = Math.min(1, lvl);
      // Under the line of her back by her half-height where she lies level; on it where she rises (the nozzle).
      const d = bajo(s) * nivel;
      return new THREE.Vector3(p.x, p.y, p.z).addScaledVector(N, -d);
    };
    const pos = this.pos;
    const ry = (s: number) => Math.max(this.radio(s) * 0.2, bajo(s));
    for (let i = 0; i < this.nAnillos; i++) {
      const s = Math.min(L, this.hl + i * ANILLO_M);
      const c = marco(s);
      const rx = this.radio(s) * (i === this.nAnillos - 1 ? 0.05 : 1);
      // Round where she rises (her frame turns there), her head's flatter height only where she lies level.
      const rv = rx + (ry(s) * (i === this.nAnillos - 1 ? 0.05 : 1) - rx) * nivel;
      for (let k = 0; k < LADOS; k++) {
        const th = (k / LADOS) * Math.PI * 2;
        const x = Math.cos(th) * rx;
        const y = Math.sin(th) * rv;
        const o = (i * LADOS + k) * 3;
        pos[o] = c.x + B.x * x + N.x * y;
        pos[o + 1] = c.y + B.y * x + N.y * y;
        pos[o + 2] = c.z + B.z * x + N.z * y;
      }
    }
    const g = this.tubo.geometry;
    (g.attributes["position"] as THREE.BufferAttribute).needsUpdate = true;
    g.computeVertexNormals();
    // Her head: its root at her nape, looking at her snout, her back up.
    const nuca = marco(this.hl);
    // (Her head is about level always, so the world's up is its up.)
    const arriba = UP;
    const hocico = marco(0);
    const z = hocico.clone().sub(nuca);
    if (z.lengthSq() < 1e-9) z.set(0, 0, 1);
    z.normalize();
    // Never looking up or down (D28: «no debe mirar para arriba sino al frente»): rising up the nozzle she holds her head
    // level, as a snake raising its body does, at most CABECEO from the horizontal; ahead, the way she goes (or came).
    const llano = Math.hypot(z.x, z.z);
    // (Only in the narrow nozzle, on her way up or down, does she tilt it as much as it needs to fit: nape below the
    // sphere's bottom, up to upright; ~150 m into the sphere, level.)
    const enEsfera = Math.max(0, Math.min(1, (nuca.y - GLOBE.neckTop - 40) / 120));
    const tope = Math.PI / 2 + (CABECEO - Math.PI / 2) * enEsfera;
    if (Math.abs(z.y) > Math.sin(tope)) {
      let hx = z.x;
      let hz = z.z;
      if (llano < 0.05) {
        const j = this.camino[this.junta]!;
        hx = GLOBE.x - j.x;
        hz = GLOBE.z - j.z;
      }
      const n = Math.hypot(hx, hz) || 1;
      z.set((hx / n) * Math.cos(tope), Math.sign(z.y) * Math.sin(tope), (hz / n) * Math.cos(tope));
    }
    let x = arriba.clone().cross(z);
    if (x.lengthSq() < 1e-6) x = new THREE.Vector3(1, 0, 0).cross(z);
    x.normalize();
    const y = z.clone().cross(x).normalize();
    const fig = this.fig;
    fig.root.position.copy(nuca);
    fig.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    fig.root.scale.setScalar(L);
    // Her tongue flicks now and then; her jaw stays shut.
    fig.aplicar({ giro: { lengua: [0, 0.2 * Math.sin(t * 9), 0] }, escala: { lengua: [1, 1, Math.sin(t * 0.7) > 0.6 ? 1 : 0.05] }, cuerpo: { y: 0, pitch: 0, roll: 0 } });
  }
}
