import * as THREE from "three";
import { morfologia } from "@modules/fauna/data/morfologia";
import { poseAccion } from "@modules/fauna/data/morfologia/conductas-poses";
import type { Accion } from "@modules/fauna/data/morfologia/conductas";
import { giganteM } from "@modules/sanctuary-one/data/maestros";
import { CubeFigure } from "./interior/figure";
import { FiguraMorfologica } from "./morfologia";

/**
 * LOS DOS CUERPOS DE UN MAESTRO DEL SANTUARIO 1 (D81; sanctuary-one/data/maestros.ts, docs/design/maestros-s1.md):
 * - su FORMA HUMANA: la figura de los integrantes (CubeFigure, la misma que hace la jornada del santuario) con su pelo o
 *   sus plumas por piel y su cabeza de animal: el cráneo de su especie de la librería de morfología (con su hocico, sus
 *   orejas, sus cuernos, su pico o su cresta) en lugar de la cabeza humana, y su cola. Conserva los rasgos de su especie,
 *   como los insecto-humanos del 3;
 * - su FORMA DE ANIMAL, gigante (`giganteM`): la figura de su especie de la librería.
 * El paso de una a otra, con el hechizo de Cambio de forma: la nueva crece desde pequeña en un segundo y medio.
 */
const ANCHO_CABEZA = 0.2;
const COLA_MAX_M = 0.9;
const CAMBIO_S = 1.5;

/** La cabeza y la cola de su especie en la figura humana: esconde la cabeza humana (cara, pelo) y pone las suyas. */
export function vestirAnimal(f: CubeFigure, id: string): void {
  const m = morfologia(id);
  if (!m) return;
  const src = new FiguraMorfologica(m, { escala: 1 / m.largo.valor });
  // (the fish and the amphipods have a head in one piece, with no skull apart)
  const hueso = src.nodo("craneo") ? "craneo" : "cabeza";
  const craneo = src.nodo(hueso);
  const K = m.esqueleto.find((h) => h.id === hueso);
  if (!craneo || !K) return;
  for (const c of f.headNode.children) c.visible = false;
  const s = ANCHO_CABEZA / Math.max(0.05, K.tam[0]);
  const cabeza = craneo.clone(true);
  cabeza.rotation.set(0, 0, 0);
  cabeza.scale.setScalar(s);
  // Sobre el cuello, adelantada lo justo para que el hocico o el pico asome por delante.
  cabeza.position.set(0, 0.1, -K.tam[2] * s * 0.45);
  cabeza.name = `cabeza-${id}`;
  f.headNode.add(cabeza);
  const cola = src.nodo("cola-0") ?? src.nodo("cola");
  if (cola) {
    const largo = m.esqueleto.filter((h) => h.rol === "cola").reduce((sum, h) => sum + h.tam[2], 0) * s;
    const c = cola.clone(true);
    c.scale.setScalar(s * Math.min(1, COLA_MAX_M / Math.max(0.01, largo)));
    c.rotation.set(0.9, 0, 0);
    c.position.set(0, 0.02, -0.1);
    f.root.add(c);
  }
}

export type Forma = "humana" | "animal";

/** Su forma de animal, gigante, y el paso entre las dos. */
export class MaestroAnimal {
  readonly fig: FiguraMorfologica;
  forma: Forma = "humana";
  private cambio = 1;
  private readonly largo: number;

  constructor(
    id: string,
    parent: THREE.Object3D,
    private readonly humana: THREE.Object3D,
    /** Su largo de animal, m: gigante los del santuario de hielo; los de otro escenario, el de los suyos allí. */
    largo: number = giganteM(id),
  ) {
    const morf = morfologia(id)!;
    this.largo = largo;
    this.fig = new FiguraMorfologica(morf, { escala: this.largo / morf.largo.valor });
    this.fig.root.visible = false;
    this.fig.root.name = `maestro-${id}`;
    parent.add(this.fig.root);
  }

  /** Toma una forma (con el hechizo: la nueva crece desde pequeña). */
  tomar(f: Forma): void {
    if (f === this.forma) return;
    this.forma = f;
    this.cambio = 0;
  }

  /** Cada fotograma: dónde está y qué hace (en su forma de animal; la humana la mueve la jornada). */
  update(dt: number, t: number, at: THREE.Vector3, yaw: number, accion: Accion): void {
    this.cambio = Math.min(1, this.cambio + dt / CAMBIO_S);
    const k = 0.15 + 0.85 * (1 - (1 - this.cambio) ** 3);
    const animal = this.forma === "animal";
    this.fig.root.visible = animal;
    this.humana.visible = !animal;
    const morf = this.fig.m;
    if (animal) {
      this.fig.root.scale.setScalar(this.largo * k);
      this.fig.root.position.copy(at);
      this.fig.root.rotation.y = yaw;
      this.fig.aplicar(poseAccion(morf, accion, t));
    } else this.humana.scale.setScalar(k);
  }

  /** Su largo de animal (m). */
  get largoM(): number {
    return this.largo;
  }
}
