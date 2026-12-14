import * as THREE from "three";
import { DRAGON, poseVueloDragon } from "@modules/fauna/data/morfologia/dragon";
import { ESCALA_DRAGON } from "@modules/aerial-sanctuary/data/dragon";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { FiguraMorfologica } from "./morfologia";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Escultura } from "@modules/fauna/domain/escultura";
import { CuerpoEsculpido } from "./esculpido";
import { conGiros } from "@modules/fauna/data/morfologia/esculturas";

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
}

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
  }

  /** Each frame, at the scene's clock (s). */
  update(clock: number): void {
    const e = estadoDragon(this.ronda, clock);
    this.estado = e;
    const p = poseVueloDragon(this.o.morf, e.alas, clock, e.aleteando, e.fase === "descanso");
    const conBoca = this.o.boca === undefined ? p : { ...p, giro: { ...p.giro, mandibula: [this.o.boca, 0, 0] as [number, number, number] } };
    this.fig.aplicar(this.o.giros ? conGiros(conBoca, this.o.giros) : conBoca, clock);
    this.esculpido?.update();
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    // Facing its way; its right (outward) side up in the turn round the middle.
    this.root.rotation.set(0, Math.atan2(e.rumbo.x, e.rumbo.z), e.alabeo);
  }
}
