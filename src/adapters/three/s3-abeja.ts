import * as THREE from "three";
import type { EstadoAbeja } from "@modules/aerial-sanctuary/application/abeja-jornada";
import { morfologia } from "@modules/fauna/data/morfologia";
import { estatura, insectoHumano } from "@modules/fauna/data/morfologia/insecto-humano";
import { poseTarea, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import type { GestoId, Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { Pose } from "@modules/fauna/data/morfologia/gestos";
import { FiguraMorfologica } from "./morfologia";
import { caraDeFigura, type CaraExpresiva } from "./cara-expresiva";
import { LARGO_ABEJA } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { HechizoEfectos } from "./hechizo-efecto";

/**
 * The giant bees living in sanctuary 3 (domain/abeja-miembro.ts; their day, application/abeja-jornada.ts). Each is
 * drawn as what she is at the moment (D34, T44: «puede transformarse en su forma humana pequeña»): at her size, the
 * morphology library's worker of Apis cerana (fauna/data/morfologia), her gesture showing what she does (asleep on her
 * comb, clinging to her trunk, dancing, flying, with her basket when she carries loads); in the classes and the
 * floors, the same bee as an insect-human (fauna/data/morfologia/insecto-humano.ts, as the maestros) at the maestros'
 * human height (1,85 m, D41), walking, pointing or listening. While she casts her spell of human form, its ring of light rises round her
 * (hechizo-efecto.ts) and she shrinks or grows.
 */
const EU = new THREE.Euler();
const QA = new THREE.Quaternion();
const Y = new THREE.Vector3(0, 1, 0);

interface Viva {
  readonly abeja: FiguraMorfologica;
  readonly humana: FiguraMorfologica;
  readonly basket: THREE.Object3D;
  /** O14: her face (fauna/domain/expresion.ts). */
  readonly cara: CaraExpresiva;
}

/** Poses of her human form, by task and rounded instant (a pose is worked out once). */
const FPS: Partial<Record<TareaId, number>> = { "andar-erguido": 16, volar: 12, senalar: 6, tadasana: 2 };

export class AbejasVivas {
  readonly root = new THREE.Group();
  private readonly vivas = new Map<number, Viva>();
  private readonly efectos: HechizoEfectos;
  private readonly mh: Morfologia;
  private readonly estH: number;
  private readonly poses = new Map<string, Pose>();
  /** What each did in the last frame (the live checks). */
  last: EstadoAbeja[] = [];

  constructor() {
    this.root.name = "abejas-miembro";
    this.efectos = new HechizoEfectos(this.root);
    this.mh = insectoHumano(morfologia("abeja")!);
    this.estH = estatura(this.mh);
  }

  /** Each frame: what each bee alive is doing (application/abeja-jornada.ts), and the time (s). */
  update(t: number, estados: readonly EstadoAbeja[]): void {
    this.last = [...estados];
    for (const [n, v] of this.vivas)
      if (!estados.some((m) => m.n === n)) {
        v.cara.dispose();
        v.abeja.dispose();
        v.humana.dispose();
        this.vivas.delete(n);
      }
    this.efectos.empezar();
    for (const s of estados) {
      let v = this.vivas.get(s.n);
      if (!v) {
        v = this.build();
        this.vivas.set(s.n, v);
      }
      const humana = s.forma === "humana";
      v.abeja.root.visible = !humana;
      v.humana.root.visible = humana;
      if (s.hechizo) this.efectos.poner(s.hechizo.id, s, humana ? s.talla : s.talla * 0.4, s.hechizo.u);
      if (humana) {
        const f = v.humana;
        f.root.position.set(s.x, s.y, s.z);
        f.root.rotation.set(0, s.yaw, 0);
        f.root.scale.setScalar(s.talla / this.estH);
        const fps = FPS[s.tarea] ?? 8;
        const ciclo = s.tarea === "andar-erguido" ? 1 / (this.mh.movimiento.pasoHz?.valor ?? 0.9) : s.tarea === "volar" ? 4 : 8;
        const tq = Math.round(((t % ciclo) / ciclo) * fps * ciclo) / fps;
        const key = `${s.tarea}|${tq}`;
        let p = this.poses.get(key);
        if (!p) {
          p = poseTarea(this.mh, s.tarea, tq);
          if (this.poses.size > 400) this.poses.clear();
          this.poses.set(key, p);
        }
        f.aplicar(p);
        continue;
      }
      const f = v.abeja;
      f.root.position.set(s.x, s.y, s.z);
      f.root.quaternion.setFromEuler(EU.set(s.pitch, s.yaw, 0, "YXZ"));
      // Dancing: the waggle run, her body swinging side to side about her back's axis (von Frisch 1967), on her trunk.
      if (s.que === "bailar" && !s.vuela) f.root.quaternion.multiply(QA.setFromAxisAngle(Y, 0.25 * Math.sin(t * 13)));
      f.root.scale.setScalar(s.talla);
      v.basket.visible = s.que === "cargar";
      f.animar(this.gesto(s), t + s.n * 3);
      // O14: glad; dancing or flying with the dragon, at play.
      v.cara.update(t + s.n * 3, s.que === "bailar" || s.vuela ? "juego" : "alegria");
    }
    this.efectos.terminar();
  }

  private gesto(s: EstadoAbeja): GestoId {
    if (s.vuela || s.que === "vigilar" || s.que === "cargar") return "volar";
    if (s.hechizo) return "volar";
    if (s.que === "bailar") return "andar";
    if (s.que === "comer") return "comer";
    return "calma";
  }

  /** One bee: the morphology library's Apis cerana, length 1 (scaled to hers), her basket, and her human form. */
  private build(): Viva {
    const abeja = new FiguraMorfologica(morfologia("abeja")!);
    abeja.root.name = "abeja-miembro";
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.9 }));
    // Under her body, between her legs (her length is 1 here: the root's scale is her length).
    basket.position.set(0, -0.06, 0);
    basket.visible = false;
    basket.name = "abeja-cesta";
    abeja.root.add(basket);
    const humana = new FiguraMorfologica(this.mh);
    humana.root.name = "abeja-forma-humana";
    humana.root.visible = false;
    this.root.add(abeja.root, humana.root);
    return { abeja, humana, basket, cara: caraDeFigura(abeja, { largoM: LARGO_ABEJA, semilla: this.vivas.size * 1.7 }) };
  }
}
