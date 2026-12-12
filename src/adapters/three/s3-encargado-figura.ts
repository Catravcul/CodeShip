import * as THREE from "three";
import { maestroMorf, TALLA_PUESTO } from "@modules/aerial-sanctuary/data/maestros";
import { poseTarea, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { estatura } from "@modules/fauna/data/morfologia/insecto-humano";
import { FiguraMorfologica } from "./morfologia";
import { textSign } from "./interior/sign";
import type { StageFigure, TrainerActor } from "./s3-stage";

/**
 * EL ENCARGADO EN EL ESCENARIO DE UN RETO (T21, docs/design/santuario3-puestos.md «Encargados»): el insecto gigante
 * que dirige el puesto, encogido a la talla humana (`TALLA_PUESTO`) con su hechizo, hace la parte del entrenador con
 * sus tareas de insecto-humano (insecto-humano-tareas.ts): de pie respira (Tadasana), escribe o da algo señalando y
 * explicando, sentado descansa y, sin peso o en el agua, se cierne volando. Al empezar se le ve encogerse.
 */
const POSE: Readonly<Record<string, TareaId>> = {
  stand: "tadasana",
  write: "senalar",
  "reach-one": "senalar",
  sit: "descansar",
  "sit-hands": "descansar",
  "sit-reach": "descansar",
  "sit-recline": "descansar",
  "sit-dizzy": "descansar",
  supine: "volar",
  float: "volar",
  tread: "volar",
  swim: "volar",
};
/** Segundos que tarda en encogerse al llegar (lo mismo que en la nave: application/maestros.ts MAGIA_S). */
const ENCOGE_S = 1.5;

export class EncargadoFigura implements StageFigure {
  readonly rig = new THREE.Group();
  private readonly fig: FiguraMorfologica;
  private readonly cuerpo = new THREE.Group();
  private tarea: TareaId = "tadasana";
  private t = 0;
  private llega = 0;
  private readonly manos: THREE.Object3D[];

  constructor(readonly id: string, nombre: string) {
    const { m } = maestroMorf(id);
    this.fig = new FiguraMorfologica(m, { escala: TALLA_PUESTO / (estatura(m) * m.largo.valor) });
    this.cuerpo.add(this.fig.root);
    this.rig.add(this.cuerpo);
    this.rig.name = `encargado-${id}`;
    const sign = textSign(nombre[0]!.toUpperCase() + nombre.slice(1));
    sign.scale.multiplyScalar(0.7);
    sign.position.y = TALLA_PUESTO + 0.45;
    this.rig.add(sign);
    // Las manos de los brazos de arriba (el par 1: el derecho primero), donde se cuelga lo que da.
    const manos = m.esqueleto.filter((h) => h.rol === "mano").sort((a, b) => (a.indice ?? 0) - (b.indice ?? 0) || (a.lado ?? 0) - (b.lado ?? 0));
    this.manos = manos.map((h) => this.fig.nodo(h.id)!).filter(Boolean);
    this.aplicar();
  }

  /** Acaba de llegar con su hechizo: se le ve encogerse. */
  aparece(): void {
    this.llega = ENCOGE_S;
  }

  pose(key: string): void {
    this.hace(POSE[key] ?? "tadasana");
  }

  /** Una tarea de insecto-humano directamente (el duelo amistoso: sus gestos de ataque). */
  hace(t: TareaId): void {
    if (t !== this.tarea) {
      this.tarea = t;
      this.t = 0;
    }
  }

  update(dt: number): void {
    this.t += dt;
    if (this.llega > 0) this.llega = Math.max(0, this.llega - dt);
    this.cuerpo.scale.setScalar(1 + (this.llega / ENCOGE_S) * 1.5);
    this.aplicar();
  }

  hand(i: 0 | 1): THREE.Object3D {
    return this.manos[i] ?? this.manos[0] ?? this.rig;
  }

  private aplicar(): void {
    this.fig.aplicar(poseTarea(this.fig.m, this.tarea, this.t));
  }

  /** El actor para el escenario (s3-stage.ts). */
  get actor(): TrainerActor {
    return { rig: this.rig, fig: this };
  }

  dispose(): void {
    this.rig.removeFromParent();
  }
}
