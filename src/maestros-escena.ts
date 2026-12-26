import * as THREE from "three";
import { MaestroAnimal, vestirAnimal } from "./adapters/three/s1-maestros";
import { CubeFigure } from "./adapters/three/interior/figure";
import { textSign } from "./adapters/three/interior/sign";
import type { SerEnEscena } from "./grimorio-jugadora";
import type { AlAlcance, Sitio } from "./escena-propia";
import { morfologia } from "@modules/fauna/data/morfologia";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { ALCANCE_MAESTRO, HORAS_HUMANA, deQuien, enFrase, formaA, puestoDe, type MaestroSantuario, type Puesto } from "@modules/maestros/domain/maestro";

/**
 * LOS MAESTROS DE UN SANTUARIO EN SU ESCENA (modules/maestros): uno por especie, junto al hogar de los suyos. De día, en
 * su forma humana (la figura de los integrantes con la cabeza y la cola de su especie, la misma de los maestros de
 * granja); de noche, en la de animal. Cada uno se dibuja solo cuando ella anda cerca. A su lado, el botón naranja abre su
 * lección: un reto con lo que su especie hace de verdad; al superarlo, enseña su hechizo.
 */
const ALTURA_FIGURA_M = 1.78;
/** De cerca se dibujan; más lejos no cuestan nada, m. */
const VER_M = 220;
const VER_S = 0.4;
/** Su talla de animal: la de los suyos en la escena (reglas.md §6.3). */
const FUERA = 2;

/** Lo que la escena necesita de la página para las lecciones: abrir una y saber si ya sabe el hechizo. */
export interface AulaMaestros {
  leccion(m: MaestroSantuario): void;
  sabe(hechizo: string): boolean;
}

export interface OpcionesMaestros {
  readonly maestros: readonly MaestroSantuario[];
  /** El hogar de su especie y a qué distancia de su centro se pone, m. */
  hogar(especie: string): { readonly x: number; readonly z: number; readonly lejos: number } | undefined;
  /** Si se puede estar de pie en ese punto. */
  libre(x: number, z: number): boolean;
  suelo(x: number, z: number): number;
  readonly aula?: AulaMaestros;
  say(t: string, s?: number): void;
  vestir?(raiz: THREE.Object3D): void;
}

interface Figura {
  readonly g: THREE.Group;
  readonly f: CubeFigure;
  readonly animal: MaestroAnimal;
}
interface Maestro {
  readonly m: MaestroSantuario;
  readonly p: Puesto;
  readonly at: THREE.Vector3;
  fig?: Figura;
  cerca?: boolean;
}

/** El nombre de lo que enseña («Rugido del león»). */
export function nombreHechizo(clave: string): string {
  const [h, o] = clave.split(":");
  const hz = HECHIZOS.find((q) => q.id === h);
  return hz?.opciones?.find((q) => q.id === o)?.nombre ?? hz?.nombre ?? clave;
}

export class MaestrosEscena {
  readonly root = new THREE.Group();
  readonly todos: readonly Maestro[];
  private espera = 0;

  constructor(private readonly o: OpcionesMaestros) {
    this.root.name = "maestros";
    this.todos = o.maestros.flatMap((m) => {
      const h = o.hogar(m.id);
      const p = h && puestoDe(h, h.lejos, (x, z) => o.libre(x, z));
      return p ? [{ m, p, at: new THREE.Vector3(p.x, o.suelo(p.x, p.z), p.z) }] : [];
    });
  }

  private hacer(q: Maestro): Figura {
    const { humana, id } = q.m;
    const f = new CubeFigure(humana.piel, humana.ropa, humana.piel);
    f.dress({ hairStyle: "rapado", hair: humana.piel, skin: humana.piel, eyes: 0x1a120c, beard: "ninguna", build: 0.15, top: humana.ropa, pants: humana.pantalon, shoes: 0x2a2420, jaw: 0.8 });
    vestirAnimal(f, id);
    const g = new THREE.Group();
    const k = humana.altura / ALTURA_FIGURA_M;
    g.add(f.root);
    const cartel = textSign(q.m.nombre);
    cartel.scale.multiplyScalar(0.5);
    cartel.position.y = 2.35;
    g.add(cartel);
    g.scale.setScalar(k);
    g.position.copy(q.at);
    g.rotation.y = q.p.yaw;
    f.pose("stand");
    this.root.add(g);
    const animal = new MaestroAnimal(id, this.root, f.root, (morfologia(id)?.largo.valor ?? 1) * FUERA);
    this.o.vestir?.(g);
    this.o.vestir?.(animal.fig.root);
    return { g, f, animal };
  }

  frame(dt: number, t: number, hora: number, ella: { readonly x: number; readonly z: number }): void {
    this.espera -= dt;
    const mira = this.espera <= 0;
    if (mira) this.espera = VER_S;
    for (const q of this.todos) {
      if (mira) {
        const d = Math.hypot(q.p.x - ella.x, q.p.z - ella.z);
        // (once made, a master is kept and only hidden: the scene's clothes for its materials are kept too)
        if (d < VER_M) q.fig ??= this.hacer(q);
        if (q.fig && (d < VER_M || d > VER_M * 1.25)) q.cerca = d < VER_M;
      }
      if (!q.fig) continue;
      q.fig.g.visible = !!q.cerca;
      if (!q.cerca) {
        q.fig.animal.fig.root.visible = false;
        continue;
      }
      const forma = formaA(hora);
      q.fig.animal.tomar(forma);
      q.fig.animal.update(dt, t, q.at, q.p.yaw, "calma");
      if (forma === "humana") {
        // She turns to whoever comes near, and back to her place.
        const cerca = Math.hypot(q.p.x - ella.x, q.p.z - ella.z) < 3 * ALCANCE_MAESTRO;
        q.fig.g.rotation.y = cerca ? Math.atan2(ella.x - q.p.x, ella.z - q.p.z) : q.p.yaw;
        q.fig.f.update(dt);
      }
    }
  }

  /** Los que están a la vista (los hechizos que revelan). */
  seres(): SerEnEscena[] {
    return this.todos.flatMap((q) => (q.fig && q.cerca ? [{ nombre: q.m.nombre, clase: "persona" as const, x: q.at.x, y: q.at.y, z: q.at.z, objeto: q.fig.animal.forma === "animal" ? q.fig.animal.fig.root : q.fig.g, largoM: q.fig.animal.forma === "animal" ? q.fig.animal.largoM : 1.7 }] : []));
  }

  /** Lo que ofrece el botón naranja junto a uno de ellos. */
  aqui(ella: { readonly x: number; readonly z: number }, hora: number): AlAlcance | undefined {
    const q = this.todos.find((w) => Math.hypot(w.p.x - ella.x, w.p.z - ella.z) < ALCANCE_MAESTRO);
    const aula = this.o.aula;
    if (!q || !aula) return undefined;
    const nombre = nombreHechizo(q.m.hechizo);
    const el = enFrase(q.m);
    if (formaA(hora) === "animal") return { label: `Maestro: ${el}`, word: "Hablar", run: () => this.o.say(`${q.m.nombre} está con los suyos en su forma de animal: de ${HORAS_HUMANA.desde}:00 a ${HORAS_HUMANA.hasta}:00 toma forma humana y enseña «${nombre}»`, 7) };
    if (aula.sabe(q.m.hechizo)) return { label: `Repasar con ${el}: ${q.m.materia}`, word: "Repasar", run: () => aula.leccion(q.m) };
    return { label: `Aprender «${nombre}» ${deQuien(q.m)}`, word: "Aprender", run: () => aula.leccion(q.m) };
  }

  /** En «Personajes» del Mapa. */
  sitios(): Sitio[] {
    return this.todos.map(({ m, p }) => ({ id: `maestro:${m.id}`, label: `Maestro: ${enFrase(m)}`, desc: `Enseña ${m.materia}: «${nombreHechizo(m.hechizo)}». De día en forma humana, junto a los suyos; de noche, en la de animal`, x: p.x, z: p.z, r: 2, cat: "Personajes" }));
  }

  /** Dónde ponerla para hablar con un maestro: delante, mirándolo. */
  anteEl(id: string): { readonly x: number; readonly z: number; readonly yaw: number; readonly especie: string } | undefined {
    const q = this.todos.find((w) => `maestro:${w.m.id}` === id);
    if (!q) return undefined;
    for (const d of [3, 2, 3.8, 1.5])
      for (const g of [0, 0.5, -0.5, 1, -1]) {
        const x = q.p.x + Math.sin(q.p.yaw + g) * d;
        const z = q.p.z + Math.cos(q.p.yaw + g) * d;
        if (this.o.libre(x, z)) return { x, z, yaw: Math.atan2(x - q.p.x, z - q.p.z), especie: q.m.id };
      }
    return undefined;
  }
}
