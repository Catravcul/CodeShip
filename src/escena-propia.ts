import * as THREE from "three";
import type { CubeFigure } from "./adapters/three/interior/figure";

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
  run(): void;
}

export interface Mando {
  readonly forward: number;
  readonly right: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly tercera: boolean;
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
}

/** Where she can be: the floor's height under a point (undefined: not there: a wall, a gap) and the water's top, if any. */
export interface Terreno {
  suelo(x: number, z: number): number | undefined;
  /** The water's surface over a point (she swims where it is over her waist). */
  agua?(x: number, z: number): number | undefined;
}

const EYE = 1.6;

export class Paseo {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  pitch = 0;
  nada = false;
  private paso = 0;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    public terreno: Terreno,
    private readonly figura?: { readonly g: THREE.Object3D; readonly f: CubeFigure },
  ) {}

  poner(x: number, z: number, yaw = this.yaw): void {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.y = this.terreno.suelo(x, z) ?? this.y;
  }

  frame(dt: number, m: Mando): void {
    this.yaw += m.yaw;
    this.pitch = Math.max(-1.2, Math.min(1.1, this.pitch + m.pitch));
    const sp = m.velocidad * (this.nada ? 0.45 : 1);
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const dx = (fx * m.forward + Math.cos(this.yaw) * m.right) * sp * dt;
    const dz = (fz * m.forward - Math.sin(this.yaw) * m.right) * sp * dt;
    const mov = Math.hypot(dx, dz);
    // Each axis on its own: she slides along a wall.
    for (const [nx, nz] of [
      [this.x + dx, this.z + dz],
      [this.x + dx, this.z],
      [this.x, this.z + dz],
    ] as const) {
      const g = this.terreno.suelo(nx, nz);
      if (g === undefined || g - this.y > 0.45) continue;
      this.x = nx;
      this.z = nz;
      break;
    }
    const g = this.terreno.suelo(this.x, this.z) ?? this.y;
    const w = this.terreno.agua?.(this.x, this.z);
    this.nada = w !== undefined && w - g > 1.1;
    const target = this.nada ? w! - 1.3 : g;
    this.y += (target - this.y) * Math.min(1, dt * 10);
    const eye = new THREE.Vector3(this.x, this.y + EYE, this.z);
    const look = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
    if (this.figura) {
      const { g: fg, f } = this.figura;
      fg.visible = m.tercera;
      fg.position.set(this.x, this.y, this.z);
      fg.rotation.y = this.yaw + Math.PI;
      this.paso += mov * 3;
      if (this.nada) f.swim(this.paso, mov > 0);
      else f.walk(this.paso, mov > 0 ? 1 : 0);
      f.update(dt, 6);
    }
    if (m.tercera) {
      const back = look.clone().multiplyScalar(-3.6);
      this.camera.position.copy(eye).add(back).add(new THREE.Vector3(0, 0.5, 0));
      const floor = this.terreno.suelo(this.camera.position.x, this.camera.position.z);
      if (floor !== undefined && this.camera.position.y < floor + 0.3) this.camera.position.y = floor + 0.3;
      this.camera.lookAt(eye);
    } else {
      this.camera.position.copy(eye);
      this.camera.lookAt(eye.clone().add(look));
    }
  }
}
