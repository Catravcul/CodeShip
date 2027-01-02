import * as THREE from "three";
import { rumboDe } from "@modules/magia/domain/impulso";
import { ImpulsoVuelo } from "./adapters/three/impulso-vuelo";
import type { CubeFigure } from "./adapters/three/interior/figure";
import type { SerEnEscena } from "./grimorio-jugadora";
import type { Retar } from "./duelos-fauna";
import { BUCEO_MS, FLOTA_M, bucear } from "@modules/sabana/domain/buceo";

/**
 * AN ESCENARIO OF ITS OWN, opened by the standalone page (src/escena-suelta.ts) with its host: the selva and the fight
 * building (Berón 2026-12-17). The page gives it the sticks, the pad, the grimorio, the settings and the Mapa; the scene
 * gives its world, where she can stand, its places and what is at hand (the orange button).
 *
 * `Paseo` is the plain walk every such scene shares: a floor height and walls as functions, first or third person.
 */
export interface Sitio {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
  /** Its chip in the Mapa. */
  readonly cat: string;
}

export interface AlAlcance {
  readonly label: string;
  /** The button's one word («Combate», «Puerta»). */
  readonly word?: string;
  readonly puerta?: boolean;
  /** Its own picture (without it, a challenge's or the door's). */
  readonly icon?: string;
  run(): void;
}

export interface Mando {
  readonly forward: number;
  readonly right: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly tercera: boolean;
  /** Third person: what the finger on the free part of the screen adds to her look (Walker.libre), radians. */
  libre?(dt: number, pitch: number, min: number, max: number): { readonly yaw: number; readonly pitch: number };
  /** m/s of her gear now. */
  readonly velocidad: number;
}

export interface EscenaPropia {
  readonly scene: THREE.Scene;
  frame(dt: number, m: Mando): void;
  linea(): string;
  sitios(): readonly Sitio[];
  ir(id: string): void;
  aqui(): AlAlcance | undefined;
  /** A challenge or a cinematic owns the screen: the pad and the corner hide. */
  ocupada(): boolean;
  /** Where she stands (the grimorio's spells). */
  pies(): { x: number; y: number; z: number };
  /** Her walk (and flight: the grimorio's «Volar», Berón 2026-12-17 «no puedo volar en la selva ni dentro del edificio»). */
  readonly paseo: Paseo;
  /**
   * Every animal of an escenario can be challenged to a friendly duel (reglas.md §6.7; Berón 2027-01-02): its fauna, or
   * why it has none to challenge. Required, so that no new escenario is left without it.
   */
  readonly retar: Retar;
  /** The beings about her (the revealing spells, the echo). */
  seres?(): readonly SerEnEscena[];
  /** Its fauna's own window (the polo, Berón 2026-12-17 15:44): homes and animals on a map, to go to or follow. */
  vistaFauna?(): VistaFauna;
  /** She is following someone (the stick says so: walker.sigue). */
  siguiendo?(): boolean;
}

/** What the Fauna window shows and does (ui/fauna-window.ts). Coordinates: x east, z south, m. */
export interface VistaFauna {
  readonly titulo: string;
  /** The escenario's radius (its barrier), m. */
  readonly radio: number;
  /** The ground's colour at a point (the map's background). */
  fondo(x: number, z: number): string;
  hogares(): readonly {
    readonly id: string;
    readonly especie: string;
    readonly nombreEspecie: string;
    readonly nombre: string;
    readonly desc: string;
    readonly padre: string;
    readonly caben: number;
    /** Its pack: how many families, what it is called and why it lives so. */
    readonly manada: { readonly familias: number; readonly nombre: string; readonly porque: string };
    /** Why its kind chose this place (its safety). */
    readonly seguridad: string;
    readonly fuente: string;
    readonly x: number;
    readonly z: number;
  }[];
  animales(): readonly { readonly id: string; readonly especie: string; readonly nombreEspecie: string; readonly rol: string; readonly familia: number; readonly donde: "casa" | "cerca" | "nomada"; readonly x: number; readonly z: number }[];
  ella(): { readonly x: number; readonly z: number };
  /** Take her to a home (`hogar:<kind>`) or by an animal (its id), at a safe distance. */
  ir(id: string): void;
  /** Take her by it and follow it until she moves the stick. */
  seguir(id: string): void;
}

/** Where she can be: the floor's height under a point (undefined: not there: a wall, a gap) and the water's top, if any. */
export interface Terreno {
  suelo(x: number, z: number): number | undefined;
  /** The water's surface over a point (she swims where it is over her waist). */
  agua?(x: number, z: number): number | undefined;
  /** Its water can be dived in (a function: only where it says): X goes down, A up, and forward goes where she looks (sabana/domain/buceo.ts). */
  readonly buceo?: boolean | ((x: number, z: number) => boolean);
  /** Indoors: the ceiling's height over a point (her flight stops 0,3 m under it). */
  techo?(x: number, z: number): number | undefined;
  /**
   * The floor the third-person camera keeps over, where it is not `suelo`: a scene whose `suelo` has things she can
   * stand on that the camera must not be lifted onto (a boulder behind her would throw it metres up).
   */
  sueloCamara?(x: number, z: number): number | undefined;
}

const EYE = 1.6;
const ALTO_FIGURA_M = 1.7;
const QUIETA = { x: 0, y: 0, z: 0 } as const;
/** From this speed she flies leaning far into it (the fast gears). */
const VUELO_RAPIDO_MS = 30;
/** How high over the water an edge can be for her to climb out of it swimming, m (an arm's reach: ~0,8 m). */
export const SALIR_AGUA_M = 0.8;

export class Paseo {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  pitch = 0;
  nada = false;
  /** «Volar» (the grimorio): in the air, A climbs and X goes down (MANDO_VUELO); `aterrizar` sets her down. */
  volando = false;
  /** Under the water (a `Terreno` with `buceo`): she stays at her depth until she comes up to the top. */
  bucea = false;
  /** Carried (a carpet's trip moves her): she stands on it and gives no impulse. */
  llevada = false;
  /** Something else moves her, her figure and the camera now (a friendly duel: src/duelos-fauna.ts). */
  ajeno = false;
  subir = false;
  bajar = false;
  protected posando = false;
  private sePuedeBucear(): boolean {
    const b = this.terreno.buceo;
    return typeof b === "function" ? b.call(this.terreno, this.x, this.z) : !!b;
  }
  private paso = 0;
  private reloj = 0;
  /** Made the first time she flies. */
  private impulso?: ImpulsoVuelo;
  /**
   * Knocked down (an animal's charge or hold: Berón 2026-12-17 16:18 «me tocaron pero no me derrumbaban realmente»):
   * seconds left on the ground. She cannot walk; the eye drops to the ground and tilts; her figure lies prone.
   */
  derribada = 0;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    public terreno: Terreno,
    /** Her figure, for whoever moves her meanwhile (a duel). */
    readonly figura?: { readonly g: THREE.Object3D; readonly f: CubeFigure },
  ) {}

  poner(x: number, z: number, yaw = this.yaw): void {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.y = this.terreno.suelo(x, z) ?? this.y;
    this.bucea = false;
  }

  /** Thrown to the ground for `s` seconds (out of the air too: she falls). */
  derribar(s = 3): void {
    this.derribada = Math.max(this.derribada, s);
    this.volando = this.posando = this.bucea = false;
    this.subir = this.bajar = false;
  }

  despegar(): string | undefined {
    if (this.derribada > 0) return "Estás en el suelo: levántate antes de volar";
    if (this.bucea) return "Estás bajo el agua: sube a la superficie para volar";
    this.volando = true;
    this.posando = false;
    this.y += 0.6;
    return undefined;
  }
  aterrizar(): string | undefined {
    this.posando = true;
    return undefined;
  }
  /** Out of the air (and the water) at once: whoever calls puts her where she is to be. */
  posar(): void {
    this.volando = this.posando = this.bucea = false;
    this.subir = this.bajar = false;
  }
  /** Taken straight under the water (the Mapa), out of the air if she was in it. */
  sumergir(y: number): void {
    this.volando = this.posando = false;
    this.bucea = this.nada = true;
    this.y = y;
  }

  /** A frame in which something else moves her (a challenge): what she gave in the air dies away. */
  ajena(dt: number): void {
    this.impulso?.update(dt, undefined, ALTO_FIGURA_M);
  }

  frame(dt: number, m0: Mando): void {
    if (this.ajeno) return this.ajena(dt);
    const caida = this.derribada > 0;
    if (caida) this.derribada = Math.max(0, this.derribada - dt);
    // On the ground she only looks round (the stick does not walk her).
    const m: Mando = caida ? { ...m0, forward: 0, right: 0 } : m0;
    this.yaw += m.yaw;
    this.pitch = Math.max(-1.2, Math.min(1.1, this.pitch + m.pitch));
    const sp = m.velocidad * (this.nada && !this.volando ? 0.45 : 1);
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    // Under the water forward goes where she looks: level only as much as her look is.
    const llano = this.bucea ? Math.cos(this.pitch) : 1;
    const dx = (fx * m.forward * llano + Math.cos(this.yaw) * m.right) * sp * dt;
    const dz = (fz * m.forward * llano - Math.sin(this.yaw) * m.right) * sp * dt;
    const mov = Math.hypot(dx, dz);
    // Each axis on its own: she slides along a wall. In the air she passes over whatever is lower than her.
    const sube = this.volando ? 0.05 : this.bucea ? 1 : 0.45;
    // Swimming she hauls herself out over an edge up to SALIR_AGUA_M above the water (a floe, the pack, a bank):
    // Berón 2026-12-17 «he caído al agua y no he podido volver a subir».
    const aguaAqui = this.nada && !this.volando && !this.bucea ? this.terreno.agua?.(this.x, this.z) : undefined;
    const desde = aguaAqui !== undefined ? Math.max(this.y, aguaAqui + SALIR_AGUA_M - sube) : this.y;
    for (const [nx, nz] of [
      [this.x + dx, this.z + dz],
      [this.x + dx, this.z],
      [this.x, this.z + dz],
    ] as const) {
      const g = this.terreno.suelo(nx, nz);
      if (g === undefined || g - desde > sube) continue;
      this.x = nx;
      this.z = nz;
      break;
    }
    const g = this.terreno.suelo(this.x, this.z) ?? this.y;
    const w = this.terreno.agua?.(this.x, this.z);
    const base = Math.max(g, w ?? -Infinity);
    if (this.volando) {
      const techo = (this.terreno.techo?.(this.x, this.z) ?? 3000 + base) - EYE - 0.3;
      // (Carried, the carpet says how high.)
      const v = this.llevada ? 0 : this.posando ? -6 : ((this.subir ? 1 : 0) - (this.bajar ? 1 : 0)) * Math.max(4, m.velocidad);
      this.y = Math.min(techo, Math.max(base, this.y + v * dt));
      if (this.posando && this.y <= base + 0.01) this.volando = this.posando = false;
      this.nada = this.bucea = false;
    } else if (this.sePuedeBucear() && w !== undefined && w - g > 1.1 && !caida && (this.bucea || this.bajar)) {
      const v = (this.subir ? 1 : 0) - (this.bajar ? 1 : 0);
      const b = bucear({ y: this.y, fondo: g, agua: w, techo: this.terreno.techo?.(this.x, this.z) }, (v * BUCEO_MS + Math.sin(this.pitch) * m.forward * sp) * dt);
      this.nada = true;
      this.bucea = b.bucea;
      this.y = b.y;
    } else {
      this.bucea = false;
      this.nada = w !== undefined && w - g > 1.1;
      const target = this.nada ? w! - FLOTA_M : g;
      this.y += (target - this.y) * Math.min(1, dt * 10);
    }
    const eye = new THREE.Vector3(this.x, this.y + (caida ? 0.35 : EYE), this.z);
    const look = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
    if (this.figura) {
      const { g: fg, f } = this.figura;
      // The air she parts and the impulses she gives, also seen from her own eyes.
      const vuela = this.volando && !this.llevada;
      if (vuela && !this.impulso) this.impulso = new ImpulsoVuelo();
      // (In the scene she is drawn in now: a building's inside is another.)
      if (this.impulso && fg.parent && this.impulso.root.parent !== fg.parent) fg.parent.add(this.impulso.root);
      this.impulso?.update(dt, vuela ? this : undefined, ALTO_FIGURA_M);
      fg.visible = m.tercera;
      fg.position.set(this.x, this.y, this.z);
      fg.rotation.y = this.yaw + Math.PI;
      this.paso += mov * 3;
      if (caida) f.pose("cobra");
      else if (vuela) f.fly((this.reloj += dt), rumboDe(this.impulso?.velocidad ?? QUIETA, this.yaw), m.velocidad >= VUELO_RAPIDO_MS);
      else if (this.nada) f.swim(this.paso, mov > 0);
      else f.walk(this.paso, mov > 0 ? 1 : 0);
      f.update(dt, 6);
    }
    if (m.tercera) {
      const lb = m.libre?.(dt, this.pitch, -1.2, 1.1) ?? { yaw: 0, pitch: 0 };
      const cy = this.yaw + lb.yaw;
      const cp = this.pitch + lb.pitch;
      const back = new THREE.Vector3(Math.sin(cy) * Math.cos(cp), -Math.sin(cp), Math.cos(cy) * Math.cos(cp)).multiplyScalar(3.6);
      this.camera.position.copy(eye).add(back).add(new THREE.Vector3(0, 0.5, 0));
      // Called on the terreno (not as a detached function): a class's `suelo` (the polo's TerrenoArboles) needs its `this`.
      const { x: cx, z: cz } = this.camera.position;
      // Under the water the camera is under it too.
      const w1 = this.bucea ? this.terreno.agua?.(cx, cz) : undefined;
      if (w1 !== undefined && this.camera.position.y > w1 - 0.4) this.camera.position.y = w1 - 0.4;
      const floor = this.terreno.sueloCamara ? this.terreno.sueloCamara(cx, cz) : this.terreno.suelo(cx, cz);
      if (floor !== undefined && this.camera.position.y < floor + 0.3) this.camera.position.y = floor + 0.3;
      this.camera.lookAt(eye);
    } else {
      this.camera.position.copy(eye);
      this.camera.lookAt(eye.clone().add(look));
      // Down on the ground the view lies on its side.
      if (caida) this.camera.rotateZ(0.55);
    }
  }
}
