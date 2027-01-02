import * as THREE from "three";
import type { Turistas } from "@modules/transporte/application/turistas";
import { caja, pieza, tubo, une } from "./guerra-modelos";
import { figureFarMaterial } from "./figura-lejana";
import { personFigure, type CubeFigure } from "./interior/figure";
import { enUnaMalla } from "./persona-ligera";

/**
 * LOS TURISTAS DE UN MUNDO ABIERTO (docs/design/turismo-abierto.md), dibujados: los mismos humanos del santuario (Berón 2027-01-02:
 * «los humanos random se estaban mostrando muy diferentes de los humanos del santuario»), en su malla ligera
 * (persona-ligera.ts), con sombrero y mochila para reconocerlos. Cuatro cuerpos y cinco posturas que comparten todos: una
 * malla por turista y nada más.
 */
const QUIENES = [["Karen", 0xe7c98a, 0xd9483b], ["Goluis", 0xf1ece0, 0x2f7fc0], ["Andrea", 0xc98f5a, 0x3f9a58], ["Alicita", 0xf0d060, 0x8a4fb0]] as const;
/** They are drawn up to here from the camera, m. */
const VER_M = 190;
/** Two steps, m. */
const ZANCADA_M = 1.5;
const PASOS = 4;
/** Between making one pose and the next, s. */
const DESCANSO_S = 0.15;

/** The hat and the backpack of someone who stands there, in the pose's own space. */
function equipaje(cuerpo: THREE.BufferGeometry, sombrero: number, mochila: number): THREE.BufferGeometry {
  cuerpo.computeBoundingBox();
  const alto = cuerpo.boundingBox!.max.y;
  const g = une([
    pieza(tubo(0.21, 0.21, 0.025, 12), sombrero, [0, alto - 0.1, 0]),
    pieza(tubo(0.095, 0.115, 0.12, 10), sombrero, [0, alto - 0.03, 0]),
    pieza(caja(0.3, 0.42, 0.17), mochila, [0, alto * 0.72, -0.2]),
    pieza(caja(0.22, 0.16, 0.08), sombrero, [0, alto * 0.66, -0.31]),
  ]);
  const suelto = cuerpo.toNonIndexed();
  const o = new THREE.BufferGeometry();
  for (const k of ["position", "normal", "color"] as const) {
    const [a, b] = [suelto.attributes[k]!.array, g.attributes[k]!.array];
    const t = new Float32Array(a.length + b.length);
    t.set(a);
    t.set(b, a.length);
    o.setAttribute(k, new THREE.BufferAttribute(t, 3));
  }
  for (const q of [cuerpo, suelto, g]) q.dispose();
  return o;
}

interface Cuerpo {
  readonly f: CubeFigure;
  readonly g: THREE.Group;
  readonly posturas: THREE.BufferGeometry[];
}
/** Their bodies, each pose made the first time it is asked for, and never two at once. */
export class CuerposTuristas {
  readonly cuantos = QUIENES.length;
  private readonly cuerpos: (Cuerpo | undefined)[] = [];
  private espera = 0;
  /** Each frame. */
  pasa(dt: number): void {
    this.espera -= dt;
  }
  /** The `i`-th in the pose `k` (0, still; 1 to `PASOS`, the four of a step); until it is made, still, or none. */
  en(i: number, k: number): THREE.BufferGeometry | undefined {
    const [nombre, sombrero, mochila] = QUIENES[i]!;
    let c = this.cuerpos[i];
    if (!c) {
      c = { f: personFigure(nombre), g: new THREE.Group(), posturas: [] };
      c.g.add(c.f.root);
      this.cuerpos[i] = c;
    }
    const hecha = c.posturas[k];
    if (hecha || c.f.esperando || this.espera > 0) return hecha ?? c.posturas[0];
    this.espera = DESCANSO_S;
    if (k) c.f.walk(((k - 1) * Math.PI * 2) / PASOS, 1);
    else c.f.pose("stand");
    c.f.update(10);
    const g = enUnaMalla(c.f.root, c.g);
    return g && (c.posturas[k] = equipaje(g, sombrero, mochila));
  }
}
/** The pose of someone who walks and has walked `m`; or still. */
export const pasoDe = (anda: boolean, m: number, zancada = ZANCADA_M): number => (anda ? 1 + (Math.floor((m / zancada) * PASOS) % PASOS) : 0);

export class TuristasVista {
  readonly root = new THREE.Group();
  private readonly mallas: readonly THREE.Mesh[];
  private readonly cuerpos = new CuerposTuristas();
  constructor(private readonly quienes: Turistas) {
    this.root.name = "turistas";
    const vacia = new THREE.BufferGeometry();
    this.mallas = Array.from({ length: quienes.cuantos }, () => {
      const m = new THREE.Mesh(vacia, figureFarMaterial());
      m.visible = false;
      this.root.add(m);
      return m;
    });
  }
  /** `t`: the seconds of the timetable; `ojo`: from where they are seen; `salas`: an island whose building's rooms are open, where none is drawn. */
  frame(dt: number, t: number, ojo: { readonly x: number; readonly y: number; readonly z: number }, salas?: { readonly x: number; readonly z: number; readonly r: number }): void {
    this.cuerpos.pasa(dt);
    this.mallas.forEach((m, j) => {
      const p = this.quienes.en(j, t);
      m.visible = false;
      if (!p || Math.hypot(p.x - ojo.x, p.y - ojo.y, p.z - ojo.z) > VER_M || (salas && Math.hypot(p.x - salas.x, p.z - salas.z) < salas.r)) return;
      const g = this.cuerpos.en(this.quienes.cara(j, this.cuerpos.cuantos), pasoDe(p.anda, p.m));
      if (!g) return;
      m.geometry = g;
      m.visible = true;
      m.position.set(p.x, p.y, p.z);
      m.rotation.y = p.yaw;
    });
  }
  /** How many are seen now (the live checks). */
  get vistos(): number {
    return this.mallas.filter((m) => m.visible).length;
  }
}
