import * as THREE from "three";
import { FaunaAbisal, type Bola, type Esfera, type Nadador } from "@modules/aerial-sanctuary/application/fauna-abisal";
import { ESPECIES_S2, escalaS2, faunaS2Plan } from "@modules/aerial-sanctuary/data/fauna-s2";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { PoolMorfologico } from "./morfologia-instancias";

/**
 * LA FAUNA ABISAL EN EL AGUA DE LA NAVE DEL SANTUARIO 2 (T64; T72, D86: su cadena alimenticia; application/
 * fauna-abisal.ts): sus diez especies, al doble de su tamaño real (D87, T75), en los oasis de las fuentes, con su esqueleto de bloques (la librería de morfología) en dos mallas
 * instanciadas, cazando, huyendo, comiendo y paseando; las tres fuentes hidrotermales del fondo con su tapete de
 * bacterias (los productores) y la nieve marina que cae. Cada pose (especie, gesto e instante redondeado) se calcula una
 * vez y se guarda; a lo sumo `NUEVAS` nuevas por fotograma. Los maestros juegan con ellos en su tiempo libre (`poses`).
 */
const NUEVAS = 2;
/** Fotogramas por segundo de su ciclo y cuánto dura (s). */
const FPS = 8;
const CICLO = 4;
/** Copos de nieve marina a la vista (nuestro: lo justo para que se vea caer). */
const COPOS = 700;

export class S2FaunaAbisal {
  readonly root = new THREE.Group();
  readonly pool: PoolMorfologico;
  readonly vida: FaunaAbisal;
  private readonly morf = new Map<string, Morfologia>();
  private readonly nieve: THREE.Points;
  last: Nadador[] = [];
  on = true;
  /** Los que dibuja otro ahora (el de un duelo amistoso). */
  ocultos: () => ReadonlySet<string> = () => new Set();

  /** `porPersona`: el ajuste «Animales por persona» (reglas.md §6.2, el de todos los santuarios). */
  constructor(parent: THREE.Object3D, private readonly esfera: Esfera, aire: () => readonly Bola[] = () => [], porPersona?: number) {
    this.root.name = "fauna-abisal";
    const plan = faunaS2Plan(porPersona);
    this.vida = new FaunaAbisal(esfera, aire, plan);
    let n = 0;
    for (const e of ESPECIES_S2) {
      const m = morfologia(e.id)!;
      this.morf.set(e.id, m);
      n += m.esqueleto.length * (plan.get(e.id) ?? 0);
    }
    this.pool = new PoolMorfologico("fauna-abisal", n + 8, 64);
    this.root.add(this.pool.opacos, this.pool.alas);
    this.root.add(this.fuentes());
    this.nieve = this.copos();
    this.root.add(this.nieve);
    parent.add(this.root);
  }

  /** Las chimeneas negras de las fuentes, con su tapete blanco de bacterias y su humo negro. */
  private fuentes(): THREE.Group {
    const g = new THREE.Group();
    g.name = "fuentes-hidrotermales";
    const roca = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.95 });
    const tapete = new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 1, emissive: 0x302c24 });
    const humo = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.35, depthWrite: false });
    for (const [k, f] of this.vida.fuentes.entries()) {
      for (let i = 0; i < 3; i++) {
        const h = 40 + 25 * ((k + i) % 3);
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(3 + i, 9 + 2 * i, h, 7), roca);
        const a = i * 2.1 + k;
        ch.position.set(f.x + Math.sin(a) * 14 * i, f.y + h / 2 - 2, f.z + Math.cos(a) * 14 * i);
        g.add(ch);
        const p = new THREE.Mesh(new THREE.ConeGeometry(10 + 3 * i, 70, 8, 1, true), humo);
        p.rotation.x = Math.PI;
        p.position.set(ch.position.x, f.y + h + 33, ch.position.z);
        g.add(p);
      }
      const t = new THREE.Mesh(new THREE.CircleGeometry(60, 18), tapete);
      t.rotation.x = -Math.PI / 2;
      t.position.set(f.x, f.y + 0.6, f.z);
      g.add(t);
    }
    return g;
  }

  /** La nieve marina: copos que caen despacio por toda la esfera. */
  private copos(): THREE.Points {
    const { c, r } = this.esfera;
    const pos = new Float32Array(COPOS * 3);
    for (let i = 0; i < COPOS; i++) {
      const a = i * 2.399963;
      const rho = r * 0.9 * Math.sqrt(((i * 0.618034) % 1));
      pos[i * 3] = c.x + Math.sin(a) * rho;
      pos[i * 3 + 1] = c.y + r * (((i * 0.7548777) % 1) * 1.8 - 0.9);
      pos[i * 3 + 2] = c.z + Math.cos(a) * rho;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe8ecf0, size: 1.6, transparent: true, opacity: 0.7, depthWrite: false }));
    p.name = "nieve-marina";
    p.frustumCulled = false;
    return p;
  }

  /** Dónde están ahora (los maestros juegan con ellos). */
  poses(): readonly Nadador[] {
    return this.last;
  }

  /** Cada fotograma: `dt` s, `dd` días de juego y el reloj del santuario (s). */
  update(dt: number, dd: number, t: number, cam: THREE.Vector3): void {
    this.root.visible = this.on;
    this.vida.paso(dt, dd, t);
    this.last = this.vida.nadadores();
    if (!this.on) return;
    // La nieve cae ~1 m/s y vuelve a arriba al llegar al fondo.
    const a = this.nieve.geometry.getAttribute("position") as THREE.BufferAttribute;
    const { c, r } = this.esfera;
    for (let i = 0; i < COPOS; i++) {
      let y = a.getY(i) - dt * (0.6 + (i % 5) * 0.2);
      if (y < c.y - r * 0.9) y = c.y + r * 0.9;
      a.setY(i, y);
    }
    a.needsUpdate = true;
    this.pool.empezar(cam, 0);
    const fuera = this.ocultos();
    for (const q of this.last) {
      if (fuera.has(q.id)) continue;
      const m = this.morf.get(q.especie)!;
      const tq = Math.round(((q.tt % CICLO) / CICLO) * FPS * CICLO) / FPS;
      let key = `${q.especie}|${q.gesto}|${tq}`;
      if (!this.pool.tiene(key) && this.pool.nuevas >= NUEVAS) key = `${q.especie}|${q.gesto}|0`;
      this.pool.ponerPose(m, key, () => pose(m, q.gesto, tq), q.x, q.y, q.z, q.yaw, m.largo.valor * escalaS2(q.especie) * q.talla);
    }
    this.pool.terminar();
  }
}
