import * as THREE from "three";
import { DRAGON, poseVueloDragon } from "@modules/fauna/data/morfologia/dragon";
import { ESCALA_DRAGON } from "@modules/aerial-sanctuary/data/dragon";
import { estadoDragon, pesoPosado, type EstadoDragon, type P3, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { mezclarPoses, type Pose } from "@modules/fauna/data/morfologia/gestos";
import { FiguraMorfologica } from "./morfologia";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Escultura } from "@modules/fauna/domain/escultura";
import { CuerpoEsculpido } from "./esculpido";
import { conGiros } from "@modules/fauna/data/morfologia/esculturas";
import { emocionDeRonda } from "@modules/fauna/domain/expresion";
import { caraDeFigura, type CaraExpresiva } from "./cara-expresiva";

/** B2 (D163): another flier on the same round and the same wings (the island's Quetzalcoatlus): its body, scale and name. */
export interface OpcionesVolador {
  readonly morf: Morfologia;
  readonly escala: number;
  readonly nombre: string;
  /** Its beak held this open (rad; the dragon's mouth, open: D158). */
  readonly boca?: number;
  /** B8: its sculpted body (continuous surfaces over its bones) instead of its blocks. */
  readonly escultura?: Escultura;
  /** B8: turns added to its flight pose (rad, from rest; the Quetzalcoatlus holds its head in line with its neck). */
  readonly giros?: Readonly<Record<string, readonly [number, number, number]>>;
  /** Berón 2026-12-18 (the ice dragon): it rests sitting on a perch instead of gliding asleep (`pesoPosado`). */
  readonly posar?: Posar;
}

/** Its perch: its pose there, the ground point it sits on (m of the scene; its feet's lowest claw there), which way it looks (rad, yaw) and its label. */
export interface Posar {
  readonly pose: (t: number) => Pose;
  readonly en: P3;
  readonly mira: number;
  readonly bajaS: number;
  readonly label: string;
}

const angulo = (a: number, b: number, w: number): number => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * w;

/**
 * The dragon drawn (D135, T104; docs/design/dragon.md): the library's dragon (fauna/data/morfologia/dragon.ts) at the
 * protectors' size (×324: 3,6 km head to tail, 3,9 km of wings), flown along its round (domain/dragon.ts) with its
 * wings beating or held for the glide, banking into its turn. Its blocks cast no shadow (a 4 km caster would wash the
 * kingdom's shadow map). D149 (T114): drawn as a cloud dragon with lightning (cuerpo-nube.ts), lit by the island's Sun.
 */
export class DragonVista {
  readonly root = new THREE.Group();
  private readonly fig: FiguraMorfologica;
  /** From the figure's origin to the wings' roots (the state's point), in the figure's frame, m. */
  private readonly raiz: THREE.Vector3;
  estado: EstadoDragon;
  /** B8: its sculpted body, if it has one. */
  readonly esculpido: CuerpoEsculpido | undefined;
  /** O14: its face (fauna/domain/expresion.ts): at play on its round, calm resting. */
  readonly cara: CaraExpresiva;
  private ultimo = 0;
  /** Sitting on its perch, how high its wings' roots stand over its lowest claw (m), measured on its own pose. */
  readonly altoPosado: number = 0;
  /** Its cloud body (the flash now, for the live checks). */
  get nube() {
    return this.fig.nube;
  }

  constructor(
    readonly ronda: RondaDragon,
    private readonly o: OpcionesVolador = { morf: DRAGON, escala: ESCALA_DRAGON, nombre: "dragon-protector" },
  ) {
    this.fig = new FiguraMorfologica(o.morf, { escala: o.escala });
    this.root.name = o.nombre;
    this.root.rotation.order = "YXZ";
    this.root.add(this.fig.root);
    for (const m of this.fig.mallas) {
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
    }
    // D149 (T114): its blocks are not drawn; it is a cloud with lightning (`aspecto: "nube-electrica"`, cuerpo-nube.ts).
    const c0 = o.morf.esqueleto.find((h) => h.id === "columna-0")!;
    const s = this.fig.root.scale.x;
    const h = o.morf.esqueleto.find((q) => q.id === "ala-brazo-der")!;
    this.raiz = new THREE.Vector3(0, (c0.en[1] + h.en[1]) * s, (c0.en[2] + h.en[2]) * s);
    this.fig.root.position.copy(this.raiz).multiplyScalar(-1);
    this.esculpido = o.escultura ? new CuerpoEsculpido(this.fig, o.escultura) : undefined;
    this.estado = estadoDragon(ronda, 0);
    if (o.posar) {
      this.fig.aplicar(o.posar.pose(0), 0);
      this.root.updateMatrixWorld(true);
      const p = new THREE.Vector3();
      let bajo = 0;
      this.root.traverse((n) => {
        if (!/^(garra-(pie|mano)|pie|mano)-/.test(n.name)) return;
        bajo = Math.min(bajo, n.getWorldPosition(p).y);
      });
      this.altoPosado = -bajo;
    }
    this.cara = caraDeFigura(this.fig, { largoM: ronda.largo, ...(o.escultura ? { escultura: o.escultura, mallas: [this.esculpido!.root] } : {}) });
  }

  /** Each frame, at the scene's clock (s). */
  update(clock: number): void {
    const e0 = estadoDragon(this.ronda, clock);
    const P = this.o.posar;
    const w = P ? pesoPosado(this.ronda, clock, P.bajaS) : 0;
    const e: EstadoDragon = P && w > 0
      ? { ...e0, en: { x: e0.en.x + (P.en.x - e0.en.x) * w, y: e0.en.y + (P.en.y + this.altoPosado - e0.en.y) * w, z: e0.en.z + (P.en.z - e0.en.z) * w }, label: w > 0.5 ? P.label : e0.label, cabeceo: e0.cabeceo * (1 - w), alabeo: e0.alabeo * (1 - w) }
      : e0;
    this.estado = e;
    const vuelo = poseVueloDragon(this.o.morf, e.alas, clock, e.aleteando && w < 0.5, e.fase === "descanso" && !P);
    const p = P && w > 0 ? mezclarPoses(vuelo, P.pose(clock), w) : vuelo;
    const conBoca = this.o.boca === undefined ? p : { ...p, giro: { ...p.giro, mandibula: [this.o.boca, 0, 0] as [number, number, number] } };
    this.fig.aplicar(this.o.giros ? conGiros(conBoca, this.o.giros) : conBoca, clock);
    this.esculpido?.update();
    this.cara.update(clock, emocionDeRonda(e.fase), Math.max(0, clock - this.ultimo));
    this.ultimo = clock;
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    // Facing its way; its right (outward) side up in the turn round the middle (O14: and its bows, if it makes them).
    const rumbo = Math.atan2(e.rumbo.x, e.rumbo.z);
    this.root.rotation.set(-e.cabeceo, P && w > 0 ? angulo(rumbo, P.mira, w) : rumbo, e.alabeo);
  }
}
