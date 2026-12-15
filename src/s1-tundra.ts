import * as THREE from "three";
import type { Walker } from "./adapters/input/walker";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { morfologia } from "@modules/fauna/data/morfologia";
import { LEMMING_COLLAR, MAMUT } from "@modules/fauna/data/morfologia/guardianes";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { enEstela, RECIBE_MAXIMO, type Bola } from "@modules/fauna/domain/guardia";
import { faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { GUARDIAN_TUNDRA_S1 } from "@modules/sanctuary-one/application/personajes";
import {
  ESCALA_MAMUT, FASES_LEMMING, FAUNA_TUNDRA, FUERA_TUNDRA, LEMMING_REAL, MAR_TUNDRA_Y, NACE_LEMMING_K, NIDO_LEMMING, RELOJ_LEMMING, TUNDRA, VIENTRE_LEMMING,
  alturaTundra, cicloMamut, guardiaMamut, rondaMamut, sitiosTundra, type SitioTundra,
} from "@modules/sanctuary-one/data/tundra-wrangel";

/**
 * K5 (B6, D163): LA TUNDRA DE LA ISLA WRANGEL, LA SEGUNDA PARTE DEL 1 (data/tundra-wrangel.ts; docs/design/santuario1-tundra.md).
 * Un trozo aparte (`import()`, como los microcosmos y las escenas tras las compuertas del 2): se carga al ir allí desde el
 * Mapa del 1 y se suelta al volver; mientras está abierta, el bucle del 1 le da el fotograma y no dibuja nada suyo.
 * Ella anda en primera persona por la tundra (el joystick la mueve, el otro mira); el Mapa del 1 lleva a sus sitios y,
 * con cualquier sitio del santuario de hielo, de vuelta. Se ve: el llano de tundra con sus manchas de nieve, los montes de
 * las osas, la costa con las morsas, las manadas, el ventisquero del lemming con su nido, y el mamut (3,6 km) rondando.
 */
export interface TundraHost {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: Walker;
  say(texto: string, s?: number): void;
  /** The place she goes to from the Mapa (a site id), if any. */
  readonly destino?: string;
}

/** Her eyes over the ground (m) and her pace (m/s: a run, nuestro; the tundra is wide and the Mapa takes her to each place). */
const OJOS_M = 1.65;
const PASO_MS = 6;
/** The young's wake is worked out every so many metres of its growth (nuestro). */
const PASO_ESTELA_M = 10;

export class TundraEscena {
  readonly scene = new THREE.Scene();
  private readonly R = rondaMamut();
  private readonly ciclo = cicloMamut(this.R);
  private readonly guardia = guardiaMamut(GUARDIAN_TUNDRA_S1.id);
  private readonly mamut = new FiguraMorfologica(MAMUT, { escala: ESCALA_MAMUT });
  /** The mother in her nest, and the emblem's young (or the one before it, grown) with the mammoth. */
  private readonly madre = new FiguraMorfologica(LEMMING_COLLAR, { escala: ESCALA_EMBLEMA });
  private readonly cria = new FiguraMorfologica(LEMMING_COLLAR, { escala: ESCALA_EMBLEMA });
  private readonly fauna: { f: FiguraMorfologica; c: { x: number; z: number }; r: number; a: number; v: number; gesto: "andar" | "comer" }[] = [];
  private readonly estelas = new Map<number, (t: number) => Bola[]>();
  private t = 0;
  /** The womb's clock (days, K5): its real seconds, held at the birth until the mammoth is by the nest (K2). */
  private relojS = 0;
  private k = 0;
  private espera = false;
  private yaw = 0;
  private pitch = 0;
  private readonly yo = { x: 0, z: 0 };
  private readonly farAntes: number;
  private readonly propios: THREE.Object3D[];
  readonly debug: Record<string, unknown>;

  constructor(private readonly host: TundraHost) {
    const s = this.scene;
    s.background = new THREE.Color(0xb8c8d8);
    s.fog = new THREE.Fog(0xc8d4de, 3000, 16000);
    s.add(new THREE.HemisphereLight(0xdfe8f4, 0x6a6448, 1.1));
    const sol = new THREE.DirectionalLight(0xfff0d8, 1.4);
    sol.position.set(-4000, 2500, 6000);
    s.add(sol);
    this.propios = [this.suelo(), this.mar(), this.ventisquero()];
    s.add(...this.propios);
    this.mamut.root.name = "mamut-tundra";
    s.add(this.mamut.root, this.madre.root, this.cria.root);
    this.poblar();
    // The wakes of its young, from its birth to grown (while the cover is up).
    const nace = LEMMING_REAL.criaM.value * ESCALA_EMBLEMA;
    const adulto = LEMMING_REAL.largoM.value * ESCALA_EMBLEMA;
    for (let k = nace; ; k = Math.min(adulto, k + PASO_ESTELA_M)) {
      this.estelas.set(k, enEstela(this.guardia, k, 0.4 * k).cuerpo);
      if (k >= adulto) break;
    }
    const ll = sitiosTundra().find((q) => q.id === "llegada")!;
    this.yo.x = ll.x;
    this.yo.z = ll.z;
    // Looking towards the nest and the mammoth's round.
    this.yaw = Math.atan2(-(NIDO_LEMMING.x - ll.x), -(NIDO_LEMMING.z - ll.z));
    this.pitch = 0.12;
    this.farAntes = host.camera.far;
    host.camera.far = 30000;
    host.camera.updateProjectionMatrix();
    if (host.destino) this.ir(host.destino);
    host.say("La tundra de la isla Wrangel, la segunda parte del santuario 1: su guardián, el mamut lanudo, ronda la tundra; su emblema, el lemming de collar, nace bajo la nieve. El Mapa lleva a sus sitios y de vuelta al santuario de hielo", 9);
    this.debug = { tundra: this, R: this.R, guardia: this.guardia, mamut: this.mamut, cria: this.cria, madre: this.madre };
  }

  // ── El sitio ──
  private suelo(): THREE.Mesh {
    const W = 2 * TUNDRA.half;
    const g = new THREE.PlaneGeometry(W, W, 220, 220);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = alturaTundra(x, z);
      pos.setY(i, y);
      // Tundra (brownish green), snow patches (by a noise of ours), the snowy mountains, the shingle of the shore.
      const mancha = Math.sin(x / 310) * Math.cos(z / 270) + 0.5 * Math.sin((x - z) / 190);
      if (y > 140 || mancha > 1.05) c.setRGB(0.93, 0.95, 0.97);
      else if (z > TUNDRA.costaZ - 320) c.setRGB(0.42, 0.4, 0.36);
      else c.setRGB(0.42 + 0.06 * Math.sin(x / 97), 0.44 + 0.05 * Math.cos(z / 83), 0.28);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    m.name = "suelo-tundra";
    return m;
  }

  private mar(): THREE.Mesh {
    const g = new THREE.PlaneGeometry(2 * TUNDRA.half, TUNDRA.half - TUNDRA.costaZ + 600);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3e5e78, roughness: 0.35, metalness: 0.1 }));
    m.position.set(0, MAR_TUNDRA_Y, (TUNDRA.costaZ - 300 + TUNDRA.half) / 2 + 300);
    m.name = "mar-tundra";
    return m;
  }

  /** The lemming's womb: the snow bank, open on the side of the round, and the nest of grass at its foot inside. */
  private ventisquero(): THREE.Group {
    const N = NIDO_LEMMING;
    const g = new THREE.Group();
    g.name = "nido-lemming";
    const y0 = alturaTundra(N.x, N.z);
    g.position.set(N.x, y0, N.z);
    // A dome of snow with a wedge cut out towards −z (outwards: the mammoth passes there).
    const nieve = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, Math.PI * 0.7, Math.PI * 1.6, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x9aa8b6 }));
    nieve.scale.set(N.nieve.r, N.nieve.alto, N.nieve.r);
    // Its opening (the missing wedge, round +z of the sphere's own frame) turned to −z: out, where the mammoth passes.
    nieve.rotation.y = Math.PI;
    g.add(nieve);
    const nido = new THREE.Mesh(new THREE.TorusGeometry(N.nidoR, N.nidoR * 0.45, 10, 24), new THREE.MeshStandardMaterial({ color: 0xb89a5a, roughness: 1 }));
    nido.rotation.x = Math.PI / 2;
    nido.position.set(0, N.nidoR * 0.3, -N.nieve.r * 0.35);
    nido.name = "nido-hierba";
    g.add(nido);
    return g;
  }

  /** The tundra's base fauna at ×2 (reglas.md §6.3) round its places, wandering slowly (nuestro). */
  private poblar(): void {
    const sitios = new Map(sitiosTundra().map((q) => [q.id, q]));
    let semilla = 7;
    const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    for (const e of FAUNA_TUNDRA) {
      const m = morfologia(e.id);
      const s = sitios.get(e.sitio);
      if (!m || !s) continue;
      for (let i = 0; i < e.n; i++) {
        const f = new FiguraMorfologica(m, { escala: FUERA_TUNDRA });
        f.root.name = `tundra-${e.id}-${i}`;
        this.scene.add(f.root);
        this.fauna.push({ f, c: { x: s.x + (azar() - 0.5) * s.r, z: s.z + (azar() - 0.5) * s.r }, r: 6 + azar() * s.r * 0.25, a: azar() * 6.28, v: (0.15 + azar() * 0.2) * (azar() < 0.5 ? 1 : -1), gesto: e.id === "morsa" || azar() < 0.4 ? "comer" : "andar" });
      }
    }
  }

  /** «Ir» from the Mapa: in front of the place (its edge), looking at it. */
  ir(sitio: string): boolean {
    const s: SitioTundra | undefined = sitiosTundra().find((q) => q.id === sitio);
    if (!s) return false;
    let c = { x: s.x, z: s.z };
    let r = s.r;
    if (s.id === "mamut") {
      const e = estadoDragon(this.R, this.t + this.ciclo);
      c = { x: e.en.x, z: e.en.z };
      r = MAMUT.largo.valor * ESCALA_MAMUT * 1.4;
    }
    if (s.id === "nido") r = NIDO_LEMMING.nieve.r * 1.25;
    // From the middle of the tundra towards it, stopping short of it (the nest: from outside, in front of its opening).
    const d = Math.hypot(c.x, c.z - 300) || 1;
    const u = s.id === "nido" ? { x: 0, z: 1 } : { x: c.x / d, z: (c.z - 300) / d };
    this.yo.x = c.x - u.x * (r + 60);
    this.yo.z = c.z - u.z * (r + 60);
    this.yaw = Math.atan2(-(c.x - this.yo.x), -(c.z - this.yo.z));
    this.pitch = s.id === "mamut" ? 0.3 : s.id === "nido" ? 0.15 : 0.05;
    this.host.say(`En: ${s.nombre}`, 4);
    return true;
  }

  /**
   * The young's body in the mammoth's wake at its size: the nearest of the sizes worked out as the scene is built (every
   * `PASO_ESTELA_M` from its birth to grown: `enEstela` takes tens of ms, never inside a frame).
   */
  private estela(largo: number): (t: number) => Bola[] {
    let best = 0;
    let d = Infinity;
    for (const k of this.estelas.keys()) if (Math.abs(k - largo) < d) (d = Math.abs(k - largo)), (best = k);
    return this.estelas.get(best)!;
  }

  private mamutCerca(): boolean {
    const N = { x: NIDO_LEMMING.x, y: alturaTundra(NIDO_LEMMING.x, NIDO_LEMMING.z), z: NIDO_LEMMING.z };
    return this.guardia.cuerpo(this.t).some((b) => Math.hypot(b.x - N.x, b.y - N.y, b.z - N.z) - b.r <= RECIBE_MAXIMO);
  }

  /** Where the mammoth's head is and where the emblem's young is now (the Mapa's «Personajes»). */
  dondeMamut(): { x: number; y: number; z: number } {
    const e = estadoDragon(this.R, this.t + this.ciclo);
    return { x: e.en.x, y: e.en.y, z: e.en.z };
  }
  dondeCria(): { x: number; y: number; z: number } {
    const p = this.cria.root.position;
    return { x: p.x, y: p.y, z: p.z };
  }

  /** What the HUD line says here. */
  linea(): string {
    const e = estadoDragon(this.R, this.t + this.ciclo);
    const f = faseEn(FASES_LEMMING, this.k).fase;
    return `Santuario 1 · Tundra de Wrangel · El mamut, ${e.label} · Lemming: ${this.espera ? "a punto de nacer, espera al mamut" : f.nombre}`;
  }

  frame(dt: number): void {
    this.t += dt;
    const w = this.host.walker;
    const look = w.look(dt);
    this.yaw += look.yaw;
    this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch + look.pitch));
    const mv = w.move();
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    this.yo.x += (fx * mv.forward - fz * mv.right) * PASO_MS * dt;
    this.yo.z += (fz * mv.forward + fx * mv.right) * PASO_MS * dt;
    const lim = TUNDRA.half - 50;
    this.yo.x = Math.max(-lim, Math.min(lim, this.yo.x));
    this.yo.z = Math.max(-lim, Math.min(TUNDRA.costaZ + 100, this.yo.z));
    const cam = this.host.camera;
    cam.position.set(this.yo.x, Math.max(MAR_TUNDRA_Y, alturaTundra(this.yo.x, this.yo.z)) + OJOS_M, this.yo.z);
    cam.rotation.set(0, 0, 0);
    cam.rotation.order = "YXZ";
    cam.rotation.y = this.yaw;
    cam.rotation.x = this.pitch;

    // The mammoth on its round (its feet on the ground: the figure stands on its root).
    const e = estadoDragon(this.R, this.t + this.ciclo);
    const m = this.mamut.root;
    m.position.set(e.en.x, alturaTundra(e.en.x, e.en.z), e.en.z);
    m.rotation.y = Math.atan2(e.rumbo.x, e.rumbo.z);
    this.mamut.animar(e.fase === "ronda" ? "andar" : "comer", this.t);

    // The womb's clock: held just before the birth while the mammoth is away (K2: it is born with it there).
    const k = kDeReloj(RELOJ_LEMMING, this.relojS + dt);
    this.espera = this.k < NACE_LEMMING_K && k >= NACE_LEMMING_K && !this.mamutCerca();
    if (!this.espera) this.relojS += dt;
    this.k = this.espera ? this.k : k;
    const v = VIENTRE_LEMMING.en(this.k);
    // The mother in the nest, always; the young, from its birth, out to the mammoth and with it.
    const N = NIDO_LEMMING;
    const ny = alturaTundra(N.x, N.z);
    this.madre.root.position.set(N.x, ny + N.nidoR * 0.4, N.z - N.nieve.r * 0.35);
    this.madre.animar("calma", this.t);
    const largo = v.lugar === "vientre" ? LEMMING_REAL.largoM.value * ESCALA_EMBLEMA : v.largo;
    // Before its birth the one before it (grown) goes with the mammoth (licencia, as the 2's crab).
    const b = this.estela(largo)(this.t);
    const centro = b.reduce((a, q) => ({ x: a.x + q.x / b.length, z: a.z + q.z / b.length }), { x: 0, z: 0 });
    let p = centro;
    if (v.lugar === "saliendo") {
      const u = Math.max(0, Math.min(1, (this.k - NACE_LEMMING_K) / 0.5));
      const s0 = { x: N.x, z: N.z - N.nieve.r * 0.35 };
      p = { x: s0.x + (centro.x - s0.x) * u, z: s0.z + (centro.z - s0.z) * u };
    }
    const c = this.cria.root;
    c.scale.setScalar(largo);
    c.position.set(p.x, alturaTundra(p.x, p.z), p.z);
    const head = b[0]!;
    c.rotation.y = Math.atan2(head.x - centro.x, head.z - centro.z);
    this.cria.animar("andar", this.t);

    for (const a of this.fauna) {
      a.a += (a.v * dt) / Math.max(1, a.r);
      const x = a.c.x + a.r * Math.cos(a.a);
      const z = a.c.z + a.r * Math.sin(a.a);
      a.f.root.position.set(x, Math.max(MAR_TUNDRA_Y, alturaTundra(x, z)), z);
      a.f.root.rotation.y = Math.atan2(-Math.sin(a.a) * Math.sign(a.v), Math.cos(a.a) * Math.sign(a.v));
      a.f.animar(a.gesto, this.t);
    }
  }

  dispose(): void {
    this.host.camera.far = this.farAntes;
    this.host.camera.updateProjectionMatrix();
    // Only its own meshes (the figures share their blocks with the 1's: FiguraMorfologica.dispose lets go of theirs).
    for (const o of this.propios)
      o.traverse((q) => {
        const m = q as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }
      });
    for (const f of [this.mamut, this.madre, this.cria, ...this.fauna.map((a) => a.f)]) f.dispose();
  }
}

export const crearTundra = (host: TundraHost): TundraEscena => new TundraEscena(host);
