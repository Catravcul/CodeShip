import * as THREE from "three";
import { FAUNA_ABISAL_S2, faunaAbisalEn, type Esfera, type Nadador } from "@modules/aerial-sanctuary/application/fauna-abisal";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { PoolMorfologico } from "./morfologia-instancias";

/**
 * LA FAUNA ABISAL EN EL AGUA DE LA NAVE DEL SANTUARIO 2 (T64; application/fauna-abisal.ts): el calamar vampiro, el rape
 * abisal y el isópodo gigante, con su esqueleto de bloques (la librería de morfología) en dos mallas instanciadas. Cada
 * pose (especie, gesto e instante redondeado) se calcula una vez y se guarda; a lo sumo `NUEVAS` nuevas por fotograma.
 * Los maestros juegan con ellos en su tiempo libre (`poses`).
 */
const NUEVAS = 2;
/** Fotogramas por segundo de su ciclo y cuánto dura (s). */
const FPS = 8;
const CICLO = 4;

export class S2FaunaAbisal {
  readonly root = new THREE.Group();
  readonly pool: PoolMorfologico;
  private readonly morf = new Map<string, Morfologia>();
  last: Nadador[] = [];
  on = true;

  constructor(parent: THREE.Object3D, private readonly esfera: Esfera) {
    this.root.name = "fauna-abisal";
    let n = 0;
    for (const f of FAUNA_ABISAL_S2) {
      const m = morfologia(f.especie)!;
      this.morf.set(f.especie, m);
      n += m.esqueleto.length * f.n;
    }
    this.pool = new PoolMorfologico("fauna-abisal", n + 8, 8);
    this.root.add(this.pool.opacos, this.pool.alas);
    parent.add(this.root);
  }

  /** Dónde están ahora (los maestros juegan con ellos). */
  poses(): readonly Nadador[] {
    return this.last;
  }

  /** Cada fotograma, a los `t` s del reloj del santuario. */
  update(t: number, cam: THREE.Vector3): void {
    this.root.visible = this.on;
    this.last = faunaAbisalEn(t, this.esfera);
    if (!this.on) return;
    this.pool.empezar(cam, 0);
    for (const q of this.last) {
      const m = this.morf.get(q.especie)!;
      const f = FAUNA_ABISAL_S2.find((x) => x.especie === q.especie)!;
      const tq = Math.round(((q.tt % CICLO) / CICLO) * FPS * CICLO) / FPS;
      let key = `${q.especie}|${q.gesto}|${tq}`;
      if (!this.pool.tiene(key) && this.pool.nuevas >= NUEVAS) key = `${q.especie}|${q.gesto}|0`;
      this.pool.ponerPose(m, key, () => pose(m, q.gesto, tq), q.x, q.y, q.z, q.yaw, m.largo.valor * f.escala);
    }
    this.pool.terminar();
  }
}
